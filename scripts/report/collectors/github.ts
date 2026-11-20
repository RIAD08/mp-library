import { readFileSync } from "node:fs";

import { httpRequest, MONITOR_USER_AGENT, type FetchLike } from "../http.ts";
import type { Check, CheckStatus, CollectorOutput, Metrics, Section } from "../types.ts";

export type GithubOptions = {
  repo: string;
  token: string | null;
  /**
   * Optional fine-grained token with "Administration: read". `GITHUB_TOKEN`
   * cannot be granted that permission, so branch protection and rulesets are
   * UNKNOWN/BLOCKED without it — never silently "absent".
   */
  adminToken?: string | null;
  /** Workflow file monitored as "the CI". */
  ciWorkflow?: string;
  fetchImpl?: FetchLike;
  lockfilePath?: string;
  timeoutMs?: number;
};

export type DependencyScope = "production" | "development" | "unknown";

export type DependencyScopes = {
  production: Set<string>;
  development: Set<string>;
};

export type DependabotAlert = {
  number: number;
  severity: "low" | "moderate" | "high" | "critical" | "unknown";
  packageName: string;
  scope: DependencyScope;
  manifest: string | null;
  summary: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseDependencyScopes(lockfile: unknown): DependencyScopes {
  const production = new Set<string>();
  const development = new Set<string>();

  if (!isRecord(lockfile) || !isRecord(lockfile.packages)) return { production, development };

  for (const [key, value] of Object.entries(lockfile.packages)) {
    const marker = "node_modules/";
    const index = key.lastIndexOf(marker);
    if (index < 0) continue;
    const name = key.slice(index + marker.length);
    if (!name || name.includes("node_modules/")) continue;
    const dev = isRecord(value) && value.dev === true;
    if (dev) development.add(name);
    else production.add(name);
  }

  return { production, development };
}

export function loadDependencyScopes(lockfilePath = "package-lock.json"): DependencyScopes {
  try {
    return parseDependencyScopes(JSON.parse(readFileSync(lockfilePath, "utf8")));
  } catch {
    return { production: new Set<string>(), development: new Set<string>() };
  }
}

export function scopeFor(name: string, scopes: DependencyScopes): DependencyScope {
  if (scopes.production.has(name)) return "production";
  if (scopes.development.has(name)) return "development";
  return "unknown";
}

function readSeverity(value: unknown): DependabotAlert["severity"] {
  if (value === "low" || value === "moderate" || value === "high" || value === "critical") return value;
  return "unknown";
}

export function parseDependabotAlerts(data: unknown, scopes: DependencyScopes): DependabotAlert[] {
  if (!Array.isArray(data)) return [];
  const alerts: DependabotAlert[] = [];

  for (const entry of data) {
    if (!isRecord(entry)) continue;
    const advisory = isRecord(entry.security_advisory) ? entry.security_advisory : null;
    const dependency = isRecord(entry.dependency) ? entry.dependency : null;
    const pkg = dependency && isRecord(dependency.package) ? dependency.package : null;
    const name = typeof pkg?.name === "string" ? pkg.name : "paquet-inconnu";
    alerts.push({
      number: typeof entry.number === "number" ? entry.number : 0,
      severity: readSeverity(advisory?.severity),
      packageName: name,
      scope: scopeFor(name, scopes),
      manifest: typeof dependency?.manifest_path === "string" ? dependency.manifest_path : null,
      summary: typeof advisory?.summary === "string" ? advisory.summary : "",
    });
  }

  return alerts;
}

export type DependabotVerdict = {
  status: CheckStatus;
  total: number;
  productionHigh: number;
  developmentHigh: number;
  unknownHigh: number;
  bySeverity: Record<string, number>;
};

/**
 * Production vulnerabilities are more severe than development-only ones, but a
 * high development vulnerability is still reported as a warning: it affects
 * the build/lint toolchain, not the deployed bundle.
 */
export function dependabotVerdict(alerts: readonly DependabotAlert[]): DependabotVerdict {
  const verdict: DependabotVerdict = {
    status: "OK",
    total: alerts.length,
    productionHigh: 0,
    developmentHigh: 0,
    unknownHigh: 0,
    bySeverity: { critical: 0, high: 0, moderate: 0, low: 0, unknown: 0 },
  };

  for (const alert of alerts) {
    verdict.bySeverity[alert.severity] = (verdict.bySeverity[alert.severity] ?? 0) + 1;
    const serious = alert.severity === "critical" || alert.severity === "high";
    const moderate = alert.severity === "moderate";

    if (alert.scope === "production") {
      if (serious) {
        verdict.productionHigh += 1;
        verdict.status = "CRITICAL";
      } else if (moderate && verdict.status !== "CRITICAL") {
        verdict.status = "WARNING";
      }
    } else if (alert.scope === "development") {
      if (serious) {
        verdict.developmentHigh += 1;
        if (verdict.status === "OK") verdict.status = "WARNING";
      }
    } else if (serious) {
      verdict.unknownHigh += 1;
      if (verdict.status === "OK") verdict.status = "WARNING";
    }
  }

  return verdict;
}

type ApiResponse = {
  status: number;
  data: unknown;
  error: string | null;
  challenged: boolean;
  ms: number;
};

/**
 * CI verdict from a workflow run state. Only an explicit `completed/success`
 * is healthy: queued/in-progress runs, `startup_failure`, `neutral`, `skipped`
 * and unknown values must never become OK.
 */
const CI_SUCCESS = new Set(["success"]);
const CI_CRITICAL = new Set(["failure", "timed_out", "startup_failure"]);
const CI_WARNING = new Set(["cancelled", "action_required", "neutral", "skipped", "stale"]);

export function ciVerdict(status: string | null, conclusion: string | null): CheckStatus {
  const runStatus = typeof status === "string" ? status : "";
  const result = typeof conclusion === "string" ? conclusion : "";
  if (runStatus !== "completed") return "UNKNOWN";
  if (CI_SUCCESS.has(result)) return "OK";
  if (CI_CRITICAL.has(result)) return "CRITICAL";
  if (CI_WARNING.has(result)) return "WARNING";
  return "UNKNOWN";
}

async function githubApi(
  repo: string,
  token: string,
  path: string,
  options: GithubOptions,
): Promise<ApiResponse> {
  const response = await httpRequest(`https://api.github.com${path}`, {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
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

  return {
    status: response.status,
    data,
    error: response.error,
    challenged: response.challenged,
    ms: response.ms,
  };
}

function apiFailure(response: ApiResponse): string {
  if (response.status === 0) return `réseau (${response.error ?? "inconnu"})`;
  if (response.status === 401) return "jeton invalide ou expiré (HTTP 401)";
  if (response.status === 403) return "permission refusée (HTTP 403)";
  if (response.status === 404) return "source indisponible ou non autorisée (HTTP 404)";
  return `HTTP ${response.status}`;
}

function shortSha(value: unknown): string {
  return typeof value === "string" ? value.slice(0, 7) : "inconnu";
}

function firstLine(value: unknown, max = 120): string {
  if (typeof value !== "string") return "";
  const line = value.split("\n")[0].trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

function arrayOf(data: unknown): Record<string, unknown>[] | null {
  if (!Array.isArray(data)) return null;
  return data.filter(isRecord);
}

function daysSince(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  return Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000));
}

function blockedSection(detail: string): Section {
  return {
    id: "github",
    title: "GitHub / Dependabot / CI",
    checks: [
      {
        id: "gh:access",
        label: "Accès à l'API GitHub",
        status: "BLOCKED",
        evidence: "unavailable",
        detail,
      },
    ],
  };
}

export async function collectGithub(options: GithubOptions): Promise<CollectorOutput> {
  if (!options.token) {
    return {
      sections: [
        blockedSection(
          "Aucun jeton GitHub fourni (GITHUB_TOKEN absent). Alertes Dependabot, PR, issues, protection de branche et CI non vérifiables.",
        ),
      ],
      facts: { github_available: false },
    };
  }

  const repoResponse = await githubApi(options.repo, options.token, `/repos/${options.repo}`, options);
  if (repoResponse.status !== 200 || !isRecord(repoResponse.data)) {
    return {
      sections: [blockedSection(`Dépôt ${options.repo} inaccessible : ${apiFailure(repoResponse)}.`)],
      facts: { github_available: false },
    };
  }

  const repository = repoResponse.data;
  const defaultBranch = typeof repository.default_branch === "string" ? repository.default_branch : "main";
  const visibility = typeof repository.visibility === "string" ? repository.visibility : "inconnue";
  const privateRepo = repository.private === true;
  const ciWorkflow = options.ciWorkflow ?? "ci.yml";
  // Branch protection and rulesets need "Administration: read", which cannot be
  // granted to GITHUB_TOKEN; an explicit admin token is optional.
  const protectionToken = options.adminToken ?? options.token;

  const [commitResponse, pullsResponse, issuesResponse, dependabotResponse, secretResponse, branchResponse, rulesetsResponse, runsResponse] =
    await Promise.all([
      githubApi(options.repo, options.token, `/repos/${options.repo}/commits?sha=${encodeURIComponent(defaultBranch)}&per_page=1`, options),
      githubApi(options.repo, options.token, `/repos/${options.repo}/pulls?state=open&per_page=100&sort=created&direction=asc`, options),
      githubApi(options.repo, options.token, `/repos/${options.repo}/issues?state=open&per_page=100&sort=created&direction=asc`, options),
      githubApi(options.repo, options.token, `/repos/${options.repo}/dependabot/alerts?state=open&per_page=100`, options),
      githubApi(options.repo, options.token, `/repos/${options.repo}/secret-scanning/alerts?state=open&per_page=100`, options),
      githubApi(options.repo, protectionToken, `/repos/${options.repo}/branches/${encodeURIComponent(defaultBranch)}/protection`, options),
      githubApi(options.repo, protectionToken, `/repos/${options.repo}/rulesets?per_page=100`, options),
      githubApi(
        options.repo,
        options.token,
        `/repos/${options.repo}/actions/workflows/${encodeURIComponent(ciWorkflow)}/runs?branch=${encodeURIComponent(defaultBranch)}&per_page=1`,
        options,
      ),
    ]);

  const checks: Check[] = [];

  const repositoryCheck: Check = {
    id: "gh:repo",
    label: "Dépôt",
    status: "OK",
    evidence: "verified",
    detail: `${options.repo} (${privateRepo ? "privé" : "public"}, ${visibility}), branche par défaut ${defaultBranch}.`,
    metrics: { private: privateRepo },
  };
  checks.push(repositoryCheck);

  const commitList = Array.isArray(commitResponse.data) ? commitResponse.data : null;
  const latestCommit = commitList && commitList.length > 0 && isRecord(commitList[0]) ? commitList[0] : null;
  const commitInfo = latestCommit && isRecord(latestCommit.commit) ? latestCommit.commit : null;
  const commitDate = commitInfo && isRecord(commitInfo.committer) ? commitInfo.committer.date : null;
  const commitCheck: Check =
    commitResponse.status === 200 && latestCommit
      ? {
          id: "gh:commit",
          label: "Dernier commit",
          status: "OK",
          evidence: "verified",
          detail: `${shortSha(latestCommit.sha)} — ${firstLine(commitInfo?.message, 100)} (${typeof commitDate === "string" ? commitDate.slice(0, 10) : "date inconnue"}).`,
          metrics: { sha: typeof latestCommit.sha === "string" ? latestCommit.sha : "" },
        }
      : {
          id: "gh:commit",
          label: "Dernier commit",
          status: "WARNING",
          evidence: "unavailable",
          detail: `Dernier commit non lisible : ${apiFailure(commitResponse)}.`,
        };
  checks.push(commitCheck);
  const headSha = commitCheck.metrics?.sha && typeof commitCheck.metrics.sha === "string" ? commitCheck.metrics.sha : "";

  const pulls = arrayOf(pullsResponse.data);
  if (!pulls) {
    checks.push({
      id: "gh:pulls",
      label: "Pull requests ouvertes",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Nombre de PR non disponible : ${apiFailure(pullsResponse)}.`,
    });
  } else {
    const oldest = pulls[0];
    const oldestAge = oldest ? daysSince(oldest.created_at) : null;
    const oldestTitle = oldest ? firstLine(oldest.title, 70) : "";
    checks.push({
      id: "gh:pulls",
      label: "Pull requests ouvertes",
      status: oldestAge !== null && oldestAge > 14 ? "WARNING" : "OK",
      evidence: "verified",
      detail:
        pulls.length === 0
          ? "Aucune PR ouverte."
          : `${pulls.length} PR ouverte(s), la plus ancienne depuis ${oldestAge ?? "?"} j${oldestTitle ? ` : #${String(oldest?.number ?? "?")} ${oldestTitle}` : ""}.`,
      metrics: { open: pulls.length },
    });
  }

  const rawIssues = arrayOf(issuesResponse.data);
  if (!rawIssues) {
    checks.push({
      id: "gh:issues",
      label: "Issues ouvertes",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Nombre d'issues non disponible : ${apiFailure(issuesResponse)}.`,
    });
  } else {
    const issues = rawIssues.filter((issue) => !isRecord(issue.pull_request));
    const oldest = issues[0];
    const oldestAge = oldest ? daysSince(oldest.created_at) : null;
    checks.push({
      id: "gh:issues",
      label: "Issues ouvertes",
      status: oldestAge !== null && oldestAge > 30 ? "WARNING" : "OK",
      evidence: "verified",
      detail:
        issues.length === 0
          ? "Aucune issue ouverte."
          : `${issues.length} issue(s) ouverte(s), la plus ancienne depuis ${oldestAge ?? "?"} j.`,
      metrics: { open: issues.length },
    });
  }

  const scopes = loadDependencyScopes(options.lockfilePath ?? "package-lock.json");
  let dependabotVerdictValue: DependabotVerdict = {
    status: "OK",
    total: 0,
    productionHigh: 0,
    developmentHigh: 0,
    unknownHigh: 0,
    bySeverity: {},
  };
  // A 200 response with an unexpected body is still unreadable: never turn it
  // into "0 alert" or OK.
  const dependabotData =
    dependabotResponse.status === 200 ? arrayOf(dependabotResponse.data) : null;
  if (dependabotData !== null) {
    const alerts = parseDependabotAlerts(dependabotData, scopes);
    dependabotVerdictValue = dependabotVerdict(alerts);
    const highlights = alerts
      .slice(0, 5)
      .map((alert) => `${alert.packageName} (${alert.severity}, ${alert.scope})`)
      .join(" ; ");
    checks.push({
      id: "gh:dependabot",
      label: "Alertes Dependabot",
      status: dependabotVerdictValue.status,
      evidence: "verified",
      detail:
        alerts.length === 0
          ? "Aucune alerte Dependabot ouverte."
          : `${alerts.length} alerte(s) ouverte(s) — production : ${alerts.filter((a) => a.scope === "production").length} (dont ${dependabotVerdictValue.productionHigh} élevée(s)/critique(s)), développement : ${alerts.filter((a) => a.scope === "development").length} (dont ${dependabotVerdictValue.developmentHigh} élevée(s)/critique(s)), portée inconnue : ${alerts.filter((a) => a.scope === "unknown").length}.${highlights ? ` Principales : ${highlights}.` : ""}`,
      metrics: {
        open: alerts.length,
        production_high: dependabotVerdictValue.productionHigh,
        development_high: dependabotVerdictValue.developmentHigh,
        critical: dependabotVerdictValue.bySeverity.critical ?? 0,
        high: dependabotVerdictValue.bySeverity.high ?? 0,
      },
    });
  } else {
    checks.push({
      id: "gh:dependabot",
      label: "Alertes Dependabot",
      status: "BLOCKED",
      evidence: "unavailable",
      detail: `Alertes Dependabot non lisibles : ${apiFailure(dependabotResponse)}. Permission « security-events: read » ou offre GitHub requise. Elles ne sont comptées ni comme 0 ni comme saines.`,
    });
  }

  if (secretResponse.status === 200) {
    const secretAlerts = arrayOf(secretResponse.data) ?? [];
    checks.push({
      id: "gh:secret-scanning",
      label: "Secret scanning",
      status: secretAlerts.length > 0 ? "CRITICAL" : "OK",
      evidence: "verified",
      detail:
        secretAlerts.length === 0
          ? "Aucune alerte de secret exposé."
          : `${secretAlerts.length} alerte(s) de secret exposé à traiter immédiatement.`,
      metrics: { open: secretAlerts.length },
    });
  } else {
    checks.push({
      id: "gh:secret-scanning",
      label: "Secret scanning",
      status: "BLOCKED",
      evidence: "unavailable",
      informational: true,
      detail: `Secret scanning non disponible : ${apiFailure(secretResponse)} (GitHub Secret Protection, généralement payant sur dépôt privé).`,
    });
  }

  if (branchResponse.status === 200 && isRecord(branchResponse.data)) {
    const protection = branchResponse.data;
    const reviews = isRecord(protection.required_pull_request_reviews)
      ? protection.required_pull_request_reviews
      : null;
    const reviewCount =
      reviews && typeof reviews.required_approving_review_count === "number"
        ? reviews.required_approving_review_count
        : 0;
    const statusChecks = isRecord(protection.required_status_checks)
      ? protection.required_status_checks
      : null;
    const requiredContexts = statusChecks && Array.isArray(statusChecks.contexts) ? statusChecks.contexts.length : 0;
    const enforceAdmins =
      typeof protection.enforce_admins === "boolean"
        ? protection.enforce_admins
        : isRecord(protection.enforce_admins) && protection.enforce_admins.enabled === true;
    const minimal = reviewCount === 0 && requiredContexts === 0;
    checks.push({
      id: "gh:branch-protection",
      label: `Protection de ${defaultBranch}`,
      status: minimal ? "WARNING" : "OK",
      evidence: "verified",
      detail: minimal
        ? "Protection active mais minimale : aucune revue obligatoire ni check CI requis."
        : `Revues obligatoires : ${reviewCount}, checks requis : ${requiredContexts}, application aux admins : ${enforceAdmins ? "oui" : "non"}.`,
      metrics: { reviews: reviewCount, required_checks: requiredContexts },
    });
  } else if (branchResponse.status === 403) {
    checks.push({
      id: "gh:branch-protection",
      label: `Protection de ${defaultBranch}`,
      status: "BLOCKED",
      evidence: "unavailable",
      detail:
        "Protection de branche non lisible : permission « Administration (read) » refusée. " +
        "GITHUB_TOKEN ne peut pas recevoir cette permission ; fournir REPORT_ADMIN_TOKEN " +
        "(jeton fine-grained avec Administration: read) pour l'activer. Absence non affirmée.",
    });
  } else if (branchResponse.status === 404) {
    // 404 means "no classic protection" only if the token can read admin data.
    // A ruleset-only repository also answers 404, so cross-check before
    // claiming that the default branch is unprotected.
    const rulesets =
      rulesetsResponse.status === 200
        ? (arrayOf(rulesetsResponse.data) ?? []).filter((ruleset) => ruleset.enforcement === "active")
        : null;

    if (rulesets && rulesets.length > 0) {
      const names = rulesets
        .slice(0, 3)
        .map((ruleset) => (typeof ruleset.name === "string" ? ruleset.name : "ruleset"))
        .join(", ");
      checks.push({
        id: "gh:branch-protection",
        label: `Protection de ${defaultBranch}`,
        status: "OK",
        evidence: "verified",
        detail: `Pas de protection classique, mais ${rulesets.length} ruleset(s) actif(s) protègent la branche (${names}).`,
        metrics: { rulesets: rulesets.length },
      });
    } else if (rulesets && rulesets.length === 0) {
      checks.push({
        id: "gh:branch-protection",
        label: `Protection de ${defaultBranch}`,
        status: "WARNING",
        evidence: "verified",
        detail: `Aucune protection de branche ni ruleset actif sur ${defaultBranch}.`,
      });
    } else {
      checks.push({
        id: "gh:branch-protection",
        label: `Protection de ${defaultBranch}`,
        status: "UNKNOWN",
        evidence: "unavailable",
        detail: `Pas de protection classique ; rulesets non vérifiables (${apiFailure(rulesetsResponse)}). Absence de protection non affirmée.`,
      });
    }
  } else {
    checks.push({
      id: "gh:branch-protection",
      label: `Protection de ${defaultBranch}`,
      status: "BLOCKED",
      evidence: "unavailable",
      detail: `Protection de branche non lisible : ${apiFailure(branchResponse)}.`,
    });
  }

  const runs = isRecord(runsResponse.data) && Array.isArray(runsResponse.data.workflow_runs)
    ? runsResponse.data.workflow_runs
    : null;
  const totalRuns =
    isRecord(runsResponse.data) && typeof runsResponse.data.total_count === "number"
      ? runsResponse.data.total_count
      : null;
  const latestRun = runs && runs.length > 0 && isRecord(runs[0]) ? runs[0] : null;

  if (runsResponse.status === 404) {
    checks.push({
      id: "gh:ci",
      label: "CI GitHub Actions",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Workflow ${ciWorkflow} introuvable ou non lisible (HTTP 404) sur ${defaultBranch} : aucun contrôle CI ne peut être confirmé.`,
      metrics: { runs: 0 },
    });
  } else if (runsResponse.status !== 200) {
    checks.push({
      id: "gh:ci",
      label: "CI GitHub Actions",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Statut CI (${ciWorkflow}) non lisible : ${apiFailure(runsResponse)}.`,
    });
  } else if (!latestRun || totalRuns === 0) {
    checks.push({
      id: "gh:ci",
      label: "CI GitHub Actions",
      status: "WARNING",
      evidence: "verified",
      detail: `Aucun run du workflow ${ciWorkflow} sur ${defaultBranch}.`,
      metrics: { runs: 0 },
    });
  } else {
    const runStatus = typeof latestRun.status === "string" ? latestRun.status : null;
    const conclusion = typeof latestRun.conclusion === "string" ? latestRun.conclusion : null;
    const runName = typeof latestRun.name === "string" ? latestRun.name : ciWorkflow;
    const runDate = typeof latestRun.created_at === "string" ? latestRun.created_at.slice(0, 16).replace("T", " ") : "";
    const status = ciVerdict(runStatus, conclusion);
    checks.push({
      id: "gh:ci",
      label: "CI GitHub Actions",
      status,
      evidence: status === "UNKNOWN" ? "unavailable" : "verified",
      detail:
        status === "UNKNOWN"
          ? `Workflow ${ciWorkflow} — run « ${runName} » non terminé ou conclusion inconnue (${runStatus ?? "statut inconnu"}/${conclusion ?? "conclusion inconnue"})${runDate ? `, créé le ${runDate} UTC` : ""}. CI non vérifiée.`
          : `Workflow ${ciWorkflow} — run « ${runName} » : ${runStatus}/${conclusion}${runDate ? ` (${runDate} UTC)` : ""}.`,
      metrics: { runs: totalRuns ?? 0 },
    });
  }

  const section: Section = { id: "github", title: "GitHub / Dependabot / CI", checks };

  const facts: Metrics = {
    github_available: true,
    github_commit: headSha,
    github_open_prs: pulls?.length ?? -1,
    github_open_issues: rawIssues ? rawIssues.filter((issue) => !isRecord(issue.pull_request)).length : -1,
    dependabot_open: dependabotData !== null ? dependabotVerdictValue.total : null,
    dependabot_production_high: dependabotData !== null ? dependabotVerdictValue.productionHigh : null,
    dependabot_development_high: dependabotData !== null ? dependabotVerdictValue.developmentHigh : null,
    ci_present: runs !== null && (totalRuns ?? 0) > 0,
  };

  return { sections: [section], facts };
}
