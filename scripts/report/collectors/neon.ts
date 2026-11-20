import { neon } from "@neondatabase/serverless";

import { withTimeout } from "../async.ts";
import { httpRequest, MONITOR_USER_AGENT, type FetchLike } from "../http.ts";
import type { Check, CheckStatus, CollectorOutput, EvidenceKind, Metrics, Section } from "../types.ts";

export type SqlQuery = (text: string) => Promise<unknown>;

export type NeonOptions = {
  readonlyUrl: string | null;
  apiKey: string | null;
  projectId: string | null;
  fetchImpl?: FetchLike;
  /** Injected in tests; defaults to the official Neon serverless driver. */
  queryFactory?: (connectionString: string) => SqlQuery;
  timeoutMs?: number;
};

/**
 * Every SQL statement used by the monitoring. They are constants so a static
 * test can assert that no statement mutates the database.
 */
export const READ_ONLY_QUERIES = {
  role:
    "SELECT current_user AS role_name, " +
    "(SELECT rolsuper FROM pg_roles WHERE rolname = current_user) AS is_superuser, " +
    "(SELECT rolcreatedb OR rolcreaterole FROM pg_roles WHERE rolname = current_user) AS can_create_roles, " +
    "(SELECT tableowner FROM pg_tables WHERE schemaname = 'public' AND tablename = 'feedback') AS feedback_owner, " +
    "(SELECT tableowner FROM pg_tables WHERE schemaname = 'public' AND tablename = 'feedback_attempt') AS feedback_attempt_owner, " +
    "CASE WHEN to_regclass('public.feedback') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback', 'INSERT') END AS feedback_can_insert, " +
    "CASE WHEN to_regclass('public.feedback') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback', 'UPDATE') END AS feedback_can_update, " +
    "CASE WHEN to_regclass('public.feedback') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback', 'DELETE') END AS feedback_can_delete, " +
    "CASE WHEN to_regclass('public.feedback_attempt') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback_attempt', 'INSERT') END AS feedback_attempt_can_insert, " +
    "CASE WHEN to_regclass('public.feedback_attempt') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback_attempt', 'UPDATE') END AS feedback_attempt_can_update, " +
    "CASE WHEN to_regclass('public.feedback_attempt') IS NULL THEN NULL ELSE has_table_privilege(current_user, 'public.feedback_attempt', 'DELETE') END AS feedback_attempt_can_delete",
  selectOne: "SELECT 1 AS ok",
  tables:
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  feedbackColumns:
    "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'feedback' ORDER BY column_name",
  feedbackStats:
    "SELECT count(*)::int AS total, count(*) FILTER (WHERE email_status = 'sent')::int AS sent, count(*) FILTER (WHERE email_status = 'failed')::int AS failed, count(*) FILTER (WHERE email_status = 'pending')::int AS pending, count(*) FILTER (WHERE email_status = 'pending' AND created_at < now() - interval '1 hour')::int AS stale_pending, max(created_at) AS last_created FROM feedback",
} as const;

const FORBIDDEN_KEYWORDS =
  /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|merge|copy|vacuum|call|do|begin|commit|rollback|set|reset|into|listen|notify)\b/i;

/**
 * Reject anything that is not a single read-only SELECT. Comments and multiple
 * statements are refused so that a malformed query can never escalate.
 */
export function assertReadOnlySql(text: string): void {
  const normalized = text.trim();
  if (!/^select\b/i.test(normalized)) {
    throw new Error("SQL refusé : seul un SELECT est autorisé");
  }
  if (normalized.includes(";")) {
    throw new Error("SQL refusé : une seule instruction est autorisée");
  }
  if (normalized.includes("--") || normalized.includes("/*")) {
    throw new Error("SQL refusé : commentaires interdits");
  }
  const withoutLiterals = normalized.replace(/'(?:[^']|'')*'/g, "''");
  if (FORBIDDEN_KEYWORDS.test(withoutLiterals)) {
    throw new Error("SQL refusé : opération d'écriture détectée");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1" || value === "t" || value === "true") return true;
  if (value === 0 || value === "0" || value === "f" || value === "false") return false;
  return null;
}

type QueryOutcome = {
  rows: Record<string, unknown>[];
  ms: number;
  error: unknown | null;
};

async function runQuery(query: SqlQuery, text: string, timeoutMs: number): Promise<QueryOutcome> {
  const started = Date.now();
  try {
    assertReadOnlySql(text);
    const value = await withTimeout(query(text), timeoutMs);
    return {
      rows: Array.isArray(value) ? value.filter(isRecord) : [],
      ms: Date.now() - started,
      error: null,
    };
  } catch (error) {
    return { rows: [], ms: Date.now() - started, error };
  }
}

/**
 * Credential and connectivity errors are BLOCKED (the monitoring is not
 * configured correctly) whereas timeouts and network failures are CRITICAL
 * (production may be down). Only the category is reported, never the message.
 */
export function classifyDatabaseError(error: unknown): { status: CheckStatus; category: string } {
  const name = error instanceof Error ? error.name : "Error";
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (name === "TimeoutError" || name === "AbortError" || /timeout|timed out/.test(message)) {
    return { status: "CRITICAL", category: "timeout" };
  }
  if (/password|authentication|role|permission|not authorized|invalid_authorization|does not exist|tenant/.test(message)) {
    return { status: "BLOCKED", category: "credentials" };
  }
  if (/econnrefused|enotfound|eai_again|fetch failed|network|socket|connect/.test(message)) {
    return { status: "CRITICAL", category: "network" };
  }
  return { status: "CRITICAL", category: "query_failed" };
}

type RoleEvaluation = {
  check: Check;
  /** Identity established and safe enough to run the read-only queries. */
  verified: boolean;
  /** Fail closed: no further SQL is sent when false. */
  proceed: boolean;
};

type TableGuard = {
  name: string;
  owner: string | null;
  writes: { operation: "INSERT" | "UPDATE" | "DELETE"; granted: boolean | null }[];
};

/**
 * Read the ownership and write-privilege columns for one application table.
 * A missing value is kept as `null` so the evaluation can fail closed instead
 * of silently treating it as "no privilege".
 */
function tableGuard(
  row: Record<string, unknown>,
  name: string,
  ownerField: string,
  fields: { insert: string; update: string; delete: string },
): TableGuard {
  const owner = typeof row[ownerField] === "string" ? (row[ownerField] as string) : null;
  return {
    name,
    owner,
    writes: [
      { operation: "INSERT", granted: asBoolean(row[fields.insert]) },
      { operation: "UPDATE", granted: asBoolean(row[fields.update]) },
      { operation: "DELETE", granted: asBoolean(row[fields.delete]) },
    ],
  };
}

/**
 * Verify that the configured credential is a dedicated monitoring role: not a
 * superuser, not the owner of the application tables, and without INSERT,
 * UPDATE or DELETE on them. This is the runtime counterpart of the static
 * "SELECT only" guard: the guard constrains the statements, this check proves
 * the effective role permissions at connection time.
 */
export function evaluateMonitoringRole(outcome: QueryOutcome): RoleEvaluation {
  if (outcome.error) {
    const classified = classifyDatabaseError(outcome.error);
    return {
      verified: false,
      proceed: false,
      check: {
        id: "neon:role",
        label: "Rôle de surveillance (lecture seule)",
        status: classified.status,
        evidence: "unavailable",
        detail:
          classified.status === "BLOCKED"
            ? "Rôle de surveillance non vérifiable : identifiant refusé ou rôle absent (détail non exposé). Aucune requête supplémentaire n'est exécutée."
            : "Rôle de surveillance non vérifiable : la base n'a pas répondu à la requête d'identité. Aucune requête supplémentaire n'est exécutée.",
        metrics: { category: classified.category },
      },
    };
  }

  const row = outcome.rows[0] ?? {};
  const roleName = typeof row.role_name === "string" && row.role_name !== "" ? row.role_name : null;
  const superuser = asBoolean(row.is_superuser);
  const canCreate = asBoolean(row.can_create_roles);

  const blocked = (detail: string, evidence: EvidenceKind = "verified"): RoleEvaluation => ({
    verified: false,
    proceed: false,
    check: {
      id: "neon:role",
      label: "Rôle de surveillance (lecture seule)",
      status: "BLOCKED",
      evidence,
      detail,
    },
  });

  if (!roleName) {
    return blocked("Identité du rôle illisible : aucune requête supplémentaire n'est exécutée.", "unavailable");
  }

  if (superuser === null) {
    return blocked(
      "Impossible de vérifier si le rôle est superutilisateur : aucune requête supplémentaire n'est exécutée.",
      "unavailable",
    );
  }

  if (superuser) {
    return blocked(
      "Le rôle configuré est superutilisateur. Utiliser un rôle dédié en lecture seule ; aucune requête supplémentaire n'est exécutée.",
    );
  }

  const tables = [
    tableGuard(row, "public.feedback", "feedback_owner", {
      insert: "feedback_can_insert",
      update: "feedback_can_update",
      delete: "feedback_can_delete",
    }),
    tableGuard(row, "public.feedback_attempt", "feedback_attempt_owner", {
      insert: "feedback_attempt_can_insert",
      update: "feedback_attempt_can_update",
      delete: "feedback_attempt_can_delete",
    }),
  ];

  const unreadableOwner = tables.find((table) => table.owner === null);
  if (unreadableOwner) {
    return blocked(
      `Propriété de ${unreadableOwner.name} non vérifiable (table absente ou métadonnée illisible) : aucune requête supplémentaire n'est exécutée.`,
      "unavailable",
    );
  }

  const owned = tables.find((table) => table.owner === roleName);
  if (owned) {
    return blocked(
      `Le rôle configuré est propriétaire de la table ${owned.name} : un propriétaire peut modifier le schéma et les données. Aucune requête supplémentaire n'est exécutée.`,
    );
  }

  const granted = tables.flatMap((table) =>
    table.writes
      .filter((write) => write.granted === true)
      .map((write) => `${write.operation} sur ${table.name}`),
  );
  if (granted.length > 0) {
    return blocked(
      `Le rôle configuré possède des privilèges d'écriture (${granted.join(", ")}) : un rôle de surveillance doit être strictement en lecture seule. Aucune requête supplémentaire n'est exécutée.`,
    );
  }

  const unreadablePrivilege = tables.flatMap((table) =>
    table.writes
      .filter((write) => write.granted === null)
      .map((write) => `${write.operation} sur ${table.name}`),
  );
  if (unreadablePrivilege.length > 0) {
    return blocked(
      `Privilèges d'écriture non vérifiables (${unreadablePrivilege.join(", ")}) : aucune requête supplémentaire n'est exécutée.`,
      "unavailable",
    );
  }

  if (canCreate === null) {
    return blocked(
      "Privilèges CREATEDB/CREATEROLE non vérifiables : aucune requête supplémentaire n'est exécutée.",
      "unavailable",
    );
  }

  const tableNames = tables.map((table) => table.name).join(" et ");
  const readOnlyDetail = `non propriétaire de ${tableNames}, sans privilège INSERT/UPDATE/DELETE sur ces deux tables`;

  if (canCreate) {
    return {
      verified: true,
      proceed: true,
      check: {
        id: "neon:role",
        label: "Rôle de surveillance (lecture seule)",
        status: "WARNING",
        evidence: "verified",
        detail: `Rôle de surveillance non superutilisateur, ${readOnlyDetail}, mais doté de privilèges CREATEDB/CREATEROLE : à restreindre.`,
      },
    };
  }

  return {
    verified: true,
    proceed: true,
    check: {
      id: "neon:role",
      label: "Rôle de surveillance (lecture seule)",
      status: "OK",
      evidence: "verified",
      detail: `Rôle de surveillance vérifié : non superutilisateur, ${readOnlyDetail}, sans privilège de création.`,
    },
  };
}

type NeonApiResponse = { status: number; data: unknown; error: string | null };

async function neonApi(
  apiKey: string,
  path: string,
  options: NeonOptions,
): Promise<NeonApiResponse> {
  const response = await httpRequest(`https://console.neon.tech/api/v2${path}`, {
    method: "GET",
    headers: {
      authorization: `Bearer ${apiKey}`,
      accept: "application/json",
      "user-agent": MONITOR_USER_AGENT,
    },
    timeoutMs: options.timeoutMs ?? 12_000,
    retries: 1,
    fetchImpl: options.fetchImpl,
  });

  let data: unknown = null;
  if (response.body) {
    try {
      data = JSON.parse(response.body);
    } catch {
      data = null;
    }
  }
  return { status: response.status, data, error: response.error };
}

function defaultQueryFactory(connectionString: string): SqlQuery {
  const sql = neon(connectionString);
  return async (text: string) => sql.query(text);
}

export async function collectNeon(options: NeonOptions): Promise<CollectorOutput> {
  const checks: Check[] = [];
  const facts: Metrics = {
    neon_sql_configured: options.readonlyUrl !== null,
    neon_sql_ok: false,
    neon_role_verified: false,
    feedback_total: -1,
    feedback_sent: -1,
    feedback_failed: -1,
    feedback_pending: -1,
    feedback_stale_pending: -1,
    neon_pitr_hours: -1,
  };

  if (!options.readonlyUrl) {
    checks.push({
      id: "neon:sql",
      label: "SELECT 1 (lecture seule)",
      status: "BLOCKED",
      evidence: "unavailable",
      detail:
        "Aucun identifiant lecture seule fourni (NEON_READONLY_DATABASE_URL). " +
        "Le rôle propriétaire de production n'est jamais utilisé pour la surveillance.",
    });
  } else {
    const query = (options.queryFactory ?? defaultQueryFactory)(options.readonlyUrl);
    const timeoutMs = options.timeoutMs ?? 8_000;

    // Fail closed: verify the credential is a dedicated monitoring role before
    // running anything else. A misconfigured URL is BLOCKED, never "healthy".
    const role = await runQuery(query, READ_ONLY_QUERIES.role, timeoutMs);
    const roleCheck = evaluateMonitoringRole(role);
    checks.push(roleCheck.check);
    facts.neon_role_verified = roleCheck.verified;

    const selectOne = roleCheck.proceed
      ? await runQuery(query, READ_ONLY_QUERIES.selectOne, timeoutMs)
      : { rows: [], ms: 0, error: null };

    if (!roleCheck.proceed) {
      // No further SQL with an unverified credential.
    } else if (selectOne.error) {
      const classified = classifyDatabaseError(selectOne.error);
      checks.push({
        id: "neon:sql",
        label: "SELECT 1 (lecture seule)",
        status: classified.status,
        evidence: "unavailable",
        detail:
          classified.status === "BLOCKED"
            ? "Connexion refusée : identifiant lecture seule invalide ou rôle absent (détail non exposé)."
            : "La base n'a pas répondu correctement à la requête de contrôle (SELECT 1).",
        metrics: { category: classified.category },
      });
    } else {
      const first = selectOne.rows[0];
      const value = first ? asNumber(first.ok) : null;
      if (value === 1) {
        checks.push({
          id: "neon:sql",
          label: "SELECT 1 (lecture seule)",
          status: "OK",
          evidence: "verified",
          detail: `Base joignable, SELECT 1 exécuté en ${selectOne.ms} ms.`,
          metrics: { ms: selectOne.ms },
        });
        facts.neon_sql_ok = true;
        facts.neon_select_ms = selectOne.ms;
      } else {
        checks.push({
          id: "neon:sql",
          label: "SELECT 1 (lecture seule)",
          status: "WARNING",
          evidence: "verified",
          detail: "Réponse inattendue à SELECT 1.",
        });
      }
    }

    if (roleCheck.proceed && !selectOne.error) {
      const tables = await runQuery(query, READ_ONLY_QUERIES.tables, timeoutMs);
      if (tables.error) {
        checks.push({
          id: "neon:tables",
          label: "Tables applicatives",
          status: "WARNING",
          evidence: "unavailable",
          detail: "Liste des tables non lisible.",
        });
      } else {
        const names = tables.rows
          .map((row) => (typeof row.table_name === "string" ? row.table_name : null))
          .filter((name): name is string => name !== null);
        const expected = ["feedback", "feedback_attempt"];
        const missing = expected.filter((name) => !names.includes(name));
        checks.push({
          id: "neon:tables",
          label: "Tables applicatives",
          status: missing.length === 0 ? "OK" : "WARNING",
          evidence: "verified",
          detail:
            missing.length === 0
              ? `Tables attendues présentes (${names.length} table(s) publique(s)).`
              : `Table(s) attendue(s) absente(s) : ${missing.join(", ")}.`,
          metrics: { count: names.length },
        });

        const columns = await runQuery(query, READ_ONLY_QUERIES.feedbackColumns, timeoutMs);
        const columnNames = columns.error
          ? []
          : columns.rows
              .map((row) => (typeof row.column_name === "string" ? row.column_name : null))
              .filter((name): name is string => name !== null);

        if (columns.error) {
          checks.push({
            id: "neon:feedback-email",
            label: "Notifications email des feedbacks",
            status: "UNKNOWN",
            evidence: "unavailable",
            informational: true,
            detail: "Colonnes de la table feedback non lisibles.",
          });
        } else if (!columnNames.includes("email_status")) {
          checks.push({
            id: "neon:feedback-email",
            label: "Notifications email des feedbacks",
            status: "UNKNOWN",
            evidence: "unavailable",
            informational: true,
            detail: "Colonne email_status absente : statut d'envoi non vérifiable.",
          });
        } else {
          const stats = await runQuery(query, READ_ONLY_QUERIES.feedbackStats, timeoutMs);
          if (stats.error) {
            checks.push({
              id: "neon:feedback-email",
              label: "Notifications email des feedbacks",
              status: "UNKNOWN",
              evidence: "unavailable",
              informational: true,
              detail: "Statistiques agrégées des feedbacks non lisibles.",
            });
          } else {
            const row = stats.rows[0] ?? {};
            const total = asNumber(row.total) ?? 0;
            const sent = asNumber(row.sent) ?? 0;
            const failed = asNumber(row.failed) ?? 0;
            const pending = asNumber(row.pending) ?? 0;
            const stalePending = asNumber(row.stale_pending) ?? 0;
            facts.feedback_total = total;
            facts.feedback_sent = sent;
            facts.feedback_failed = failed;
            facts.feedback_pending = pending;
            facts.feedback_stale_pending = stalePending;
            checks.push({
              id: "neon:feedback-email",
              label: "Notifications email des feedbacks",
              status: failed > 0 || stalePending > 0 ? "WARNING" : "OK",
              evidence: "verified",
              detail: `${total} feedback(s) au total : ${sent} envoyé(s), ${failed} échec(s), ${pending} en attente (dont ${stalePending} depuis plus d'une heure).`,
              metrics: { total, sent, failed, pending, stale_pending: stalePending },
            });
          }
        }
      }
    }
  }

  if (!options.apiKey) {
    checks.push({
      id: "neon:api",
      label: "Disponibilité et PITR (API Neon)",
      status: "UNKNOWN",
      evidence: "unavailable",
      informational: true,
      detail:
        "Aucune clé API Neon fournie : disponibilité du projet et fenêtre PITR non vérifiables par API. Le test SQL reste la source principale.",
    });
  } else {
    const projectsResponse = await neonApi(options.apiKey, "/projects?limit=100", options);
    const projects =
      projectsResponse.status === 200 && isRecord(projectsResponse.data) && Array.isArray(projectsResponse.data.projects)
        ? projectsResponse.data.projects.filter(isRecord)
        : null;

    if (!projects) {
      checks.push({
        id: "neon:api",
        label: "Disponibilité et PITR (API Neon)",
        status: "WARNING",
        evidence: "unavailable",
        detail: `API Neon non lisible (${projectsResponse.status === 0 ? "réseau" : `HTTP ${projectsResponse.status}`}).`,
      });
    } else {
      const project = projects.find(
        (candidate) =>
          (options.projectId !== null && candidate.id === options.projectId) ||
          (typeof candidate.name === "string" && /mp-library|byzantine/i.test(candidate.name)),
      );

      if (!project || typeof project.id !== "string") {
        checks.push({
          id: "neon:api",
          label: "Disponibilité et PITR (API Neon)",
          status: "WARNING",
          evidence: "verified",
          detail: "Projet Neon mp-library introuvable dans le compte associé à la clé API.",
        });
      } else {
        const branchesResponse = await neonApi(
          options.apiKey,
          `/projects/${encodeURIComponent(project.id)}/branches?limit=100`,
          options,
        );
        const branches =
          branchesResponse.status === 200 &&
          isRecord(branchesResponse.data) &&
          Array.isArray(branchesResponse.data.branches)
            ? branchesResponse.data.branches.filter(isRecord)
            : null;

        if (!branches) {
          checks.push({
            id: "neon:api",
            label: "Disponibilité et PITR (API Neon)",
            status: "WARNING",
            evidence: "unavailable",
            detail: `Branches du projet non lisibles (${branchesResponse.status === 0 ? "réseau" : `HTTP ${branchesResponse.status}`}).`,
          });
        } else {
          const primary =
            branches.find((branch) => branch.default === true || branch.primary === true) ?? branches[0];
          const retentionSeconds = primary ? asNumber(primary.history_retention_seconds) : null;
          const pitrHours = retentionSeconds !== null ? Math.round((retentionSeconds / 3600) * 10) / 10 : null;
          const state = primary && typeof primary.current_state === "string" ? primary.current_state : "inconnu";
          facts.neon_pitr_hours = pitrHours ?? -1;

          checks.push({
            id: "neon:api",
            label: "Disponibilité et PITR (API Neon)",
            status: state === "ready" ? "OK" : "WARNING",
            evidence: "verified",
            detail:
              pitrHours === null
                ? `Branche principale en état « ${state} », fenêtre PITR non communiquée.`
                : `Branche principale en état « ${state} », fenêtre PITR de ${pitrHours} h.`,
            metrics: { pitr_hours: pitrHours ?? -1, branches: branches.length },
            informational: pitrHours !== null && pitrHours < 24,
          });

          if (pitrHours !== null && pitrHours < 24) {
            checks.push({
              id: "neon:pitr",
              label: "Fenêtre de restauration",
              status: "WARNING",
              evidence: "verified",
              informational: true,
              detail: `PITR limitée à ${pitrHours} h (plan gratuit) : toute perte au-delà est irrécupérable sans export.`,
            });
          }
        }
      }
    }
  }

  const section: Section = { id: "neon", title: "Neon Database", checks };
  return { sections: [section], facts };
}
