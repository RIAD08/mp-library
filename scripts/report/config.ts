import { dedupeKeyFor, localParts, REPORT_TIMEZONE, type LocalParts } from "./time.ts";
import type { ReportMode, Metrics } from "./types.ts";

export type Env = Record<string, string | undefined>;

export type ReportConfig = {
  targetUrl: string;
  githubRepo: string;
  githubToken: string | null;
  /** Optional token with Administration: read (branch protection/rulesets). */
  githubAdminToken: string | null;
  vercelToken: string | null;
  vercelTeamId: string | null;
  vercelTeamSlug: string;
  vercelProjectId: string;
  uptimeRobotKey: string | null;
  neonReadonlyUrl: string | null;
  neonApiKey: string | null;
  neonProjectId: string | null;
  webhookUrl: string | null;
  hmacSecret: string | null;
  toEmail: string;
  mode: ReportMode;
  dryRun: boolean;
  eventName: string | null;
  runId: string;
  artifactDir: string;
  now: Date;
  local: LocalParts;
  dedupeKey: string;
};

export const DEFAULT_TARGET_URL = "https://mp-library-riad08.vercel.app";
export const DEFAULT_GITHUB_REPO = "RIAD08/mp-library";
export const DEFAULT_VERCEL_PROJECT_ID = "prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs";
export const DEFAULT_VERCEL_TEAM_SLUG = "riad08";
export const DEFAULT_REPORT_EMAIL = "hourmatriad07@gmail.com";
export const ARTIFACT_DIR = ".report";

function read(env: Env, ...names: string[]): string | null {
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) return value;
  }
  return null;
}

export function parseMode(argv: readonly string[], env: Env): ReportMode {
  if (argv.includes("--test")) return "test";
  if (env.REPORT_MODE?.trim().toLowerCase() === "test") return "test";
  return "daily";
}

export function loadConfig(
  argv: readonly string[] = process.argv.slice(2),
  env: Env = process.env,
  now: Date = new Date(),
): ReportConfig {
  const local = localParts(now, REPORT_TIMEZONE);
  const mode = parseMode(argv, env);
  const runId = read(env, "GITHUB_RUN_ID") ?? String(now.getTime());

  return {
    targetUrl: (read(env, "REPORT_TARGET_URL") ?? DEFAULT_TARGET_URL).replace(/\/+$/, ""),
    githubRepo: read(env, "REPORT_GITHUB_REPO", "GITHUB_REPOSITORY") ?? DEFAULT_GITHUB_REPO,
    githubToken: read(env, "REPORT_GITHUB_TOKEN", "GITHUB_TOKEN", "GH_REPORT_TOKEN"),
    githubAdminToken: read(env, "REPORT_ADMIN_TOKEN", "GITHUB_ADMIN_TOKEN"),
    vercelToken: read(env, "VERCEL_TOKEN"),
    vercelTeamId: read(env, "VERCEL_TEAM_ID"),
    vercelTeamSlug: read(env, "VERCEL_TEAM_SLUG") ?? DEFAULT_VERCEL_TEAM_SLUG,
    vercelProjectId: read(env, "VERCEL_PROJECT_ID") ?? DEFAULT_VERCEL_PROJECT_ID,
    uptimeRobotKey: read(env, "UPTIMEROBOT_API_KEY", "UPTIME_ROBOT_API_KEY"),
    neonReadonlyUrl: read(env, "NEON_READONLY_DATABASE_URL"),
    neonApiKey: read(env, "NEON_API_KEY"),
    neonProjectId: read(env, "NEON_PROJECT_ID"),
    webhookUrl: read(env, "REPORT_WEBHOOK_URL"),
    hmacSecret: read(env, "REPORT_HMAC_SECRET"),
    toEmail: read(env, "REPORT_TO_EMAIL") ?? DEFAULT_REPORT_EMAIL,
    mode,
    dryRun: argv.includes("--dry-run") || env.REPORT_DRY_RUN === "1",
    eventName: read(env, "GITHUB_EVENT_NAME"),
    runId,
    artifactDir: read(env, "REPORT_ARTIFACT_DIR") ?? ARTIFACT_DIR,
    now,
    local,
    dedupeKey: dedupeKeyFor(local.date, mode, runId),
  };
}

/**
 * Presence of each credential, never the value. Safe to log and to include in
 * the report footer.
 */
export function sourcePresence(config: ReportConfig): Metrics {
  return {
    github: config.githubToken !== null,
    github_admin: config.githubAdminToken !== null,
    vercel: config.vercelToken !== null,
    uptimerobot: config.uptimeRobotKey !== null,
    neon_sql: config.neonReadonlyUrl !== null,
    neon_api: config.neonApiKey !== null,
    webhook: config.webhookUrl !== null,
    hmac: config.hmacSecret !== null,
  };
}
