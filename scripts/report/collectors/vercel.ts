import { httpRequest, MONITOR_USER_AGENT, type FetchLike } from "../http.ts";
import type { Check, CheckStatus, CollectorOutput, Metrics, Section } from "../types.ts";

export type VercelOptions = {
  token: string | null;
  projectId: string;
  teamSlug: string;
  teamId: string | null;
  targetUrl: string;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
};

type VercelApiResponse = {
  status: number;
  data: unknown;
  error: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function apiFailure(response: VercelApiResponse): string {
  if (response.status === 0) return `réseau (${response.error ?? "inconnu"})`;
  if (response.status === 401) return "jeton invalide ou expiré (HTTP 401)";
  if (response.status === 403) return "permission insuffisante (HTTP 403)";
  if (response.status === 404) return "ressource introuvable (HTTP 404)";
  return `HTTP ${response.status}`;
}

async function vercelApi(
  token: string,
  path: string,
  options: VercelOptions,
): Promise<VercelApiResponse> {
  const response = await httpRequest(`https://api.vercel.com${path}`, {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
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

function ageHours(iso: unknown): number | null {
  if (typeof iso !== "string") return null;
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return null;
  return Math.max(0, Math.round((Date.now() - timestamp) / 3_600_000));
}

function deepFind(value: unknown, predicate: (key: string, value: unknown) => boolean, depth = 0): unknown {
  if (depth > 5 || typeof value !== "object" || value === null) return undefined;
  if (!Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      if (predicate(key, child)) return child;
    }
  }
  const children: unknown[] = Array.isArray(value) ? value : Object.values(value);
  for (const child of children) {
    const found = deepFind(child, predicate, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
}

type FirewallSummary = {
  enabled: boolean | null;
  botMode: string | null;
  customRules: number | null;
};

export function summarizeFirewallConfig(data: unknown): FirewallSummary {
  if (!isRecord(data)) return { enabled: null, botMode: null, customRules: null };

  const enabled = readBoolean(data.firewallEnabled) ?? readBoolean(data.enabled);
  const customRules = Array.isArray(data.rules) ? data.rules.length : null;

  const botValue = deepFind(data, (key) => key === "botProtection" || key === "bot_protection");
  let botMode: string | null = null;
  if (typeof botValue === "string") {
    botMode = botValue;
  } else if (isRecord(botValue)) {
    const mode =
      readString(botValue.mode) ??
      readString(botValue.action) ??
      readString(botValue.level) ??
      readString(botValue.status);
    if (mode) botMode = mode;
    else if (botValue.enabled === true) botMode = "enabled";
    else if (botValue.enabled === false) botMode = "disabled";
  } else if (Array.isArray(botValue)) {
    const action = deepFind(botValue, (key) => key === "action");
    botMode = typeof action === "string" ? action : null;
  }

  return { enabled, botMode, customRules };
}

function botStatus(botMode: string | null): CheckStatus {
  if (!botMode) return "UNKNOWN";
  const normalized = botMode.toLowerCase();
  if (normalized.includes("challenge")) return "OK";
  if (normalized.includes("log") || normalized.includes("monitor")) return "WARNING";
  if (normalized.includes("off") || normalized.includes("disabled") || normalized.includes("none")) {
    return "WARNING";
  }
  return "UNKNOWN";
}

function blockedSection(detail: string): Section {
  return {
    id: "vercel",
    title: "Vercel / Firewall / Bot Protection",
    checks: [
      {
        id: "vc:access",
        label: "Accès à l'API Vercel",
        status: "BLOCKED",
        evidence: "unavailable",
        detail,
      },
    ],
  };
}

export async function collectVercel(options: VercelOptions): Promise<CollectorOutput> {
  if (!options.token) {
    return {
      sections: [
        blockedSection(
          "Aucun jeton Vercel fourni (VERCEL_TOKEN absent). Déploiement, domaines, Firewall et Bot Protection non vérifiables par API.",
        ),
      ],
      facts: { vercel_available: false },
    };
  }

  let teamId = options.teamId;
  if (!teamId) {
    const teamsResponse = await vercelApi(options.token, "/v2/teams?limit=100", options);
    if (teamsResponse.status === 200 && Array.isArray((teamsResponse.data as { teams?: unknown })?.teams)) {
      const teams = (teamsResponse.data as { teams: unknown[] }).teams.filter(isRecord);
      const match = teams.find(
        (team) =>
          team.slug === options.teamSlug ||
          team.name === options.teamSlug ||
          team.id === options.teamSlug,
      );
      teamId = match && typeof match.id === "string" ? match.id : null;
    }
  }

  const withTeam = (path: string, separator: string) =>
    teamId ? `${path}${separator}teamId=${encodeURIComponent(teamId)}` : path;

  const projectResponse = await vercelApi(
    options.token,
    withTeam(`/v9/projects/${encodeURIComponent(options.projectId)}`, "?"),
    options,
  );

  if (projectResponse.status !== 200 || !isRecord(projectResponse.data)) {
    return {
      sections: [blockedSection(`Projet Vercel inaccessible : ${apiFailure(projectResponse)}.`)],
      facts: { vercel_available: false },
    };
  }

  const project = projectResponse.data;
  const projectName = readString(project.name) ?? "inconnu";
  const checks: Check[] = [];

  checks.push({
    id: "vc:project",
    label: "Projet de production",
    status: projectName === "mp-library" ? "OK" : "CRITICAL",
    evidence: "verified",
    detail:
      projectName === "mp-library"
        ? `Projet « ${projectName} » (${readString(project.framework) ?? "framework inconnu"}).`
        : `Le projet interrogé s'appelle « ${projectName} » et non « mp-library » : configuration à corriger.`,
  });

  const deploymentsResponse = await vercelApi(
    options.token,
    withTeam(
      `/v6/deployments?projectId=${encodeURIComponent(options.projectId)}&target=production&limit=1`,
      "&",
    ),
    options,
  );

  const deployments = isRecord(deploymentsResponse.data) && Array.isArray(deploymentsResponse.data.deployments)
    ? deploymentsResponse.data.deployments.filter(isRecord)
    : null;
  const deployment = deployments && deployments.length > 0 ? deployments[0] : null;

  if (deploymentsResponse.status !== 200 || !deployment) {
    checks.push({
      id: "vc:deployment",
      label: "Déploiement de production",
      status: deploymentsResponse.status === 200 ? "WARNING" : "BLOCKED",
      evidence: deploymentsResponse.status === 200 ? "verified" : "unavailable",
      detail:
        deploymentsResponse.status === 200
          ? "Aucun déploiement de production trouvé."
          : `Déploiement non lisible : ${apiFailure(deploymentsResponse)}.`,
    });
  } else {
    const state = readString(deployment.readyState) ?? readString(deployment.state) ?? "inconnu";
    const meta = isRecord(deployment.meta) ? deployment.meta : {};
    const commitSha = readString(meta.githubCommitSha);
    const commitRef = readString(meta.githubCommitRef);
    const commitMessage = readString(meta.githubCommitMessage);
    const deploymentUrl = readString(deployment.url);
    const hours = ageHours(deployment.createdAt);

    const status: CheckStatus =
      state === "READY"
        ? "OK"
        : state === "ERROR" || state === "CANCELED"
          ? "CRITICAL"
          : "WARNING";

    checks.push({
      id: "vc:deployment",
      label: "Déploiement de production",
      status,
      evidence: "verified",
      detail:
        state === "READY"
          ? `Dernier déploiement READY sur ${commitRef ?? "branche inconnue"}@${commitSha ? commitSha.slice(0, 7) : "?"}${hours !== null ? ` (il y a ${hours} h)` : ""}${deploymentUrl ? ` — ${deploymentUrl}` : ""}.`
          : `Dernier déploiement en état ${state}${commitMessage ? ` : ${commitMessage.split("\n")[0].slice(0, 100)}` : ""}.`,
      metrics: {
        state,
        sha: commitSha ?? "",
        age_hours: hours ?? -1,
      },
    });
  }

  const domainsResponse = await vercelApi(
    options.token,
    withTeam(`/v9/projects/${encodeURIComponent(options.projectId)}/domains`, "?"),
    options,
  );

  const domainList = Array.isArray(domainsResponse.data)
    ? domainsResponse.data
    : isRecord(domainsResponse.data) && Array.isArray(domainsResponse.data.domains)
      ? domainsResponse.data.domains
      : null;
  const domains = domainList ? domainList.filter(isRecord) : null;
  const canonicalHost = (() => {
    try {
      return new URL(options.targetUrl).hostname;
    } catch {
      return "";
    }
  })();

  if (domainsResponse.status !== 200 || !domains) {
    checks.push({
      id: "vc:domains",
      label: "Domaines",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Domaines non lisibles : ${apiFailure(domainsResponse)}.`,
    });
  } else {
    const names = domains.map((domain) => readString(domain.name)).filter((name): name is string => name !== null);
    const canonical = domains.find((domain) => domain.name === canonicalHost);
    const unverified = domains.filter((domain) => domain.verified === false);
    checks.push({
      id: "vc:domains",
      label: "Domaines",
      status: !canonical || unverified.length > 0 ? "WARNING" : "OK",
      evidence: "verified",
      detail:
        !canonical
          ? `Le domaine surveillé ${canonicalHost} n'est pas déclaré sur le projet (${names.join(", ") || "aucun domaine"}).`
          : unverified.length > 0
            ? `Domaine(s) non vérifié(s) : ${unverified.map((domain) => String(domain.name)).join(", ")}.`
            : `${names.length} domaine(s) vérifié(s), dont ${canonicalHost}.`,
      metrics: { count: names.length },
    });
  }

  const firewallResponse = await vercelApi(
    options.token,
    withTeam(
      `/v1/security/firewall/config?projectId=${encodeURIComponent(options.projectId)}`,
      "&",
    ),
    options,
  );

  if (firewallResponse.status === 200) {
    const summary = summarizeFirewallConfig(firewallResponse.data);
    const status = botStatus(summary.botMode);
    checks.push({
      id: "vc:firewall",
      label: "Firewall et Bot Protection",
      status: status === "UNKNOWN" ? "UNKNOWN" : summary.enabled === false ? "WARNING" : status,
      evidence: status === "UNKNOWN" ? "unavailable" : "verified",
      informational: status === "UNKNOWN",
      detail:
        status === "UNKNOWN"
          ? "Configuration Firewall lue mais format non interprétable : vérification manuelle du dashboard requise."
          : `Firewall ${summary.enabled === false ? "désactivé" : "actif"}, Bot Protection « ${summary.botMode ?? "inconnu"} »${summary.customRules !== null ? `, ${summary.customRules} règle(s) custom` : ""}.`,
      metrics: {
        firewall_enabled: summary.enabled,
        custom_rules: summary.customRules ?? -1,
        bot_mode: summary.botMode ?? "",
      },
    });
  } else {
    checks.push({
      id: "vc:firewall",
      label: "Firewall et Bot Protection",
      status: "UNKNOWN",
      evidence: "unavailable",
      informational: true,
      detail: `Configuration Firewall non exposée par l'API (${apiFailure(firewallResponse)}). Vérification manuelle du dashboard requise.`,
    });
  }

  checks.push({
    id: "vc:logs",
    label: "Logs runtime",
    status: "UNKNOWN",
    evidence: "unavailable",
    informational: true,
    detail: "Les logs runtime et le trafic ne sont pas exposés par l'API publique utilisée (limite du plan Hobby).",
  });

  const section: Section = { id: "vercel", title: "Vercel / Firewall / Bot Protection", checks };

  const deploymentCheck = checks.find((check) => check.id === "vc:deployment");
  const firewallCheck = checks.find((check) => check.id === "vc:firewall");
  const facts: Metrics = {
    vercel_available: true,
    vercel_deployment_state:
      typeof deploymentCheck?.metrics?.state === "string" ? deploymentCheck.metrics.state : "inconnu",
    vercel_deployment_sha:
      typeof deploymentCheck?.metrics?.sha === "string" ? deploymentCheck.metrics.sha : "",
    vercel_bot_mode:
      typeof firewallCheck?.metrics?.bot_mode === "string" ? firewallCheck.metrics.bot_mode : "",
  };

  return { sections: [section], facts };
}
