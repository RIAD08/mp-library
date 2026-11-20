import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { assembleReport, reportCounts } from "../../scripts/report/assemble.ts";
import { globalStatus } from "../../scripts/report/status.ts";
import type { Check, CheckStatus, Section, SectionId } from "../../scripts/report/types.ts";

let counter = 0;

function check(status: CheckStatus, overrides: Partial<Check> = {}): Check {
  counter += 1;
  return {
    id: `check-${counter}`,
    label: "Contrôle",
    status,
    evidence: "verified",
    detail: "détail vérifié",
    ...overrides,
  };
}

function section(id: SectionId, ...checks: Check[]): Section {
  return { id, title: `Titre ${id}`, checks };
}

const ALL_SECTIONS: SectionId[] = [
  "site",
  "pdf",
  "vercel",
  "github",
  "uptimerobot",
  "neon",
  "feedback",
  "perf",
];

function report(sections?: Section[], facts: Record<string, string | number | boolean | null> = {}) {
  return assembleReport({
    startedAt: new Date("2026-11-19T06:00:00.000Z"),
    mode: "daily",
    target: "https://mp-library-riad08.vercel.app",
    sections: sections ?? ALL_SECTIONS.map((id) => section(id, check("OK"))),
    facts,
    durationMs: 3_400,
  });
}

describe("assemblage : structure du rapport", () => {
  test("produit les 13 parties attendues et le statut global", () => {
    const value = report();
    assert.equal(value.status, "OK");
    assert.equal(value.localDate, "2026-11-19");
    assert.equal(value.timezone, "Africa/Casablanca");
    assert.equal(value.sections.length, 8);
    assert.equal(value.summary.length, 6);
    assert.equal(value.priorities.length, 3);
    assert.equal(value.incidents.length, 0);
    assert.deepEqual(reportCounts(value), { OK: 8, WARNING: 0, CRITICAL: 0, UNKNOWN: 0, BLOCKED: 0 });
  });

  test("complète les sections manquantes en BLOCKED", () => {
    const value = report([section("site", check("OK"))]);
    assert.equal(value.sections.length, 8);
    assert.equal(value.status, "BLOCKED");
    const github = value.sections.find((candidate) => candidate.id === "github");
    assert.equal(github?.checks[0].status, "BLOCKED");
    assert.match(github?.checks[0].detail ?? "", /pas produit de résultat/);
  });

  test("le statut global reste calculé à partir des sections requises", () => {
    const sections = ALL_SECTIONS.map((id) =>
      section(id, check(id === "github" ? "WARNING" : "OK")),
    );
    assert.equal(report(sections).status, "WARNING");
    assert.equal(globalStatus(sections), "WARNING");
  });

  test("les incidents listent les avertissements et critiques non informatifs", () => {
    const sections = ALL_SECTIONS.map((id) =>
      section(
        id,
        check(id === "neon" ? "CRITICAL" : "OK"),
        ...(id === "site"
          ? [
              check("WARNING", { label: "Lent", detail: "Page lente" }),
              check("CRITICAL", { label: "Bruit", detail: "Ignoré", informational: true }),
            ]
          : []),
      ),
    );
    const value = report(sections);
    assert.equal(value.status, "CRITICAL");
    assert.equal(value.incidents.length, 2);
    assert.ok(value.incidents.some((incident) => incident.includes("Page lente")));
    assert.ok(!value.incidents.some((incident) => incident.includes("Ignoré")));
  });
});

describe("assemblage : actions et limites", () => {
  test("une source bloquée génère une action humaine", () => {
    const sections = ALL_SECTIONS.map((id) =>
      section(id, check(id === "github" ? "BLOCKED" : "OK")),
    );
    const value = report(sections);
    assert.ok(value.humanActions.some((action) => /jeton GitHub/i.test(action)));
    assert.ok(value.priorities.length === 3);
  });

  test("un challenge Bot Protection est expliqué, pas masqué", () => {
    const value = report(undefined, { site_challenged: true });
    assert.ok(value.humanActions.some((action) => /Bot Protection/i.test(action)));
    assert.ok(value.limitations.some((limitation) => /challenge|Bot Protection/i.test(limitation)));
  });

  test("les contrôles informatifs en échec deviennent des limites", () => {
    const sections = ALL_SECTIONS.map((id) =>
      section(
        id,
        check("OK"),
        ...(id === "vercel"
          ? [
              check("UNKNOWN", {
                label: "Logs runtime",
                detail: "Non exposés par l'API",
                informational: true,
                evidence: "unavailable",
              }),
            ]
          : []),
      ),
    );
    const value = report(sections);
    assert.equal(value.status, "OK");
    assert.ok(value.limitations.some((limitation) => /Logs runtime/.test(limitation)));
  });

  test("sans action corrective, une consigne par défaut est fournie", () => {
    const value = report();
    assert.ok(value.humanActions[0].includes("Aucune action corrective"));
  });

  test("les priorités restent au nombre de trois", () => {
    const value = report(undefined, {
      dependabot_production_high: 2,
      dependabot_development_high: 3,
      site_challenged: true,
      health_http: 404,
      ci_present: false,
    });
    assert.equal(value.priorities.length, 3);
    assert.equal(new Set(value.priorities).size, 3);
  });

  test("les faits simulés alimentent le résumé exécutif", () => {
    const value = report(undefined, {
      pages_ok: 4,
      pages_total: 4,
      ttfb_median_ms: 120,
      vercel_deployment_state: "READY",
      vercel_deployment_sha: "610b50a1234567",
      vercel_bot_mode: "challenge",
      github_open_prs: 1,
      github_open_issues: 2,
      dependabot_open: 0,
      ur_up: 2,
      ur_total: 2,
      ur_down: 0,
      neon_sql_ok: true,
      neon_select_ms: 35,
      feedback_total: 12,
      feedback_failed: 0,
    });

    assert.ok(value.summary[0].includes("4/4"));
    assert.ok(value.summary[1].includes("READY"));
    assert.ok(value.summary[2].includes("1 PR"));
    assert.ok(value.summary[4].includes("SELECT 1"));
    assert.ok(value.summary[5].includes("12 message"));
  });

  test("des alertes Dependabot indisponibles ne sont jamais comptées comme zéro", () => {
    const value = report(undefined, {
      github_open_prs: 1,
      github_open_issues: 0,
      dependabot_open: null,
    });

    const githubSummary = value.summary.find((line) => line.startsWith("GitHub :"));
    assert.ok(githubSummary);
    assert.match(githubSummary, /alertes Dependabot indisponibles/);
    assert.doesNotMatch(githubSummary, /0 alerte\(s\) Dependabot/);
  });
});

describe("assemblage : mode test", () => {
  test("le mode test est conservé dans le rapport", () => {
    const value = assembleReport({
      startedAt: new Date("2026-11-19T06:00:00.000Z"),
      mode: "test",
      target: "https://mp-library-riad08.vercel.app",
      sections: ALL_SECTIONS.map((id) => section(id, check("OK"))),
      facts: {},
      durationMs: 10,
    });
    assert.equal(value.mode, "test");
  });
});
