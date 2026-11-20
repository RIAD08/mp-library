import { formatDuration, localParts, REPORT_TIMEZONE } from "./time.ts";
import { countStatuses, globalStatus, sectionStatus, statusLabel } from "./status.ts";
import type {
  CheckStatus,
  Metrics,
  Report,
  ReportMode,
  Section,
  SectionId,
} from "./types.ts";

const SECTION_ORDER: ReadonlyArray<{ id: SectionId; title: string }> = [
  { id: "site", title: "Disponibilité du site" },
  { id: "pdf", title: "Pages et fichiers PDF" },
  { id: "vercel", title: "Vercel / Firewall / Bot Protection" },
  { id: "github", title: "GitHub / Dependabot / CI" },
  { id: "uptimerobot", title: "UptimeRobot" },
  { id: "neon", title: "Neon Database" },
  { id: "feedback", title: "Feedback API" },
  { id: "perf", title: "Performance et SEO" },
];

export type AssembleInput = {
  startedAt: Date;
  mode: ReportMode;
  target: string;
  sections: Section[];
  facts: Metrics;
  durationMs: number;
};

function numberFact(facts: Metrics, key: string): number | null {
  const value = facts[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function textFact(facts: Metrics, key: string): string | null {
  const value = facts[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function completeSections(sections: readonly Section[]): Section[] {
  return SECTION_ORDER.map((definition) => {
    const existing = sections.find((section) => section.id === definition.id);
    if (existing) return existing;
    return {
      id: definition.id,
      title: definition.title,
      checks: [
        {
          id: `missing:${definition.id}`,
          label: "Collecteur indisponible",
          status: "BLOCKED",
          evidence: "unavailable",
          detail: "Ce collecteur n'a pas produit de résultat : section non vérifiée.",
        },
      ],
    };
  });
}

function buildSummary(facts: Metrics, sections: readonly Section[]): string[] {
  const summary: string[] = [];
  const pagesOk = numberFact(facts, "pages_ok");
  const pagesTotal = numberFact(facts, "pages_total");
  const challenged = facts.site_challenged === true;
  const median = numberFact(facts, "ttfb_median_ms");

  if (challenged) {
    summary.push("Site : vérification HTTP directe bloquée par Bot Protection (challenge 429).");
  } else if (pagesOk !== null && pagesTotal !== null) {
    summary.push(
      `Site : ${pagesOk}/${pagesTotal} page(s) conformes${median !== null ? `, médiane ${median} ms` : ""}.`,
    );
  } else {
    summary.push("Site : disponibilité non vérifiée.");
  }

  const deploymentState = textFact(facts, "vercel_deployment_state");
  if (deploymentState) {
    const sha = textFact(facts, "vercel_deployment_sha");
    summary.push(
      `Vercel : production ${deploymentState}${sha ? ` sur ${sha.slice(0, 7)}` : ""}${textFact(facts, "vercel_bot_mode") ? `, Bot Protection « ${textFact(facts, "vercel_bot_mode")} »` : ""}.`,
    );
  } else {
    summary.push("Vercel : état de production indisponible.");
  }

  const pulls = numberFact(facts, "github_open_prs");
  const issues = numberFact(facts, "github_open_issues");
  const alerts = numberFact(facts, "dependabot_open");
  if (pulls !== null && issues !== null) {
    summary.push(
      `GitHub : ${pulls} PR et ${issues} issue(s) ouverte(s)${alerts !== null ? `, ${alerts} alerte(s) Dependabot` : ", alertes Dependabot indisponibles"}.`,
    );
  } else {
    summary.push("GitHub : état non vérifié (jeton absent ou insuffisant).");
  }

  const monitorsUp = numberFact(facts, "ur_up");
  const monitorsTotal = numberFact(facts, "ur_total");
  const monitorsDown = numberFact(facts, "ur_down");
  if (monitorsUp !== null && monitorsTotal !== null) {
    summary.push(
      `UptimeRobot : ${monitorsUp}/${monitorsTotal} monitor(s) up${monitorsDown ? `, ${monitorsDown} en panne` : ""}.`,
    );
  } else {
    summary.push("UptimeRobot : état des monitors indisponible.");
  }

  if (facts.neon_sql_ok === true) {
    const ms = numberFact(facts, "neon_select_ms");
    summary.push(`Neon : SELECT 1 réussi${ms !== null ? ` en ${ms} ms` : ""}.`);
  } else {
    summary.push("Neon : test SQL lecture seule non exécuté ou en échec.");
  }

  const feedbackTotal = numberFact(facts, "feedback_total");
  const feedbackFailed = numberFact(facts, "feedback_failed");
  if (feedbackTotal !== null && feedbackTotal >= 0) {
    summary.push(
      `Feedback : ${feedbackTotal} message(s) en base, ${Math.max(0, feedbackFailed ?? 0)} échec(s) de notification.`,
    );
  } else {
    summary.push("Feedback : statut des notifications indisponible.");
  }

  // The summary is derived from verified facts only; the sections below make
  // the distinction between verified, inferred and unavailable explicit.
  void sections;
  return summary;
}

function buildIncidents(sections: readonly Section[]): string[] {
  const incidents: string[] = [];
  for (const section of sections) {
    for (const check of section.checks) {
      if (check.informational) continue;
      if (check.status !== "CRITICAL" && check.status !== "WARNING") continue;
      incidents.push(`[${statusLabel(check.status)}] ${section.title} — ${check.label} : ${check.detail}`);
    }
  }
  return incidents.slice(0, 15);
}

function blocked(sections: readonly Section[], id: SectionId): boolean {
  const section = sections.find((candidate) => candidate.id === id);
  return section ? sectionStatus(section) === "BLOCKED" : true;
}

function buildHumanActions(sections: readonly Section[], facts: Metrics): string[] {
  const actions: string[] = [];

  if (blocked(sections, "github")) {
    actions.push(
      "Fournir un jeton GitHub en lecture (GITHUB_TOKEN avec actions/contents/pull-requests/issues/security-events: read) pour vérifier la CI, Dependabot, les PR et les issues. La protection de branche exige en plus REPORT_ADMIN_TOKEN (jeton fine-grained « Administration: read »), impossible à accorder à GITHUB_TOKEN.",
    );
  }
  if (blocked(sections, "vercel")) {
    actions.push("Ajouter un jeton Vercel Viewer (VERCEL_TOKEN) pour vérifier le déploiement, les domaines et le Firewall.");
  }
  if (blocked(sections, "uptimerobot")) {
    actions.push("Ajouter une clé API UptimeRobot en lecture seule (UPTIMEROBOT_API_KEY).");
  }
  if (blocked(sections, "neon")) {
    actions.push(
      "Créer un rôle PostgreSQL dédié en lecture seule sur Neon et fournir son URL dans NEON_READONLY_DATABASE_URL (ne jamais utiliser le rôle propriétaire).",
    );
  }
  if (facts.site_challenged === true) {
    actions.push(
      "Bot Protection challenge les requêtes automatisées : décider d'une règle Firewall dédiée (allow-rule) ou s'appuyer sur UptimeRobot, sans désactiver ni affaiblir la protection. Les challenges restent rapportés BLOCKED, jamais contournés.",
    );
  }

  const dependabotDevHigh = numberFact(facts, "dependabot_development_high");
  const dependabotProdHigh = numberFact(facts, "dependabot_production_high");
  if ((dependabotProdHigh ?? 0) > 0) {
    actions.push("Corriger en priorité les vulnérabilités Dependabot touchant les dépendances de production.");
  } else if ((dependabotDevHigh ?? 0) > 0) {
    actions.push(
      "Planifier la mise à jour des dépendances de développement vulnérables, sans rétrograder Next.js ni appliquer `npm audit fix --force`.",
    );
  }

  const healthHttp = numberFact(facts, "health_http");
  if (healthHttp === 404) {
    actions.push("Déployer /api/health après validation (code prêt, déploiement soumis à approbation).");
  }

  const tlsDays = numberFact(facts, "tls_days_left");
  if (tlsDays !== null && tlsDays >= 0 && tlsDays < 30) {
    actions.push(`Renouveler ou vérifier le certificat TLS (${tlsDays} jour(s) restants).`);
  }

  const ciPresent = facts.ci_present;
  if (ciPresent === false) {
    actions.push("Activer le workflow CI (lint, TypeScript, tests, build) après fusion de la branche de monitoring.");
  }

  const uptimeDown = numberFact(facts, "ur_down");
  if ((uptimeDown ?? 0) > 0) {
    actions.push("Examiner les monitors UptimeRobot en panne et vérifier qu'il ne s'agit pas d'un faux positif Bot Protection.");
  }

  const unique = [...new Set(actions)];
  if (unique.length === 0) {
    unique.push("Aucune action corrective immédiate : poursuivre la surveillance quotidienne.");
  }
  return unique.slice(0, 8);
}

function buildPriorities(actions: readonly string[]): string[] {
  if (actions.length === 0) {
    return [
      "Maintenir la surveillance quotidienne et vérifier la cohérence des rapports.",
      "Tester une restauration PITR et conserver un export de sauvegarde hors ligne.",
      "Ajouter un monitor UptimeRobot sur /api/health.",
    ];
  }
  const priorities = [...actions].slice(0, 3);
  while (priorities.length < 3) {
    priorities.push(
      priorities.length === 1
        ? "Vérifier la fenêtre PITR de 6 h et exporter une sauvegarde."
        : "Ajouter un monitor UptimeRobot sur /api/health.",
    );
  }
  return priorities;
}

function buildAutomaticActions(facts: Metrics): string[] {
  const actions: string[] = [];
  const pages = numberFact(facts, "pages_total");
  const pdfs = numberFact(facts, "pdf_checked");
  actions.push(
    `Contrôles HTTP en lecture seule${pages !== null ? ` sur ${pages} page(s)` : ""}${pdfs !== null && pdfs > 0 ? ` et ${pdfs} PDF échantillonné(s)` : ""}.`,
  );
  if (facts.github_available === true) {
    actions.push("Lecture de l'API GitHub : dépôt, commits, PR, issues, Dependabot, protection de branche et CI.");
  }
  if (facts.vercel_available === true) {
    actions.push("Lecture de l'API Vercel : projet, dernier déploiement de production, domaines et Firewall.");
  }
  if (facts.uptimerobot_available === true) {
    actions.push("Lecture de l'API UptimeRobot : monitors, temps de réponse et incidents récents.");
  }
  if (facts.neon_sql_configured === true) {
    actions.push("Exécution de requêtes SELECT en lecture seule sur Neon (aucune écriture, aucune migration).");
  }
  actions.push("Aucun POST /api/feedback, aucun email de test, aucun déploiement, aucune modification de production.");
  actions.push("Rapport rendu en français puis signé HMAC-SHA256 avant envoi via Google Apps Script.");
  return actions;
}

function buildLimitations(sections: readonly Section[], facts: Metrics): string[] {
  const limitations = new Set<string>();

  for (const section of sections) {
    for (const check of section.checks) {
      if (!check.informational) continue;
      if (check.status === "OK") continue;
      limitations.add(`${section.title} — ${check.label} : ${check.detail}`);
    }
  }

  if (facts.site_challenged === true) {
    limitations.add(
      "Les contrôles directs du site ont été bloqués par Bot Protection : statut HTTP, en-têtes, TLS et PDF peuvent être partiellement indisponibles.",
    );
  }
  limitations.add(
    "Aucun POST /api/feedback n'est effectué : validation, rate-limit et anti-spam ne sont pas testés en production par ce rapport.",
  );
  limitations.add(
    "Les logs runtime et le trafic Vercel ne sont pas exposés par l'API publique utilisée.",
  );
  limitations.add(
    "Les valeurs proviennent d'API externes au moment de l'exécution ; une panne survenue entre deux rapports peut ne pas être visible.",
  );

  return [...limitations].slice(0, 12);
}

export function assembleReport(input: AssembleInput): Report {
  const sections = completeSections(input.sections);
  const status = globalStatus(sections);
  const local = localParts(input.startedAt, REPORT_TIMEZONE);
  const humanActions = buildHumanActions(sections, input.facts);

  return {
    generatedAt: input.startedAt.toISOString(),
    localDate: local.date,
    localTime: local.time,
    timezone: REPORT_TIMEZONE,
    durationMs: input.durationMs,
    status,
    mode: input.mode,
    target: input.target,
    summary: buildSummary(input.facts, sections),
    sections,
    incidents: buildIncidents(sections),
    automaticActions: buildAutomaticActions(input.facts),
    humanActions,
    priorities: buildPriorities(humanActions),
    limitations: buildLimitations(sections, input.facts),
  };
}

export function reportCounts(report: Report): Record<CheckStatus, number> {
  return countStatuses(report.sections.flatMap((section) => section.checks));
}

export function durationLabel(report: Report): string {
  return formatDuration(report.durationMs);
}
