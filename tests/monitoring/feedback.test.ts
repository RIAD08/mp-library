import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { collectFeedback } from "../../scripts/report/collectors/feedback.ts";
import type { FetchLike } from "../../scripts/report/http.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";
import { emptyResponse } from "./fetch-mock.ts";

const BASE = "https://mp-library-riad08.vercel.app";

function feedbackFetch(methods: string[]): FetchLike {
  return async (input, init) => {
    const method = init?.method ?? "GET";
    methods.push(`${method} ${new URL(input).pathname}`);
    if (!new URL(input).pathname.endsWith("/api/feedback")) {
      throw new Error(`chemin non simulé : ${input}`);
    }
    if (method === "OPTIONS") return emptyResponse(204);
    if (method === "GET") return emptyResponse(405);
    throw new Error(`méthode inattendue : ${method}`);
  };
}

function feedbackSection(output: { sections: Section[] }): Section {
  const found = output.sections.find((candidate) => candidate.id === "feedback");
  assert.ok(found);
  return found;
}

describe("Feedback : contrôle sans écriture", () => {
  test("aucun POST de test n'est envoyé", async () => {
    const methods: string[] = [];
    await collectFeedback({ baseUrl: BASE, fetchImpl: feedbackFetch(methods), retries: 0 });

    assert.deepEqual(methods.filter((entry) => entry.startsWith("POST")), []);
    assert.ok(methods.includes("GET /api/feedback"));
    assert.ok(methods.includes("OPTIONS /api/feedback"));
  });

  test("GET 405 et OPTIONS 204 sont conformes", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: feedbackFetch([]),
      retries: 0,
    });

    assert.equal(feedbackSection(output).checks.find((check) => check.id === "api:feedback-get")?.status, "OK");
    assert.equal(
      feedbackSection(output).checks.find((check) => check.id === "api:feedback-options")?.status,
      "OK",
    );
    assert.equal(output.facts.feedback_api_ok, true);
  });

  test("l'absence de lecture SQL rend le statut email BLOCKED", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: feedbackFetch([]),
      retries: 0,
    });

    assert.equal(
      feedbackSection(output).checks.find((check) => check.id === "feedback:email-status")?.status,
      "BLOCKED",
    );
  });

  test("les statistiques agrégées sont reprises depuis Neon", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: feedbackFetch([]),
      retries: 0,
      dbFacts: {
        feedback_total: 12,
        feedback_sent: 12,
        feedback_failed: 0,
        feedback_pending: 0,
        feedback_stale_pending: 0,
      },
    });

    const status = feedbackSection(output).checks.find((check) => check.id === "feedback:email-status");
    assert.equal(status?.status, "OK");
    assert.match(status?.detail ?? "", /12 feedback/);
    assert.equal(output.facts.feedback_check_total, 12);
  });

  test("un échec d'envoi d'email est WARNING", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: feedbackFetch([]),
      retries: 0,
      dbFacts: { feedback_total: 12, feedback_sent: 11, feedback_failed: 1, feedback_pending: 0 },
    });

    assert.equal(
      feedbackSection(output).checks.find((check) => check.id === "feedback:email-status")?.status,
      "WARNING",
    );
  });

  test("l'absence de test d'écriture est documentée comme limite", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: feedbackFetch([]),
      retries: 0,
    });

    const writeTests = feedbackSection(output).checks.find(
      (check) => check.id === "feedback:write-tests",
    );
    assert.equal(writeTests?.informational, true);
    assert.match(writeTests?.detail ?? "", /Aucun POST/);
  });

  test("un GET 200 inattendu est WARNING", async () => {
    const output = await collectFeedback({
      baseUrl: BASE,
      fetchImpl: async (input) =>
        new URL(input).pathname.endsWith("/api/feedback")
          ? emptyResponse(200)
          : emptyResponse(404),
      retries: 0,
    });

    assert.equal(
      feedbackSection(output).checks.find((check) => check.id === "api:feedback-get")?.status,
      "WARNING",
    );
    assert.equal(sectionStatus(feedbackSection(output)), "WARNING");
  });
});
