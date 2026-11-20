import { httpRequest, MONITOR_USER_AGENT, type FetchLike } from "../http.ts";
import type { Check, CheckStatus, CollectorOutput, Metrics, Section } from "../types.ts";

export type UptimeRobotOptions = {
  apiKey: string | null;
  /** True when the direct website checks were challenged by Bot Protection. */
  siteChallenged?: boolean;
  targetUrl?: string;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
};

type Monitor = {
  id: number | null;
  name: string;
  url: string;
  status: number;
  responseTimeMs: number | null;
  uptimeRatio: string | null;
  logs: MonitorLog[];
};

type MonitorLog = {
  type: number;
  datetime: number;
  duration: number;
};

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

function readMonitors(data: unknown): Monitor[] {
  if (!isRecord(data) || !Array.isArray(data.monitors)) return [];
  const monitors: Monitor[] = [];

  for (const entry of data.monitors) {
    if (!isRecord(entry)) continue;
    const logs: MonitorLog[] = Array.isArray(entry.logs)
      ? entry.logs.filter(isRecord).map((log) => ({
          type: asNumber(log.type) ?? 0,
          datetime: asNumber(log.datetime) ?? 0,
          duration: asNumber(log.duration) ?? 0,
        }))
      : [];

    monitors.push({
      id: asNumber(entry.id),
      name: typeof entry.friendly_name === "string" ? entry.friendly_name : "monitor sans nom",
      url: typeof entry.url === "string" ? entry.url : "",
      status: asNumber(entry.status) ?? 0,
      responseTimeMs: asNumber(entry.average_response_time),
      uptimeRatio: typeof entry.custom_uptime_ratio === "string" ? entry.custom_uptime_ratio : null,
      logs,
    });
  }

  return monitors;
}

export function monitorStatusLabel(status: number): string {
  switch (status) {
    case 0:
      return "pause";
    case 1:
      return "pas encore vérifié";
    case 2:
      return "up";
    case 8:
      return "semble down";
    case 9:
      return "down";
    default:
      return `statut ${status}`;
  }
}

function blockedSection(detail: string): Section {
  return {
    id: "uptimerobot",
    title: "UptimeRobot",
    checks: [
      {
        id: "ur:access",
        label: "Accès à l'API UptimeRobot",
        status: "BLOCKED",
        evidence: "unavailable",
        detail,
      },
    ],
  };
}

export async function collectUptimeRobot(options: UptimeRobotOptions): Promise<CollectorOutput> {
  if (!options.apiKey) {
    return {
      sections: [
        blockedSection(
          "Aucune clé API UptimeRobot fournie (UPTIMEROBOT_API_KEY absent). Statut des monitors et incidents non vérifiables.",
        ),
      ],
      facts: { uptimerobot_available: false },
    };
  }

  const body = new URLSearchParams({
    api_key: options.apiKey,
    format: "json",
    logs: "1",
    logs_limit: "30",
    log_types: "1|2",
    response_times: "1",
    response_times_limit: "1",
    custom_uptime_ratios: "1-7-30",
  }).toString();

  const response = await httpRequest("https://api.uptimerobot.com/v2/getMonitors", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": MONITOR_USER_AGENT,
    },
    body,
    timeoutMs: options.timeoutMs ?? 12_000,
    retries: 1,
    fetchImpl: options.fetchImpl,
  });

  let payload: unknown = null;
  if (response.body) {
    try {
      payload = JSON.parse(response.body);
    } catch {
      payload = null;
    }
  }

  if (response.status === 0 || !isRecord(payload) || payload.stat !== "ok") {
    const apiMessage =
      isRecord(payload) && isRecord(payload.error) && typeof payload.error.message === "string"
        ? payload.error.message.slice(0, 80)
        : `HTTP ${response.status}`;
    return {
      sections: [
        blockedSection(
          `API UptimeRobot indisponible : ${response.status === 0 ? (response.error ?? "réseau") : apiMessage}.`,
        ),
      ],
      facts: { uptimerobot_available: false },
    };
  }

  const monitors = readMonitors(payload);
  const checks: Check[] = [];
  const down = monitors.filter((monitor) => monitor.status === 8 || monitor.status === 9);
  const paused = monitors.filter((monitor) => monitor.status === 0);
  const up = monitors.filter((monitor) => monitor.status === 2);

  if (monitors.length === 0) {
    checks.push({
      id: "ur:monitors",
      label: "Monitors",
      status: "WARNING",
      evidence: "verified",
      detail: "Aucun monitor configuré sur ce compte.",
    });
  } else {
    const status: CheckStatus = down.length > 0 ? "CRITICAL" : paused.length > 0 || up.length === 0 ? "WARNING" : "OK";
    checks.push({
      id: "ur:monitors",
      label: "Monitors",
      status,
      evidence: "verified",
      detail:
        down.length > 0
          ? `${down.length} monitor(s) en panne : ${down.map((monitor) => `${monitor.name} (${monitorStatusLabel(monitor.status)})`).join(", ")}.`
          : paused.length > 0
            ? `${up.length}/${monitors.length} monitor(s) up, ${paused.length} en pause : ${paused.map((monitor) => monitor.name).join(", ")}.`
            : up.length === 0
              ? `Aucun monitor n'est up (${monitors.map((monitor) => `${monitor.name} : ${monitorStatusLabel(monitor.status)}`).join(", ")}).`
              : `${up.length}/${monitors.length} monitor(s) up : ${up.map((monitor) => `${monitor.name} [${monitor.uptimeRatio ? `${monitor.uptimeRatio}% / 30 j` : "uptime inconnu"}]`).join(", ")}.`,
      metrics: { total: monitors.length, up: up.length, down: down.length, paused: paused.length },
    });
  }

  const responseTimes = monitors
    .map((monitor) => monitor.responseTimeMs)
    .filter((value): value is number => value !== null && value > 0);
  const averageResponse =
    responseTimes.length > 0
      ? Math.round(responseTimes.reduce((sum, value) => sum + value, 0) / responseTimes.length)
      : null;

  checks.push({
    id: "ur:response",
    label: "Temps de réponse",
    status:
      averageResponse === null
        ? "UNKNOWN"
        : averageResponse > 10_000
          ? "CRITICAL"
          : averageResponse > 3_000
            ? "WARNING"
            : "OK",
    evidence: averageResponse === null ? "unavailable" : "verified",
    informational: averageResponse === null,
    detail:
      averageResponse === null
        ? "Temps de réponse non fourni par l'API."
        : `${averageResponse} ms de moyenne sur ${responseTimes.length} monitor(s).`,
    metrics: { average_ms: averageResponse ?? -1 },
  });

  const nowSeconds = Math.floor(Date.now() / 1000);
  const oneDayAgo = nowSeconds - 86_400;
  const sevenDaysAgo = nowSeconds - 7 * 86_400;
  const downLogs = monitors.flatMap((monitor) =>
    monitor.logs
      .filter((log) => log.type === 1)
      .map((log) => ({ monitor: monitor.name, ...log })),
  );
  const recent = downLogs.filter((log) => log.datetime >= oneDayAgo);
  const week = downLogs.filter((log) => log.datetime >= sevenDaysAgo);

  checks.push({
    id: "ur:incidents",
    label: "Incidents récents",
    status: recent.length > 0 ? "WARNING" : "OK",
    evidence: "verified",
    detail:
      recent.length > 0
        ? `${recent.length} interruption(s) dans les dernières 24 h (${recent.slice(0, 3).map((log) => log.monitor).join(", ")}).`
        : week.length > 0
          ? `${week.length} interruption(s) sur 7 jours, aucune dans les dernières 24 h.`
          : "Aucune interruption enregistrée sur les 7 derniers jours.",
    metrics: { last_24h: recent.length, last_7d: week.length },
    informational: week.length > 0 && recent.length === 0,
  });

  const targetHost = (() => {
    try {
      return options.targetUrl ? new URL(options.targetUrl).hostname : "";
    } catch {
      return "";
    }
  })();
  const coversTarget = targetHost
    ? monitors.some((monitor) => monitor.url.includes(targetHost))
    : false;
  const coversApi = monitors.some((monitor) => /\/api\//.test(monitor.url));

  checks.push({
    id: "ur:coverage",
    label: "Couverture de la surveillance",
    status: "UNKNOWN",
    evidence: "inference",
    informational: true,
    detail: coversTarget
      ? `${coversApi ? "Un monitor applicatif est présent." : "Aucun monitor sur /api/health : une panne de la base resterait invisible pour UptimeRobot."}`
      : `Aucun monitor ne cible ${targetHost || "le domaine de production"}.`,
  });

  if (options.siteChallenged) {
    checks.push({
      id: "ur:bot-protection",
      label: "Corrélation Bot Protection",
      status: down.length > 0 ? "WARNING" : "OK",
      evidence: "inference",
      informational: down.length === 0,
      detail:
        down.length > 0
          ? "Des monitors sont down alors que le site a été challengé : possible faux positif lié à Bot Protection."
          : "Les monitors UptimeRobot restent up malgré le challenge Bot Protection : la supervision externe n'est pas cassée.",
    });
  }

  const section: Section = { id: "uptimerobot", title: "UptimeRobot", checks };
  const facts: Metrics = {
    uptimerobot_available: true,
    ur_total: monitors.length,
    ur_up: up.length,
    ur_down: down.length,
    ur_paused: paused.length,
    ur_avg_ms: averageResponse ?? -1,
  };

  return { sections: [section], facts };
}
