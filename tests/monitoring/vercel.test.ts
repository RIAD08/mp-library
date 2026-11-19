import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { collectVercel, summarizeFirewallConfig } from "../../scripts/report/collectors/vercel.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";
import { jsonResponse, type Route, routedFetch } from "./fetch-mock.ts";

const TARGET = "https://mp-library-riad08.vercel.app";

function routes(overrides: Partial<Record<string, () => Response>> = {}): Route[] {
  const base: Route[] = [
    {
      match: "/domains",
      response: () =>
        jsonResponse([{ name: "mp-library-riad08.vercel.app", verified: true }]),
    },
    { match: "/v9/projects/prj_test", response: () => jsonResponse({ name: "mp-library", framework: "nextjs" }) },
    {
      match: "/v6/deployments",
      response: () =>
        jsonResponse({
          deployments: [
            {
              readyState: "READY",
              createdAt: "2026-11-18T10:30:00.000Z",
              url: "mp-library-18tf5w0wp-riad08.vercel.app",
              meta: {
                githubCommitSha: "610b50a1111111111111111111111111111111111",
                githubCommitRef: "main",
                githubCommitMessage: "feat: monitoring",
              },
            },
          ],
        }),
    },
    {
      match: "/v1/security/firewall/config",
      response: () =>
        jsonResponse({
          firewallEnabled: true,
          rules: [],
          botProtection: { mode: "challenge" },
        }),
    },
  ];

  return base.map((route) => {
    const key = Object.keys(overrides).find((match) => route.match.includes(match));
    return key ? { ...route, response: overrides[key] as () => Response } : route;
  });
}

function vercelSection(output: { sections: Section[] }): Section {
  const found = output.sections.find((candidate) => candidate.id === "vercel");
  assert.ok(found);
  return found;
}

describe("Vercel : lecture de la configuration Firewall", () => {
  test("lit Firewall actif et Bot Protection en challenge", () => {
    const summary = summarizeFirewallConfig({
      firewallEnabled: true,
      rules: [{}, {}],
      botProtection: { mode: "challenge" },
    });
    assert.equal(summary.enabled, true);
    assert.equal(summary.botMode, "challenge");
    assert.equal(summary.customRules, 2);
  });

  test("tolère les variantes de charge utile", () => {
    assert.equal(summarizeFirewallConfig({ enabled: true, botProtection: "log" }).botMode, "log");
    assert.equal(summarizeFirewallConfig({ botProtection: { enabled: true } }).botMode, "enabled");
    assert.equal(summarizeFirewallConfig(null).botMode, null);
  });
});

describe("Vercel : collecteur", () => {
  test("sans jeton, la section est BLOCKED", async () => {
    const output = await collectVercel({
      token: null,
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
    });

    assert.equal(sectionStatus(vercelSection(output)), "BLOCKED");
    assert.equal(output.facts.vercel_available, false);
  });

  test("un déploiement READY et un Firewall actif sont OK", async () => {
    const output = await collectVercel({
      token: "jeton-de-test",
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
      fetchImpl: routedFetch(routes()),
    });

    const section = vercelSection(output);
    assert.equal(section.checks.find((check) => check.id === "vc:project")?.status, "OK");
    assert.equal(section.checks.find((check) => check.id === "vc:deployment")?.status, "OK");
    assert.equal(section.checks.find((check) => check.id === "vc:domains")?.status, "OK");
    assert.equal(section.checks.find((check) => check.id === "vc:firewall")?.status, "OK");
    assert.equal(output.facts.vercel_deployment_state, "READY");
    assert.equal(output.facts.vercel_bot_mode, "challenge");
    assert.equal(sectionStatus(section), "OK");
  });

  test("un déploiement en ERROR est CRITICAL", async () => {
    const output = await collectVercel({
      token: "jeton-de-test",
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
      fetchImpl: routedFetch(
        routes({
          "/v6/deployments": () =>
            jsonResponse({
              deployments: [
                {
                  readyState: "ERROR",
                  createdAt: "2026-11-18T10:30:00.000Z",
                  meta: { githubCommitRef: "main", githubCommitMessage: "fix: build" },
                },
              ],
            }),
        }),
      ),
    });

    assert.equal(vercelSection(output).checks.find((check) => check.id === "vc:deployment")?.status, "CRITICAL");
    assert.equal(sectionStatus(vercelSection(output)), "CRITICAL");
  });

  test("un projet qui n'est pas mp-library est CRITICAL", async () => {
    const output = await collectVercel({
      token: "jeton-de-test",
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
      fetchImpl: routedFetch(
        routes({ "/v9/projects/prj_test": () => jsonResponse({ name: "mp-library-b1hq" }) }),
      ),
    });

    assert.equal(vercelSection(output).checks.find((check) => check.id === "vc:project")?.status, "CRITICAL");
  });

  test("un Firewall illisible reste informatif et ne bloque pas la section", async () => {
    const output = await collectVercel({
      token: "jeton-de-test",
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
      fetchImpl: routedFetch(
        routes({ "/v1/security/firewall/config": () => jsonResponse({ error: "forbidden" }, 403) }),
      ),
    });

    const firewall = vercelSection(output).checks.find((check) => check.id === "vc:firewall");
    assert.equal(firewall?.status, "UNKNOWN");
    assert.equal(firewall?.informational, true);
    assert.equal(sectionStatus(vercelSection(output)), "OK");
  });

  test("un domaine surveillé absent est WARNING", async () => {
    const output = await collectVercel({
      token: "jeton-de-test",
      projectId: "prj_test",
      teamSlug: "riad08",
      teamId: "team_test",
      targetUrl: TARGET,
      fetchImpl: routedFetch(
        routes({ "/domains": () => jsonResponse([{ name: "autre-domaine.vercel.app", verified: true }]) }),
      ),
    });

    assert.equal(vercelSection(output).checks.find((check) => check.id === "vc:domains")?.status, "WARNING");
  });
});
