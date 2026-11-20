/**
 * Shared types for the daily monitoring report.
 *
 * This module is intentionally dependency-free so it can be imported by the
 * collectors, the renderer and the tests without side effects.
 */

export type CheckStatus = "OK" | "WARNING" | "CRITICAL" | "UNKNOWN" | "BLOCKED";

/**
 * How the information behind a check was obtained.
 * - verified: read directly from a source during this run
 * - inference: deduced from other verified data
 * - unavailable: not measured (never displayed as healthy)
 */
export type EvidenceKind = "verified" | "inference" | "unavailable";

export type MetricValue = string | number | boolean | null;

export type Metrics = Record<string, MetricValue>;

export type Check = {
  /** Stable identifier, used by tests and by the renderer. */
  id: string;
  /** Short human label (French). */
  label: string;
  status: CheckStatus;
  evidence: EvidenceKind;
  /** Free-form French explanation. Escaped when rendered. */
  detail: string;
  metrics?: Metrics;
  /**
   * Informational checks never change the status of their section.
   * They are used for limitations (for example: runtime logs are not
   * exposed by the public API) so that a permanently unavailable extra
   * source does not mask real incidents.
   */
  informational?: boolean;
};

export type SectionId =
  | "site"
  | "pdf"
  | "vercel"
  | "github"
  | "uptimerobot"
  | "neon"
  | "feedback"
  | "perf";

export type Section = {
  id: SectionId;
  title: string;
  checks: Check[];
};

export type CollectorOutput = {
  sections: Section[];
  facts: Metrics;
};

export type ReportMode = "daily" | "test";

export type Report = {
  generatedAt: string;
  localDate: string;
  localTime: string;
  timezone: string;
  durationMs: number;
  status: CheckStatus;
  mode: ReportMode;
  target: string;
  summary: string[];
  sections: Section[];
  incidents: string[];
  automaticActions: string[];
  humanActions: string[];
  priorities: string[];
  limitations: string[];
};
