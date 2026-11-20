import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { signEnvelope, type SignedFields } from "../../scripts/report/sign.ts";
import { sendEnvelope } from "../../scripts/report/send.ts";
import { jsonResponse, textResponse, type Route, routedFetch } from "./fetch-mock.ts";

const SECRET = "a".repeat(64);
const WEBHOOK = "https://script.google.com/macros/s/de-test/exec";

const FIELDS: SignedFields = {
  mode: "daily",
  dedupeKey: "2026-11-19",
  subject: "[MP LIBRARY] Rapport quotidien — 2026-11-19 — OK",
  text: "texte",
  html: "<p>html</p>",
};

const ENVELOPE = signEnvelope(SECRET, FIELDS);

describe("envoi : contrat Apps Script", () => {
  test("un ok JSON vaut livraison réussie même si HTTP n'est pas 200", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => jsonResponse({ ok: true, delivered: true }, 200),
      retries: 0,
    });

    assert.equal(outcome.delivered, true);
    assert.equal(outcome.duplicate, false);
    assert.equal(outcome.error, null);
  });

  test("un doublon est un succès", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => jsonResponse({ ok: true, duplicate: true, delivered: false }, 200),
      retries: 0,
    });

    assert.equal(outcome.error, null);
    assert.equal(outcome.duplicate, true);
    assert.equal(outcome.delivered, false);
  });

  test("un refus explicite du récepteur est une erreur visible", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => jsonResponse({ ok: false, error: "bad_signature" }, 200),
      retries: 0,
    });

    assert.equal(outcome.error, "bad_signature");
    assert.equal(outcome.delivered, false);
  });

  test("une réponse non JSON est une erreur, pas un succès", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => textResponse("<html>login</html>", 200),
      retries: 0,
    });

    assert.equal(outcome.error, "http_200");
    assert.equal(outcome.delivered, false);
  });

  test("un 500 est réessayé puis abandonné avec erreur", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => textResponse("boom", 500),
      retries: 1,
      timeoutMs: 2_000,
      backoffMs: 0,
    });

    assert.equal(outcome.status, 500);
    assert.equal(outcome.error, "http_500");
    assert.equal(outcome.attempts, 2);
  });

  test("un 500 transitoire suivi d'un succès est livré", async () => {
    let calls = 0;
    const routes: Route[] = [
      {
        match: "script.google.com",
        response: () => {
          calls += 1;
          return calls === 1
            ? textResponse("indisponible", 500)
            : jsonResponse({ ok: true, delivered: true }, 200);
        },
      },
    ];

    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: routedFetch(routes),
      retries: 1,
      timeoutMs: 2_000,
      backoffMs: 0,
    });

    assert.equal(outcome.delivered, true);
    assert.equal(outcome.attempts, 2);
  });

  test("un rejeu sur une nouvelle tentative signifie que le premier envoi a abouti", async () => {
    let calls = 0;
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) {
          const error = new Error("timeout");
          error.name = "TimeoutError";
          throw error;
        }
        return jsonResponse({ ok: false, error: "replay" }, 200);
      },
      retries: 1,
      timeoutMs: 2_000,
      backoffMs: 0,
    });

    assert.equal(outcome.error, null);
    assert.equal(outcome.delivered, true);
    assert.equal(outcome.duplicate, true);
    assert.equal(outcome.attempts, 2);
  });

  test("une panne réseau remonte une erreur structurée", async () => {
    const outcome = await sendEnvelope({
      webhookUrl: WEBHOOK,
      envelope: ENVELOPE,
      fetchImpl: async () => {
        const error = new Error("ENOTFOUND");
        error.name = "TypeError";
        throw error;
      },
      retries: 0,
    });

    assert.equal(outcome.status, 0);
    assert.equal(outcome.error, "TypeError");
    assert.equal(outcome.delivered, false);
  });
});
