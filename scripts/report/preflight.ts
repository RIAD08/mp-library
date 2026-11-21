/**
 * Read-only activation preflight.
 *
 * The daily report cannot be activated until every required credential exists
 * and the Neon credential is a genuine read-only role. This module checks the
 * configuration *without ever printing a value*: it only reports presence,
 * shape, and the result of a live SELECT-only identity probe.
 *
 * It is deliberately side-effect free by default. `--live` performs SELECT
 * queries against Neon through the same collector used by the report; it never
 * sends email, never POSTs the webhook, and never writes to the database.
 */

import { pathToFileURL } from "node:url";

import { collectNeon } from "./collectors/neon.ts";
import type { Env } from "./config.ts";
import { isValidSecret, signEnvelope, verifyEnvelope } from "./sign.ts";

export type PreflightStatus = "OK" | "WARNING" | "BLOCKED" | "MISSING";

export type PreflightCheck = {
  readonly id: string;
  readonly label: string;
  readonly status: PreflightStatus;
  readonly detail: string;
  /** A required check that is MISSING or BLOCKED prevents activation. */
  readonly required: boolean;
};

export type PreflightResult = {
  readonly checks: PreflightCheck[];
  /** True when every required check is OK or WARNING (warning = usable). */
  readonly ready: boolean;
  readonly blockers: number;
  readonly warnings: number;
};

export type PreflightOptions = {
  /** Run the Neon SELECT-only role probe. Requires a network connection. */
  readonly live?: boolean;
  /** Injection point for tests; defaults to the real collector. */
  readonly collectNeon?: typeof collectNeon;
};

function read(env: Env, ...names: string[]): string | null {
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) return value;
  }
  return null;
}

function check(
  id: string,
  label: string,
  status: PreflightStatus,
  detail: string,
  required = true,
): PreflightCheck {
  return { id, label, status, detail, required };
}

function missing(id: string, label: string, name: string): PreflightCheck {
  return check(id, label, "MISSING", `${name} absent.`, true);
}

/** A token that is present but contains whitespace is almost always a copy error. */
function looksLikeToken(value: string): boolean {
  return value.length >= 8 && !/\s/.test(value);
}

function parsePostgresUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") return null;
    return url;
  } catch {
    return null;
  }
}

function parseHttpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function emailLooksValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Documentation and UI often contain copy-paste placeholders. They must never
 * count as configured credentials, even when they are long enough to satisfy a
 * length check.
 */
function looksLikePlaceholder(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (normalized.includes("<") || normalized.includes(">")) return true;
  return /^(changeme|change-me|placeholder|example|your[-_ ].+|replace[-_ ].+|todo)$/.test(normalized);
}

function databaseCheck(env: Env): PreflightCheck {
  const id = "neon-readonly-url";
  const label = "Neon — chaîne lecture seule";
  const value = read(env, "NEON_READONLY_DATABASE_URL");
  if (!value) return missing(id, label, "NEON_READONLY_DATABASE_URL");
  if (looksLikePlaceholder(value)) {
    return check(id, label, "BLOCKED", "La chaîne contient encore une valeur d'exemple non remplacée.");
  }

  const url = parsePostgresUrl(value);
  if (!url) {
    return check(
      id,
      label,
      "BLOCKED",
      "Chaîne illisible ou protocole non PostgreSQL (attendu : postgresql://).",
    );
  }

  let role = "";
  try {
    role = decodeURIComponent(url.username);
  } catch {
    role = url.username;
  }

  if (!role) {
    return check(id, label, "BLOCKED", "Aucun rôle dans la chaîne : le rôle de surveillance est obligatoire.");
  }
  if (/^postgres$/i.test(role) || /owner$/i.test(role)) {
    return check(
      id,
      label,
      "BLOCKED",
      "Le rôle ressemble au rôle propriétaire/administrateur. Utiliser un rôle dédié en lecture seule.",
    );
  }
  if (!url.password) {
    return check(id, label, "BLOCKED", "La chaîne ne contient pas de mot de passe.");
  }
  let password = url.password;
  try {
    password = decodeURIComponent(url.password);
  } catch {
    // Keep the raw form for the placeholder check.
  }
  if (looksLikePlaceholder(password)) {
    return check(id, label, "BLOCKED", "Le mot de passe est encore une valeur d'exemple non remplacée.");
  }
  if (!url.hostname) {
    return check(id, label, "BLOCKED", "La chaîne ne contient pas d'hôte.");
  }

  const sslmode = url.searchParams.get("sslmode");
  if (sslmode !== "require" && sslmode !== "verify-ca" && sslmode !== "verify-full") {
    return check(
      id,
      label,
      "WARNING",
      "Rôle dédié et mot de passe présents, mais sslmode=require n'est pas explicite.",
    );
  }

  if (role !== "mp_library_monitor") {
    return check(
      id,
      label,
      "WARNING",
      "Rôle dédié présent, mais son nom diffère du rôle documenté mp_library_monitor : vérifier qu'il est bien restreint.",
    );
  }

  return check(id, label, "OK", "Rôle dédié, mot de passe et sslmode=require présents.");
}

function webhookCheck(env: Env): PreflightCheck {
  const id = "report-webhook-url";
  const label = "Webhook Apps Script";
  const value = read(env, "REPORT_WEBHOOK_URL");
  if (!value) return missing(id, label, "REPORT_WEBHOOK_URL");

  const url = parseHttpsUrl(value);
  if (!url) {
    return check(id, label, "BLOCKED", "URL illisible ou non HTTPS : Apps Script exige HTTPS.");
  }
  if (/\/dev\/?$/.test(url.pathname)) {
    return check(
      id,
      label,
      "BLOCKED",
      "URL /dev détectée : le déploiement de test n'accepte pas les POST anonymes. Utiliser l'URL /exec.",
    );
  }
  if (!/\/exec\/?$/.test(url.pathname)) {
    return check(id, label, "WARNING", "URL HTTPS valide, mais elle ne se termine pas par /exec.");
  }
  if (!/(^|\.)script\.google\.com$/i.test(url.hostname) && !/(^|\.)googleusercontent\.com$/i.test(url.hostname)) {
    return check(id, label, "WARNING", "URL /exec, mais l'hôte n'est pas un domaine Google Apps Script connu.");
  }

  return check(id, label, "OK", "URL HTTPS de déploiement /exec.");
}

function hmacCheck(env: Env): PreflightCheck {
  const id = "report-hmac-secret";
  const label = "Secret HMAC partagé";
  const value = read(env, "REPORT_HMAC_SECRET");
  if (!value) return missing(id, label, "REPORT_HMAC_SECRET");
  if (looksLikePlaceholder(value)) {
    return check(id, label, "BLOCKED", "Valeur d'exemple non remplacée.");
  }

  if (!isValidSecret(value)) {
    return check(id, label, "BLOCKED", "Secret trop court : 32 caractères minimum.");
  }
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    return check(
      id,
      label,
      "WARNING",
      "Secret assez long, mais ce n'est pas la valeur hexadécimale de 64 caractères recommandée.",
    );
  }
  return check(id, label, "OK", "Secret de 64 caractères hexadécimaux.");
}

function selfTestCheck(env: Env): PreflightCheck {
  const id = "hmac-selftest";
  const label = "Cohérence signature/vérification";
  const secret = read(env, "REPORT_HMAC_SECRET");
  if (!secret) {
    return check(id, label, "MISSING", "Impossible sans REPORT_HMAC_SECRET.", true);
  }
  if (looksLikePlaceholder(secret)) {
    return check(id, label, "BLOCKED", "Valeur d'exemple non remplacée.", true);
  }
  if (!isValidSecret(secret)) {
    return check(id, label, "BLOCKED", "Impossible avec un secret trop court.", true);
  }

  const now = Date.now();
  try {
    const signed = signEnvelope(
      secret,
      {
        mode: "test",
        dedupeKey: "test:preflight:0",
        subject: "preflight",
        text: "preflight",
        html: "preflight",
      },
      now,
      "00000000-0000-4000-8000-000000000000",
    );
    const verified = verifyEnvelope(secret, signed, now);
    return verified.ok
      ? check(id, label, "OK", "Aller-retour HMAC-SHA256 réussi.")
      : check(id, label, "BLOCKED", "L'aller-retour HMAC échoue : ne pas activer.", true);
  } catch {
    return check(id, label, "BLOCKED", "L'aller-retour HMAC a levé une erreur : ne pas activer.", true);
  }
}

/**
 * Pure configuration evaluation. No network, no file access, no logging.
 * The returned details never contain a credential value.
 */
export function evaluatePreflight(env: Env): PreflightResult {
  const checks: PreflightCheck[] = [];

  const vercel = read(env, "VERCEL_TOKEN");
  checks.push(
    !vercel
      ? missing("vercel-token", "Vercel — jeton Viewer", "VERCEL_TOKEN")
      : looksLikePlaceholder(vercel)
        ? check("vercel-token", "Vercel — jeton Viewer", "BLOCKED", "Valeur d'exemple non remplacée.")
        : looksLikeToken(vercel)
          ? check("vercel-token", "Vercel — jeton Viewer", "OK", "Jeton présent (valeur non affichée).")
          : check("vercel-token", "Vercel — jeton Viewer", "BLOCKED", "Jeton présent mais invalide (espace ou trop court)."),
  );

  const uptime = read(env, "UPTIMEROBOT_API_KEY", "UPTIME_ROBOT_API_KEY");
  checks.push(
    !uptime
      ? missing("uptimerobot-key", "UptimeRobot — clé lecture seule", "UPTIMEROBOT_API_KEY")
      : looksLikePlaceholder(uptime)
        ? check("uptimerobot-key", "UptimeRobot — clé lecture seule", "BLOCKED", "Valeur d'exemple non remplacée.")
        : looksLikeToken(uptime)
          ? check("uptimerobot-key", "UptimeRobot — clé lecture seule", "OK", "Clé présente (valeur non affichée).")
          : check("uptimerobot-key", "UptimeRobot — clé lecture seule", "BLOCKED", "Clé présente mais invalide (espace ou trop courte)."),
  );

  checks.push(databaseCheck(env));

  const neonApi = read(env, "NEON_API_KEY");
  checks.push(
    !neonApi
      ? check(
          "neon-api-key",
          "Neon — clé API (PITR)",
          "WARNING",
          "NEON_API_KEY absente : disponibilité et fenêtre PITR non vérifiables. Recommandé, non bloquant.",
          false,
        )
      : looksLikePlaceholder(neonApi)
        ? check(
            "neon-api-key",
            "Neon — clé API (PITR)",
            "WARNING",
            "Valeur d'exemple non remplacée : disponibilité et PITR non vérifiables. Recommandé, non bloquant.",
            false,
          )
        : check("neon-api-key", "Neon — clé API (PITR)", "OK", "Clé API présente (valeur non affichée).", false),
  );

  checks.push(webhookCheck(env));
  checks.push(hmacCheck(env));
  checks.push(selfTestCheck(env));

  const toEmail = read(env, "REPORT_TO_EMAIL");
  checks.push(
    !toEmail
      ? check(
          "report-to-email",
          "Destinataire",
          "OK",
          "REPORT_TO_EMAIL absente : valeur par défaut du code utilisée.",
          false,
        )
      : check(
          "report-to-email",
          "Destinataire",
          emailLooksValid(toEmail) ? "OK" : "WARNING",
          emailLooksValid(toEmail) ? "Adresse de destination valide." : "Adresse de destination suspecte.",
          false,
        ),
  );

  const target = read(env, "REPORT_TARGET_URL");
  checks.push(
    !target
      ? check("target-url", "Site cible", "OK", "REPORT_TARGET_URL absente : valeur par défaut utilisée.", false)
      : parseHttpsUrl(target)
        ? check("target-url", "Site cible", "OK", "URL HTTPS valide.", false)
        : check("target-url", "Site cible", "WARNING", "URL cible non HTTPS ou illisible.", false),
  );

  const admin = read(env, "REPORT_ADMIN_TOKEN");
  checks.push(
    check(
      "report-admin-token",
      "Jeton administration (facultatif)",
      "OK",
      admin ? "Présent : protection de branche et rulesets vérifiables." : "Absent : ces contrôles resteront UNKNOWN, ce qui est accepté.",
      false,
    ),
  );

  return summarize(checks);
}

function summarize(checks: PreflightCheck[]): PreflightResult {
  const blockers = checks.filter(
    (item) => item.required && (item.status === "MISSING" || item.status === "BLOCKED"),
  ).length;
  const warnings = checks.filter((item) => item.status === "WARNING").length;
  return { checks, ready: blockers === 0, blockers, warnings };
}

/**
 * Optional live probe. Runs the same SELECT-only identity query as the report
 * and maps the result into preflight checks. A role that is not provably
 * read-only fails closed.
 */
export async function addLiveNeonProbe(
  result: PreflightResult,
  env: Env,
  options: PreflightOptions = {},
): Promise<PreflightResult> {
  const value = read(env, "NEON_READONLY_DATABASE_URL");
  if (!value) return summarize([...result.checks]);

  const collect = options.collectNeon ?? collectNeon;
  const output = await collect({ readonlyUrl: value, apiKey: null, projectId: null });
  const section = output.sections.find((candidate) => candidate.id === "neon");
  if (!section) {
    return summarize([
      ...result.checks,
      check("neon-live-role", "Neon — rôle vérifié en direct", "BLOCKED", "Le collecteur n'a produit aucune section."),
    ]);
  }

  const liveChecks: PreflightCheck[] = [];
  for (const probe of [
    { id: "neon-live-role", label: "Neon — rôle vérifié en direct", checkId: "neon:role" },
    { id: "neon-live-sql", label: "Neon — SELECT 1 en direct", checkId: "neon:sql" },
  ]) {
    const found = section.checks.find((candidate) => candidate.id === probe.checkId);
    if (!found) continue;
    const status: PreflightStatus =
      found.status === "OK" ? "OK" : found.status === "WARNING" ? "WARNING" : "BLOCKED";
    liveChecks.push(check(probe.id, probe.label, status, found.detail));
  }

  if (liveChecks.length === 0) {
    liveChecks.push(
      check("neon-live-role", "Neon — rôle vérifié en direct", "BLOCKED", "Aucune vérification de rôle disponible."),
    );
  }

  return summarize([...result.checks, ...liveChecks]);
}

export async function preflight(env: Env, options: PreflightOptions = {}): Promise<PreflightResult> {
  const result = evaluatePreflight(env);
  return options.live ? addLiveNeonProbe(result, env, options) : result;
}

function statusLabel(status: PreflightStatus): string {
  return status.padEnd(8, " ");
}

export function renderPreflight(result: PreflightResult): string {
  const lines = ["Préflight d'activation — MP Library", ""];
  for (const item of result.checks) {
    lines.push(`[${statusLabel(item.status)}] ${item.label} — ${item.detail}`);
  }
  lines.push("");
  if (result.ready) {
    lines.push(
      `Résultat : PRÊT${result.warnings > 0 ? ` avec ${result.warnings} avertissement(s)` : ""}. Aucun secret n'a été affiché.`,
    );
  } else {
    lines.push(
      `Résultat : NON PRÊT — ${result.blockers} point(s) bloquant(s), ${result.warnings} avertissement(s). Aucun secret n'a été affiché.`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function main(): Promise<number> {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(
      [
        "Usage : npm run report:preflight -- [--live] [--json]",
        "",
        "  --live  Interroge Neon en SELECT seul pour vérifier le rôle.",
        "  --json  Sortie JSON structurée (sans aucun secret).",
        "",
        "Sans --live, aucun appel réseau n'est effectué.",
        "",
      ].join("\n"),
    );
    return 0;
  }

  const result = await preflight(process.env, { live: argv.includes("--live") });
  process.stdout.write(
    argv.includes("--json") ? `${JSON.stringify(result, null, 2)}\n` : renderPreflight(result),
  );
  return result.ready ? 0 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch(() => {
      process.stderr.write("Préflight interrompu par une erreur interne (aucun secret affiché).\n");
      process.exitCode = 1;
    });
}
