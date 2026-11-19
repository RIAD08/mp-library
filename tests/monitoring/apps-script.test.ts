import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { createContext, runInContext } from "node:vm";

import { signEnvelope, type SignedFields } from "../../scripts/report/sign.ts";

const SECRET = "a".repeat(64);
const SOURCE = readFileSync(
  join(process.cwd(), "docs", "monitoring", "apps-script", "Code.gs"),
  "utf8",
);

type ReceiverReply = {
  ok: boolean;
  delivered?: boolean;
  duplicate?: boolean;
  error?: string;
};

type Harness = {
  post: (envelope: unknown) => ReceiverReply;
  postRaw: (raw: string) => ReceiverReply;
  get: () => ReceiverReply;
  emails: Array<Record<string, unknown>>;
  properties: Map<string, string>;
  cache: Map<string, string>;
};

function createHarness(secret: string | null = SECRET): Harness {
  const properties = new Map<string, string>();
  if (secret !== null) properties.set("REPORT_HMAC_SECRET", secret);
  const cache = new Map<string, string>();
  const emails: Array<Record<string, unknown>> = [];

  const output = (text: string) => ({
    text,
    mimeType: "",
    setMimeType(mimeType: string) {
      this.mimeType = mimeType;
      return this;
    },
    getContent() {
      return this.text;
    },
  });

  const context = createContext({
    console: { log: () => undefined, error: () => undefined },
    JSON,
    Number,
    String,
    isFinite,
    Date,
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => output(text),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key: string) => properties.get(key) ?? null,
        setProperty: (key: string, value: string) => {
          properties.set(key, value);
        },
        deleteProperty: (key: string) => {
          properties.delete(key);
        },
        getProperties: () => Object.fromEntries(properties),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (key: string) => cache.get(key) ?? null,
        put: (key: string, value: string) => {
          cache.set(key, value);
        },
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      Charset: { UTF_8: "UTF_8" },
      computeDigest: (_algorithm: string, value: string) =>
        Array.from(createHash("sha256").update(String(value), "utf8").digest()),
      computeHmacSha256Signature: (value: string, key: string) =>
        Array.from(createHmac("sha256", String(key)).update(String(value), "utf8").digest()),
    },
    MailApp: {
      sendEmail: (message: Record<string, unknown>) => {
        emails.push(message);
      },
    },
  });

  runInContext(`${SOURCE}\n;globalThis.__doGet = doGet; globalThis.__doPost = doPost;`, context);
  const sandbox = context as unknown as {
    __doPost: (event: { postData: { contents: string } }) => { text: string };
    __doGet: () => { text: string };
  };

  return {
    post: (envelope: unknown) => JSON.parse(sandbox.__doPost({ postData: { contents: JSON.stringify(envelope) } }).text),
    postRaw: (raw: string) => JSON.parse(sandbox.__doPost({ postData: { contents: raw } }).text),
    get: () => JSON.parse(sandbox.__doGet().text),
    emails,
    properties,
    cache,
  };
}

const FIELDS: SignedFields = {
  mode: "daily",
  dedupeKey: "2026-11-19",
  subject: "[MP LIBRARY] Rapport quotidien — 2026-11-19 — OK",
  text: "Rapport texte",
  html: "<p>Rapport HTML</p>",
};

describe("Apps Script : réception signée", () => {
  test("accepte une enveloppe valide et envoie un seul email", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(reply.ok, true);
    assert.equal(reply.delivered, true);
    assert.equal(harness.emails.length, 1);
    assert.equal(harness.emails[0].subject, FIELDS.subject);
    assert.equal(harness.emails[0].to, "hourmatriad07@gmail.com");
    assert.equal(harness.properties.get("sent:2026-11-19") !== undefined, true);
  });

  test("un second envoi pour la même date est un doublon sans second email", () => {
    const harness = createHarness();
    const first = harness.post(signEnvelope(SECRET, FIELDS));
    const second = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(first.delivered, true);
    assert.equal(second.ok, true);
    assert.equal(second.duplicate, true);
    assert.equal(second.delivered, false);
    assert.equal(harness.emails.length, 1);
  });

  test("un mode test utilise une clé distincte sans bloquer le rapport quotidien", () => {
    const harness = createHarness();
    harness.post(signEnvelope(SECRET, { ...FIELDS, mode: "test", dedupeKey: "2026-11-19-test-abc" }));
    harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(harness.emails.length, 2);
    assert.equal(harness.properties.has("sent:2026-11-19-test-abc"), true);
    assert.equal(harness.properties.has("sent:2026-11-19"), true);
  });

  test("une signature invalide est refusée sans email", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const tampered = { ...envelope, signature: "b".repeat(64) };
    const reply = harness.post(tampered);

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "bad_signature");
    assert.equal(harness.emails.length, 0);
  });

  test("une charge utile modifiée est refusée", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const reply = harness.post({ ...envelope, html: "<p>Falsifié</p>" });

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "bad_signature");
    assert.equal(harness.emails.length, 0);
  });

  test("un horodatage expiré est refusé", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS, Date.now() - 10 * 60 * 1000));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "expired");
    assert.equal(harness.emails.length, 0);
  });

  test("un horodatage trop en avance est refusé", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS, Date.now() + 5 * 60 * 1000));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "expired");
  });

  test("un rejeu strict du même nonce est refusé", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    assert.equal(harness.post(envelope).ok, true);
    const replay = harness.post(envelope);

    assert.equal(replay.ok, false);
    assert.equal(replay.error, "replay");
    assert.equal(harness.emails.length, 1);
  });

  test("un secret absent empêche tout envoi", () => {
    const harness = createHarness(null);
    const reply = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "not_configured");
    assert.equal(harness.emails.length, 0);
  });

  test("une version inconnue est refusée", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const reply = harness.post({ ...envelope, version: 2 });
    assert.equal(reply.ok, false);
    assert.equal(reply.error, "unsupported_version");
  });
});

describe("Apps Script : entrées malformées", () => {
  test("GET est refusé", () => {
    assert.deepEqual(createHarness().get(), { ok: false, error: "method_not_allowed" });
  });

  test("un JSON invalide est refusé", () => {
    const harness = createHarness();
    assert.deepEqual(harness.postRaw("{"), { ok: false, error: "bad_json" });
    assert.equal(harness.emails.length, 0);
  });

  test("une enveloppe incomplète est refusée sans email", () => {
    const harness = createHarness();
    const reply = harness.post({ version: 1, mode: "daily" });
    assert.equal(reply.ok, false);
    assert.equal(harness.emails.length, 0);
  });
});
