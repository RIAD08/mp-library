import type { Check, CheckStatus, Section, SectionId } from "./types.ts";

/**
 * Severity order used for aggregation.
 *
 * A blocked source ranks *below* a confirmed warning: a warning is a known
 * problem, whereas a blocked source is an unknown risk. The report body still
 * shows BLOCKED explicitly and the global status never becomes OK while a
 * required source is blocked.
 */
const RANK: Record<CheckStatus, number> = {
  OK: 0,
  UNKNOWN: 1,
  BLOCKED: 2,
  WARNING: 3,
  CRITICAL: 4,
};

/** Sections that must be available for a global "OK" status. */
export const REQUIRED_SECTIONS: SectionId[] = [
  "site",
  "vercel",
  "github",
  "uptimerobot",
  "neon",
  "feedback",
];

export function worstStatus(statuses: readonly CheckStatus[]): CheckStatus {
  let worst: CheckStatus = "OK";
  for (const status of statuses) {
    if (RANK[status] > RANK[worst]) worst = status;
  }
  return worst;
}

/** Status of a section, ignoring informational checks. */
export function sectionStatus(section: Section): CheckStatus {
  const statuses = section.checks
    .filter((check) => !check.informational)
    .map((check) => check.status);
  if (statuses.length === 0) return "UNKNOWN";
  return worstStatus(statuses);
}

/**
 * Global status.
 *
 * - CRITICAL if any required section is critical
 * - WARNING if any required section has a confirmed warning
 * - BLOCKED if a required section (or the whole section) is unavailable
 * - UNKNOWN if a required section only produced unknown results
 * - OK only when every required section is OK
 */
export function requiredSectionStatuses(
  sections: readonly Section[],
): Record<(typeof REQUIRED_SECTIONS)[number], CheckStatus> {
  return REQUIRED_SECTIONS.reduce(
    (accumulator, id) => {
      const section = sections.find((candidate) => candidate.id === id);
      accumulator[id] = section ? sectionStatus(section) : "BLOCKED";
      return accumulator;
    },
    {} as Record<(typeof REQUIRED_SECTIONS)[number], CheckStatus>,
  );
}

export function globalStatus(sections: readonly Section[]): CheckStatus {
  const statuses = requiredSectionStatuses(sections);
  const requiredStatuses = REQUIRED_SECTIONS.map((id) => statuses[id]);

  for (const candidate of ["CRITICAL", "WARNING", "BLOCKED", "UNKNOWN"] as const) {
    if (requiredStatuses.includes(candidate)) return candidate;
  }
  return "OK";
}

export function countStatuses(checks: readonly Check[]): Record<CheckStatus, number> {
  const counts: Record<CheckStatus, number> = {
    OK: 0,
    WARNING: 0,
    CRITICAL: 0,
    UNKNOWN: 0,
    BLOCKED: 0,
  };
  for (const check of checks) counts[check.status] += 1;
  return counts;
}

export function statusLabel(status: CheckStatus): string {
  switch (status) {
    case "OK":
      return "OK";
    case "WARNING":
      return "ATTENTION";
    case "CRITICAL":
      return "CRITIQUE";
    case "UNKNOWN":
      return "INCONNU";
    case "BLOCKED":
      return "BLOQUÉ";
  }
}

export function evidenceLabel(evidence: Check["evidence"]): string {
  switch (evidence) {
    case "verified":
      return "vérifié";
    case "inference":
      return "inférence";
    case "unavailable":
      return "indisponible";
  }
}
