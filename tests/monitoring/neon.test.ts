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
      [READ_ONLY_QUERIES.role]: [
        {
          role_name: "monitor",
          is_superuser: false,
          can_create_roles: false,
          feedback_owner: "owner_role",
          feedback_attempt_owner: "owner_role",
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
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

  test("vérifie le rôle avant d'exécuter SELECT 1 et les agrégats", async () => {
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

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:role")?.status, "OK");
    assert.equal(output.facts.neon_role_verified, true);
    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:sql")?.status, "OK");
    assert.equal(output.facts.neon_sql_ok, true);
    assert.equal(output.facts.feedback_total, 12);
    assert.equal(output.facts.feedback_sent, 12);
    assert.equal(output.facts.feedback_failed, 0);
    assert.equal(sectionStatus(neonSection(output)), "OK");
    assert.equal(executed[0], READ_ONLY_QUERIES.role);
    for (const text of executed) assert.doesNotThrow(() => assertReadOnlySql(text));
  });

  test("une base injoignable est CRITICAL, jamais OK, et arrête les requêtes", async () => {
    const executed: string[] = [];
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async (text: string) => {
        executed.push(text);
        throw new Error("ECONNREFUSED");
      },
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:role")?.status, "CRITICAL");
    assert.equal(output.facts.neon_sql_ok, false);
    assert.equal(output.facts.neon_role_verified, false);
    assert.equal(sectionStatus(neonSection(output)), "CRITICAL");
    assert.deepEqual(executed, [READ_ONLY_QUERIES.role]);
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

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.doesNotMatch(role?.detail ?? "", /password|lecteur/i);
    assert.equal(sectionStatus(neonSection(output)), "BLOCKED");
  });

  test("un superutilisateur est BLOCKED sans requête supplémentaire", async () => {
    const executed: string[] = [];
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async (text: string) => {
        executed.push(text);
        return [
          { role_name: "owner", is_superuser: true, can_create_roles: true, feedback_owner: "owner" },
        ];
      },
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:role")?.status, "BLOCKED");
    assert.deepEqual(executed, [READ_ONLY_QUERIES.role]);
    assert.equal(sectionStatus(neonSection(output)), "BLOCKED");
  });

  test("le propriétaire de la table feedback est BLOCKED", async () => {
    // monitor owns public.feedback → must be BLOCKED and mention "propriétaire"
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [
        {
          role_name: "owner",
          is_superuser: false,
          can_create_roles: false,
          feedback_owner: "owner",
          feedback_attempt_owner: "other_role",
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
    });

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.match(role?.detail ?? "", /propriétaire/);
  });

  // F-N4 — feedback_attempt owned by the monitoring role → BLOCKED
  test("le propriétaire de la table feedback_attempt est BLOCKED", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [
        {
          role_name: "monitor",
          is_superuser: false,
          can_create_roles: false,
          feedback_owner: "other_role",
          feedback_attempt_owner: "monitor",
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
    });

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.match(role?.detail ?? "", /propriétaire/);
    assert.equal(output.facts.neon_role_verified, false);
  });

  // F-N4 — each INSERT/UPDATE/DELETE privilege on both tables → BLOCKED
  for (const [table, field] of [
    ["feedback", "feedback_can_insert"],
    ["feedback", "feedback_can_update"],
    ["feedback", "feedback_can_delete"],
    ["feedback_attempt", "feedback_attempt_can_insert"],
    ["feedback_attempt", "feedback_attempt_can_update"],
    ["feedback_attempt", "feedback_attempt_can_delete"],
  ] as const) {
    test(`privilege ${field} granted → BLOCKED`, async () => {
      const output = await collectNeon({
        readonlyUrl: "postgres://lecteur:secret@db.example/mp",
        apiKey: null,
        projectId: null,
        queryFactory: () => async () => [
          {
            role_name: "monitor",
            is_superuser: false,
            can_create_roles: false,
            feedback_owner: "other_role",
            feedback_attempt_owner: "other_role",
            feedback_can_insert: false,
            feedback_can_update: false,
            feedback_can_delete: false,
            feedback_attempt_can_insert: false,
            feedback_attempt_can_update: false,
            feedback_attempt_can_delete: false,
            [field]: true,
          },
        ],
      });

      const role = neonSection(output).checks.find((check) => check.id === "neon:role");
      assert.equal(role?.status, "BLOCKED", `expected BLOCKED when ${field} = true`);
      assert.match(role?.detail ?? "", new RegExp("public\\." + table));
      assert.equal(output.facts.neon_role_verified, false);
    });
  }

  // F-N4 — any unreadable write privilege (null) → BLOCKED
  for (const [table, field] of [
    ["feedback", "feedback_can_insert"],
    ["feedback", "feedback_can_update"],
    ["feedback", "feedback_can_delete"],
    ["feedback_attempt", "feedback_attempt_can_insert"],
    ["feedback_attempt", "feedback_attempt_can_update"],
    ["feedback_attempt", "feedback_attempt_can_delete"],
  ] as const) {
    test(`privilege ${field} unreadable (null) → BLOCKED`, async () => {
      const output = await collectNeon({
        readonlyUrl: "postgres://lecteur:secret@db.example/mp",
        apiKey: null,
        projectId: null,
        queryFactory: () => async () => [
          {
            role_name: "monitor",
            is_superuser: false,
            can_create_roles: false,
            feedback_owner: "other_role",
            feedback_attempt_owner: "other_role",
            feedback_can_insert: false,
            feedback_can_update: false,
            feedback_can_delete: false,
            feedback_attempt_can_insert: false,
            feedback_attempt_can_update: false,
            feedback_attempt_can_delete: false,
            [field]: null,
          },
        ],
      });

      const role = neonSection(output).checks.find((check) => check.id === "neon:role");
      assert.equal(role?.status, "BLOCKED", `expected BLOCKED when ${field} = null`);
      assert.equal(role?.evidence, "unavailable");
      assert.match(role?.detail ?? "", new RegExp("public\\." + table));
      assert.equal(output.facts.neon_role_verified, false);
    });
  }

  // F-N4 — unreadable ownership on feedback → BLOCKED
  test("propriété de feedback non vérifiable (null) → BLOCKED", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [
        {
          role_name: "monitor",
          is_superuser: false,
          can_create_roles: false,
          feedback_owner: null,
          feedback_attempt_owner: "other_role",
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
    });

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.equal(role?.evidence, "unavailable");
    assert.match(role?.detail ?? "", /public\.feedback\b/);
    assert.equal(output.facts.neon_role_verified, false);
  });

  // F-N4 — unreadable ownership on feedback_attempt → BLOCKED
  test("propriété de feedback_attempt non vérifiable (null) → BLOCKED", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [
        {
          role_name: "monitor",
          is_superuser: false,
          can_create_roles: false,
          feedback_owner: "other_role",
          feedback_attempt_owner: null,
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
    });

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.equal(role?.evidence, "unavailable");
    assert.match(role?.detail ?? "", /public\.feedback_attempt/);
    assert.equal(output.facts.neon_role_verified, false);
  });

  // F-N4 — unreadable superuser status (null) → BLOCKED
  test("statut superutilisateur non vérifiable (null) → BLOCKED", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [
        {
          role_name: "monitor",
          is_superuser: null,
          can_create_roles: false,
          feedback_owner: "other_role",
          feedback_attempt_owner: "other_role",
          feedback_can_insert: false,
          feedback_can_update: false,
          feedback_can_delete: false,
          feedback_attempt_can_insert: false,
          feedback_attempt_can_update: false,
          feedback_attempt_can_delete: false,
        },
      ],
    });

    const role = neonSection(output).checks.find((check) => check.id === "neon:role");
    assert.equal(role?.status, "BLOCKED");
    assert.equal(role?.evidence, "unavailable");
    assert.equal(output.facts.neon_role_verified, false);
  });

  test("un rôle avec CREATEDB/CREATEROLE est WARNING", async () => {
    // All new fields must be present and clean for the check to reach the CREATEDB branch.
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async (text: string) => {
        if (text === READ_ONLY_QUERIES.role) {
          return [
            {
              role_name: "monitor",
              is_superuser: false,
              can_create_roles: true,
              feedback_owner: "owner_role",
              feedback_attempt_owner: "owner_role",
              feedback_can_insert: false,
              feedback_can_update: false,
              feedback_can_delete: false,
              feedback_attempt_can_insert: false,
              feedback_attempt_can_update: false,
              feedback_attempt_can_delete: false,
            },
          ];
        }
        return healthyQuery()(text);
      },
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:role")?.status, "WARNING");
  });

  test("une identité illisible est BLOCKED", async () => {
    const output = await collectNeon({
      readonlyUrl: "postgres://lecteur:secret@db.example/mp",
      apiKey: null,
      projectId: null,
      queryFactory: () => async () => [{ is_superuser: false }],
    });

    assert.equal(neonSection(output).checks.find((check) => check.id === "neon:role")?.status, "BLOCKED");
    assert.equal(output.facts.neon_role_verified, false);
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
