import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  ciVerdict,
  collectGithub,
  dependabotVerdict,
  parseDependabotAlerts,
  parseDependencyScopes,
  scopeFor,
} from "../../scripts/report/collectors/github.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";
import { jsonResponse, type Route, routedFetch } from "./fetch-mock.ts";

const SCOPES = {
  production: new Set(["next", "react"]),
  development: new Set(["eslint", "typescript"]),
};

const ALERT = {
  number: 7,
  security_advisory: { severity: "high", summary: "Prototype pollution" },
  dependency: { package: { name: "next" }, manifest_path: "package-lock.json" },
};

function repositoryRoutes(overrides: Partial<Record<string, () => Response>> = {}): Route[] {
  const routes: Route[] = [
    { match: "/repos/RIAD08/mp-library/commits", response: () => jsonResponse([
      {
        sha: "610b50a1111111111111111111111111111111111",
        commit: { message: "feat: monitoring", committer: { date: "2026-11-18T10:00:00Z" } },
      },
    ]) },
    { match: "/repos/RIAD08/mp-library/pulls", response: () => jsonResponse([]) },
    { match: "/repos/RIAD08/mp-library/issues", response: () => jsonResponse([]) },
    { match: "/repos/RIAD08/mp-library/dependabot/alerts", response: () => jsonResponse([ALERT]) },
    { match: "/repos/RIAD08/mp-library/secret-scanning/alerts", response: () => jsonResponse([]) },
    { match: "/repos/RIAD08/mp-library/branches/main/protection", response: () => jsonResponse({
      required_pull_request_reviews: { required_approving_review_count: 1 },
      required_status_checks: { contexts: ["verify"] },
      enforce_admins: { enabled: true },
    }) },
    { match: "/repos/RIAD08/mp-library/rulesets", response: () => jsonResponse([]) },
    { match: "/repos/RIAD08/mp-library/actions/workflows/ci.yml/runs", response: () => jsonResponse({
      total_count: 1,
      workflow_runs: [{ name: "CI", status: "completed", conclusion: "success", created_at: "2026-11-18T11:00:00Z" }],
    }) },
    { match: "/repos/RIAD08/mp-library", response: () => jsonResponse({
      default_branch: "main",
      visibility: "public",
      private: false,
    }) },
  ];

  return routes.map((route) => {
    const key = Object.keys(overrides).find((match) => route.match.includes(match));
    return key ? { ...route, response: overrides[key] as () => Response } : route;
  });
}

function siteSection(output: { sections: Section[] }): Section {
  const found = output.sections.find((candidate) => candidate.id === "github");
  assert.ok(found);
  return found;
}

describe("GitHub : portée des dépendances", () => {
  test("distingue production et développement depuis le lockfile", () => {
    const scopes = parseDependencyScopes({
      packages: {
        "": { name: "mp-library" },
        "node_modules/next": { version: "16" },
        "node_modules/eslint": { version: "9", dev: true },
        "node_modules/@types/node": { version: "20", dev: true },
      },
    });

    assert.equal(scopeFor("next", scopes), "production");
    assert.equal(scopeFor("eslint", scopes), "development");
    assert.equal(scopeFor("@types/node", scopes), "development");
    assert.equal(scopeFor("inconnu", scopes), "unknown");
  });

  test("un lockfile absurde ne casse pas l'analyse", () => {
    const scopes = parseDependencyScopes(null);
    assert.equal(scopes.production.size, 0);
    assert.equal(scopeFor("next", scopes), "unknown");
  });
});

describe("GitHub : verdict Dependabot", () => {
  test("une vulnérabilité élevée en production est CRITICAL", () => {
    const alerts = parseDependabotAlerts([ALERT], SCOPES);
    assert.equal(alerts[0].scope, "production");
    const verdict = dependabotVerdict(alerts);
    assert.equal(verdict.status, "CRITICAL");
    assert.equal(verdict.productionHigh, 1);
  });

  test("une vulnérabilité élevée en développement est WARNING", () => {
    const alerts = parseDependabotAlerts(
      [
        {
          number: 8,
          security_advisory: { severity: "high", summary: "ReDoS" },
          dependency: { package: { name: "eslint" } },
        },
      ],
      SCOPES,
    );
    const verdict = dependabotVerdict(alerts);
    assert.equal(verdict.status, "WARNING");
    assert.equal(verdict.developmentHigh, 1);
    assert.equal(verdict.productionHigh, 0);
  });

  test("aucune alerte donne OK", () => {
    const verdict = dependabotVerdict([]);
    assert.equal(verdict.status, "OK");
    assert.equal(verdict.total, 0);
  });
});

describe("GitHub : verdict CI", () => {
  test("seul un run terminé avec succès est OK", () => {
    assert.equal(ciVerdict("completed", "success"), "OK");
  });

  test("les échecs et démarrages ratés sont CRITICAL", () => {
    for (const conclusion of ["failure", "timed_out", "startup_failure"]) {
      assert.equal(ciVerdict("completed", conclusion), "CRITICAL", conclusion);
    }
  });

  test("les conclusions non concluantes sont WARNING", () => {
    for (const conclusion of ["neutral", "skipped", "cancelled", "action_required", "stale"]) {
      assert.equal(ciVerdict("completed", conclusion), "WARNING", conclusion);
    }
  });

  test("un run en cours ou inconnu reste UNKNOWN, jamais OK", () => {
    for (const status of ["queued", "in_progress", "waiting", "requested", "pending", null]) {
      assert.equal(ciVerdict(status, "success"), "UNKNOWN", String(status));
    }
    assert.equal(ciVerdict("completed", null), "UNKNOWN");
    assert.equal(ciVerdict("completed", "valeur-inattendue"), "UNKNOWN");
  });
});

describe("GitHub : collecteur", () => {
  test("sans jeton, la section est BLOCKED et ne prétend pas être saine", async () => {
    const output = await collectGithub({ repo: "RIAD08/mp-library", token: null });
    assert.equal(sectionStatus(siteSection(output)), "BLOCKED");
    assert.equal(output.facts.github_available, false);
  });

  test("lit le dépôt, les alertes, la protection et la CI", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(repositoryRoutes()),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const section = siteSection(output);
    const ids = section.checks.map((check) => check.id);
    assert.deepEqual(ids, [
      "gh:repo",
      "gh:commit",
      "gh:pulls",
      "gh:issues",
      "gh:dependabot",
      "gh:secret-scanning",
      "gh:branch-protection",
      "gh:ci",
    ]);
    assert.equal(output.facts.github_available, true);
    assert.equal(output.facts.github_open_prs, 0);
    assert.equal(output.facts.dependabot_open, 1);
    assert.equal(output.facts.ci_present, true);

    const dependabot = section.checks.find((check) => check.id === "gh:dependabot");
    // Lockfile absent dans ce test : la portée reste inconnue, donc WARNING.
    assert.equal(dependabot?.status, "WARNING");
    assert.match(dependabot?.detail ?? "", /portée inconnue/);
  });

  test("une CI en échec est CRITICAL", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/actions/workflows/ci.yml/runs": () => jsonResponse({
            total_count: 1,
            workflow_runs: [{ name: "CI", status: "completed", conclusion: "failure", created_at: "2026-11-18T11:00:00Z" }],
          }),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const ci = siteSection(output).checks.find((check) => check.id === "gh:ci");
    assert.equal(ci?.status, "CRITICAL");
    assert.equal(sectionStatus(siteSection(output)), "CRITICAL");
  });

  test("un autre workflow réussi ne masque pas la CI attendue", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch([
        ...repositoryRoutes({
          // Only the historical generic endpoint would succeed; the collector
          // must query ci.yml and report the missing workflow instead of OK.
          "/actions/workflows/ci.yml/runs": () => jsonResponse({ message: "Not Found" }, 404),
        }),
        {
          match: "/repos/RIAD08/mp-library/actions/runs",
          response: () => jsonResponse({
            total_count: 1,
            workflow_runs: [{ name: "Deploy", status: "completed", conclusion: "success" }],
          }),
        },
      ]),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const ci = siteSection(output).checks.find((check) => check.id === "gh:ci");
    assert.equal(ci?.status, "WARNING");
    assert.match(ci?.detail ?? "", /ci\.yml/);
  });

  test("une protection illisible n'affirme jamais son absence", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/branches/main/protection": () => jsonResponse({ message: "Forbidden" }, 403),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const protection = siteSection(output).checks.find((check) => check.id === "gh:branch-protection");
    assert.equal(protection?.status, "BLOCKED");
    assert.match(protection?.detail ?? "", /Administration/);
    assert.doesNotMatch(protection?.detail ?? "", /aucune protection/i);
  });

  test("404 + rulesets illisibles reste UNKNOWN, jamais « absence »", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/branches/main/protection": () => jsonResponse({ message: "Not Found" }, 404),
          "/rulesets": () => jsonResponse({ message: "Forbidden" }, 403),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const protection = siteSection(output).checks.find((check) => check.id === "gh:branch-protection");
    assert.equal(protection?.status, "UNKNOWN");
    assert.match(protection?.detail ?? "", /Absence de protection non affirmée/);
  });

  test("un ruleset actif protège la branche malgré l'absence de protection classique", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/branches/main/protection": () => jsonResponse({ message: "Not Found" }, 404),
          "/rulesets": () => jsonResponse([{ name: "main", enforcement: "active" }]),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const protection = siteSection(output).checks.find((check) => check.id === "gh:branch-protection");
    assert.equal(protection?.status, "OK");
    assert.match(protection?.detail ?? "", /ruleset/);
  });

  test("une source illisible devient BLOCKED, pas OK", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/dependabot/alerts": () => jsonResponse({ message: "Forbidden" }, 403),
          "/secret-scanning/alerts": () => jsonResponse({ message: "Not Found" }, 404),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const section = siteSection(output);
    assert.equal(section.checks.find((check) => check.id === "gh:dependabot")?.status, "BLOCKED");
    assert.equal(output.facts.dependabot_open, null);
    assert.equal(output.facts.dependabot_production_high, null);
    assert.equal(output.facts.dependabot_development_high, null);
    const secret = section.checks.find((check) => check.id === "gh:secret-scanning");
    assert.equal(secret?.status, "BLOCKED");
    assert.equal(secret?.informational, true);
  });

  test("une réponse Dependabot 200 non tableau reste BLOCKED, jamais 0 alerte", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch(
        repositoryRoutes({
          "/dependabot/alerts": () => jsonResponse({ message: "shape inattendue" }),
        }),
      ),
      lockfilePath: "chemin/inexistant/package-lock.json",
    });

    const dependabot = siteSection(output).checks.find((check) => check.id === "gh:dependabot");
    assert.equal(dependabot?.status, "BLOCKED");
    assert.match(dependabot?.detail ?? "", /ni comme 0/i);
    assert.equal(output.facts.dependabot_open, null);
  });

  test("un dépôt inaccessible ne fait pas échouer le run", async () => {
    const output = await collectGithub({
      repo: "RIAD08/mp-library",
      token: "jeton-de-test",
      fetchImpl: routedFetch([
        { match: "/repos/RIAD08/mp-library", response: () => jsonResponse({ message: "Not Found" }, 404) },
      ]),
    });

    assert.equal(sectionStatus(siteSection(output)), "BLOCKED");
    assert.equal(output.facts.github_available, false);
  });
});
