import type { ReportMode } from "./types.ts";

export const REPORT_TIMEZONE = "Africa/Casablanca";
/** Local hour at which the daily report must be sent. */
export const REPORT_LOCAL_HOUR = 7;

export type LocalParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** YYYY-MM-DD in the report timezone. */
  date: string;
  /** HH:mm in the report timezone. */
  time: string;
};

/**
 * The scheduled send window opens at 07:00 local and stays open all day.
 *
 * Morocco is UTC+0 permanently since 2026-09-20, so 07:00 local is 07:00 UTC.
 * GitHub's scheduler is best-effort: in production this workflow fired at
 * ~14:26Z instead of the requested 06:00/07:00Z, so a fixed-hour guard skipped
 * every run and the report would never be sent.
 *
 * The first scheduled run at or after 07:00 sends. The Apps Script receiver
 * keeps a permanent `daily:<date>` key, so later runs the same local day are
 * acknowledged as duplicates instead of sending a second email.
 */
export function isScheduledSendWindow(hour: number): boolean {
  return hour >= REPORT_LOCAL_HOUR;
}

/** Read the year/month/day/hour/minute of an instant in the report timezone. */
export function localParts(instant: Date = new Date(), timeZone: string = REPORT_TIMEZONE): LocalParts {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes): number => {
    const value = parts.find((part) => part.type === type)?.value ?? "0";
    return Number.parseInt(value, 10);
  };

  const year = read("year");
  const month = read("month");
  const day = read("day");
  const hour = read("hour");
  const minute = read("minute");
  const pad = (value: number) => String(value).padStart(2, "0");

  return {
    year,
    month,
    day,
    hour,
    minute,
    date: `${year}-${pad(month)}-${pad(day)}`,
    time: `${pad(hour)}:${pad(minute)}`,
  };
}

/** The scheduled workflow only sends when the local hour matches 07:00. */
export function isScheduledSendHour(hour: number): boolean {
  return hour === REPORT_LOCAL_HOUR;
}

/**
 * Idempotency key sent to the Apps Script receiver.
 *
 * Keys are namespaced by mode so a manual test can never consume (or block)
 * the daily slot: `daily:<YYYY-MM-DD>` and `test:<YYYY-MM-DD>:<run>`.
 */
export const DAILY_DEDUPE_PREFIX = "daily:";
export const TEST_DEDUPE_PREFIX = "test:";

function runSuffix(runId: string): string {
  return runId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 12) || "manual";
}

export function dedupeKeyFor(date: string, mode: ReportMode, runId: string): string {
  if (mode === "daily") return `${DAILY_DEDUPE_PREFIX}${date}`;
  return `${TEST_DEDUPE_PREFIX}${date}:${runSuffix(runId)}`;
}

/** Dedupe key for a failure alert: never collides with a report or a test run. */
export function alertDedupeKey(date: string, runId: string): string {
  return `${TEST_DEDUPE_PREFIX}${date}:alert-${runSuffix(runId)}`;
}

export function formatDuration(durationMs: number): string {
  if (durationMs < 1000) return `${durationMs} ms`;
  const seconds = durationMs / 1000;
  if (seconds < 60) return `${seconds.toFixed(1).replace(".", ",")} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes} min ${rest} s`;
}
