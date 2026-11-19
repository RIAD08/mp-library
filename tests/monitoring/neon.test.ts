import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  assertReadOnlySql,
  classifyDatabaseError,
  collectNeon,
  READ_ONLY_QUERIES,
  type SqlQuery,
} from "../../scripts/report/collectors/neon.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";

function neonSection(output: { sections: Section[] }): Section {
  const found = output.sections.find((candidate) => candidate.id === "neon");
  assert.ok(found);
  return found;
}

function healthyQuery(): SqlQuery {
  return async (text: string) => {
    const query = text as keyof typeof READ_ONLY_QUERIES;
    const byText: Record<string, unknown[]> = {
      [READ_ONLY_QUERIES.selectOne]: [{ ok: 1 }],
      [READ_ONLY_QUERIES.tables]: [{ table_name: "feedback" }, { table_name: "feedback_attempt" }],
      [READ_ONLY_QUERIES.feedbackColumns]: [{ column_name: "email_status" }],
      [READ_ONLY_QUERIES.feedbackStats]: [
        { total: 12, sent: 12, failed: 0, pending: 0, stale_pending: 0 },
      ],
    };
    void query;
    const rows = byText[text];
    if (!rows) throw new Error(`requête non simulée : ${text}`);
    return rows;
  };
}

describe("Neon : garde-fou lecture seule", () => {
  test("accepte les requêtes du collecteur", () => {
    for (const text of Object.values(READ_ONLY_QUERIES)) {
      assert.doesNotThrow(() => assertReadOnlySql(text), text);
    }
  });

  test("refuse toute écriture", () => {
    for (const text of [
      "DELETE FROM feedback",
      "UPDATE feedback SET email_status = 'sent'",
      "INSERT INTO feedback (message) VALUES ('x')",
      "DROP TABLE feedback",
      "ALTER TABLE feedback ADD COLUMN x int",
      "CREATE TABLE x (id int)",
      "TRUNCATE feedback",
      "GRANT ALL ON feedback TO public",
    ]) {
      assert.throws(() => assertReadOnlySql(text), /refusé/, text);
    }
  });

  test("refuse plusieurs instructions, les commentaires et les clauses d'écriture", () => {
    assert.throws(() => assertReadOnlySql("SELECT 1; DROP TABLE feedback"), /une seule instruction/);
    assert.throws(() => assertReadOnlySql("SELECT 1 -- commentaire"), /commentaires/);
    assert.throws(() => assertReadOnlySql("SELECT 1 /* x */"), /commentaires/);
    assert.throws(() => assertReadOnlySql("/* x */ SELECT 1"), /SELECT/);
    assert.throws(() => assertReadOnlySql("SELECT * INTO copie FROM feedback"), /écriture/);
  });

  test("accepte une clause WHERE contenant un littéral", () => {
    assert.doesNotThrow(() =>
      assertReadOnlySql("SELECT * FROM feedback WHERE email_status = 'sent'"),
    );
  });

  test("refuse ce qui ne commence pas par SELECT", () => {
    assert.throws(() => assertReadOnlySql("WITH x AS (SELECT 1) SELECT * FROM x"), /SELECT/);
    assert.throws(() => assertReadOnlySql(""), /SELECT/);
  });
});

describe("Neon : classification des erreurs", () => {
  test("un timeout est CRITICAL", () => {
    const error = new Error("timed out");
    error.name = "TimeoutError";
    assert.deepEqual(classifyDatabaseError(error), { status: "CRITICAL", category: "timeout" });
  });

  test("un identifiant invalide est BLOCKED", () => {
    const result = classifyDatabaseError(new Error("password authentication failed for user"));
    assert.equal(result.status, "BLOCKED");
    assert.equal(result.category, "credentials");
  });

  test("une erreur réseau est CRITICAL", () => {
    const result = classifyDatabaseError(new Error("getaddrinfo ENOTFOUND db.example"));
    assert.equal(result.status, "CRITICAL");
    assert.equal(result.category, "network");
  });
});

describe("Neon : collecteur", () => {
  test("sans identifiant lecture seule, la section est BLOCKED", async () => {
    const output = await collectNeon({ readonlyUrl: null, apiKey: null, projectId: null });
    assert.equal(sectionStatus(neonSection(output)), "BLOCKED");
    assert.equal(output.facts.neon_sql_configured, false);
    assert.equal(output.facts.neon_sql_ok, false);
  });

  test("exécute SELECT 1 et les agrégats en lecture seule", async () => {
    const executed: string[] = [];
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async (text: string) => {
        executed.push(text);
        return healthyQuery()(text);
      },
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:sql")?.status, "OK");
    assert.equal(output.facts.neon_sql_ok, true);
    assert.equal(output.facts.feedback_total, 12);
    assert.equal(output.facts.feedback_sent, 12);
    assert.equal(output.facts.feedback_failed, 0);
    assert.equal(sectionStatus(neonSection(output)), "OK");
    for (const text of executed) assert.doesNotThrow(() => assertReadOnlySql(text));
  });

  test("une base injoignable est CRITICAL, jamais OK", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => {
        throw new Error("ECONNREFUSED");
      },
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:sql")?.status, "CRITICAL");
    assert.equal(output.facts.neon_sql_ok, false);
  });

  test("un rôle absent est BLOCKED et le message n'est pas exposé", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => {
        throw new Error("password authentication failed for user lecteur");
      },
    });

    const sql = neonSection(output).checks.find((check) => check.id === "neon:sql");
    assert.equal(sql?.status, "BLOCKED");
    assert.doesNotMatch(sql?.detail ?? "", /password|lecteur/i);
  });

  test("un échec de notification feedback est WARNING", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async (text: string) => {
        if (text === READ_ONLY_QUERIES.feedbackStats) {
          return [{ total: 12, sent: 10, failed: 2, pending: 0, stale_pending: 0 }];
        }
        return healthyQuery()(text);
      },
    });

    assert.equal(
      neonSection(output).checks.find((check) => check.id === "neon:feedback-email")?.status,
      "WARNING",
    );
    assert.equal(output.facts.feedback_failed, 2);
  });

  test("sans clé API Neon, la disponibilité API reste informative", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => healthyQuery(),
    });

    const api = neonSection(output).checks.find((check) => check.id === "neon:api");
    assert.equal(api?.status, "UNKNOWN");
    assert.equal(api?.informational, true);
  });
});
