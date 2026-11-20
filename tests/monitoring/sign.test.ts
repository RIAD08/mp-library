import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, test } from "node:test";

import {
  canonicalString,
  computeDigest,
  isValidSecret,
  MAX_HTML_CHARS,
  MAX_TEXT_CHARS,
  signEnvelope,
  verifyEnvelope,
  type SignedFields,
} from "../../scripts/report/sign.ts";

const SECRET = "a".repeat(64);

const FIELDS: SignedFields = {
  mode: "daily",
  dedupeKey: "2026-11-19",
  subject: "[MP LIBRARY] Rapport quotidien — 2026-11-19 — OK",
  text: "Rapport en texte brut",
  html: "<p>Rapport HTML</p>",
};

const NOW = Date.parse("2026-11-19T06:00:00.000Z");

describe("signature HMAC : acceptation", () => {
  test("un enveloppe signée est acceptée", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    const result = verifyEnvelope(SECRET, envelope, NOW);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.envelope.dedupeKey, "2026-11-19");
      assert.equal(result.envelope.mode, "daily");
    }
  });

  test("le format canonique est stable", () => {
    const digest = computeDigest(FIELDS);
    const canonical = canonicalString(NOW, "nonce-0123456789abcdef", digest);
    const expected = createHmac("sha256", SECRET).update(canonical, "utf8").digest("hex");
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    assert.equal(envelope.signature, expected);
    assert.equal(envelope.version, 1);
  });

  test("le secret doit faire au moins 32 caractères", () => {
    assert.equal(isValidSecret(SECRET), true);
    assert.equal(isValidSecret("court"), false);
    assert.equal(isValidSecret(null), false);
    assert.throws(() => signEnvelope("court", FIELDS, NOW));
  });

  test("une signature en majuscules reste acceptée", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    const upper = { ...envelope, signature: envelope.signature.toUpperCase() };
    assert.equal(verifyEnvelope(SECRET, upper, NOW).ok, true);
  });
});

describe("signature HMAC : refus", () => {
  test("une charge utile modifiée invalide la signature", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    const tampered = { ...envelope, text: "Rapport falsifié" };
    assert.deepEqual(verifyEnvelope(SECRET, tampered, NOW), { ok: false, reason: "bad_signature" });
  });

  test("un mauvais secret est refusé", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope("b".repeat(64), envelope, NOW), {
      ok: false,
      reason: "bad_signature",
    });
  });

  test("un secret faible est refusé avant tout traitement", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope("court", envelope, NOW), { ok: false, reason: "weak_secret" });
  });

  test("un horodatage trop ancien est refusé", () => {
    const old = signEnvelope(SECRET, FIELDS, NOW - 10 * 60 * 1000, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope(SECRET, old, NOW), { ok: false, reason: "expired" });
  });

  test("un horodatage dans le futur est refusé", () => {
    const future = signEnvelope(SECRET, FIELDS, NOW + 5 * 60 * 1000, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope(SECRET, future, NOW), { ok: false, reason: "expired" });
  });

  test("une enveloppe mal formée est refusée", () => {
    assert.deepEqual(verifyEnvelope(SECRET, null, NOW), { ok: false, reason: "malformed" });
    assert.deepEqual(verifyEnvelope(SECRET, {}, NOW), { ok: false, reason: "malformed" });
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope(SECRET, { ...envelope, mode: "autre" }, NOW), {
      ok: false,
      reason: "malformed",
    });
    assert.deepEqual(verifyEnvelope(SECRET, { ...envelope, nonce: "court" }, NOW), {
      ok: false,
      reason: "malformed",
    });
    assert.deepEqual(verifyEnvelope(SECRET, { ...envelope, signature: "zz" }, NOW), {
      ok: false,
      reason: "malformed",
    });
  });

  test("une charge utile HTML trop volumineuse est refusée", () => {
    const huge = { ...FIELDS, html: "x".repeat(MAX_HTML_CHARS + 1) };
    const envelope = signEnvelope(SECRET, huge, NOW, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope(SECRET, envelope, NOW), { ok: false, reason: "too_large" });
  });

  test("une charge utile texte trop volumineuse est refusée", () => {
    const huge = { ...FIELDS, text: "x".repeat(MAX_TEXT_CHARS + 1) };
    const envelope = signEnvelope(SECRET, huge, NOW, "nonce-0123456789abcdef");
    assert.deepEqual(verifyEnvelope(SECRET, envelope, NOW), { ok: false, reason: "too_large" });
  });

  test("les limites client et récepteur sont identiques (280000 / 60000)", () => {
    // Doit rester synchronisé avec MAX_HTML_LENGTH / MAX_TEXT_LENGTH de Code.gs.
    assert.equal(MAX_HTML_CHARS, 280_000);
    assert.equal(MAX_TEXT_CHARS, 60_000);
  });

  test("un nonce déjà vu est un rejeu", () => {
    const envelope = signEnvelope(SECRET, FIELDS, NOW, "nonce-0123456789abcdef");
    const seen = new Set<string>(["nonce-0123456789abcdef"]);
    assert.deepEqual(verifyEnvelope(SECRET, envelope, NOW, (nonce) => seen.has(nonce)), {
      ok: false,
      reason: "replay",
    });
  });

  test("deux envois produisent des nonces différents", () => {
    const first = signEnvelope(SECRET, FIELDS, NOW);
    const second = signEnvelope(SECRET, FIELDS, NOW);
    assert.notEqual(first.nonce, second.nonce);
    assert.notEqual(first.signature, second.signature);
  });
});
