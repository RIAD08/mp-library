import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { collectUptimeRobot, monitorStatusLabel } from "../../scripts/report/collectors/uptimerobot.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";
import { jsonResponse } from "./fetch-mock.ts";

const TARGET = "https://mp-library-riad08.vercel.app";

function receiver(monitors: unknown[]): Response {
  return jsonResponse({ stat: "ok", monitors });
}

const UP_MONITOR = {
  id: 1,
  friendly_name: "MP Library",
  url: `${TARGET}/`,
  status: 2,
  average_response_time: "250",
  custom_uptime_ratio: "99.98",
  logs: [],
};

function urSection(output: { sections: Section[] }): Section {
  const found = output.sections.find((candidate) => candidate.id === "uptimerobot");
  assert.ok(found);
  return found;
}

describe("UptimeRobot : libellés", () => {
  test("traduit les statuts de l'API", () => {
    assert.equal(monitorStatusLabel(0), "pause");
    assert.equal(monitorStatusLabel(2), "up");
    assert.equal(monitorStatusLabel(8), "semble down");
    assert.equal(monitorStatusLabel(9), "down");
    assert.match(monitorStatusLabel(42), /42/);
  });
});

describe("UptimeRobot : collecteur", () => {
  test("sans clé, la section est BLOCKED", async () => {
    const output = await collectUptimeRobot({ apiKey: null, targetUrl: TARGET });
    assert.equal(sectionStatus(urSection(output)), "BLOCKED");
    assert.equal(output.facts.uptimerobot_available, false);
  });

  test("un monitor up est OK", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () => receiver([UP_MONITOR]),
    });

    assert.equal(urSection(output).checks.find((check) => check.id === "ur:monitors")?.status, "OK");
    assert.equal(urSection(output).checks.find((check) => check.id === "ur:response")?.status, "OK");
    assert.equal(output.facts.ur_up, 1);
    assert.equal(output.facts.ur_down, 0);
    assert.equal(sectionStatus(urSection(output)), "OK");
  });

  test("un monitor down est CRITICAL", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () => receiver([{ ...UP_MONITOR, status: 9 }]),
    });

    assert.equal(urSection(output).checks.find((check) => check.id === "ur:monitors")?.status, "CRITICAL");
    assert.equal(output.facts.ur_down, 1);
  });

  test("un monitor en pause est WARNING", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () => receiver([{ ...UP_MONITOR, status: 0 }]),
    });

    assert.equal(urSection(output).checks.find((check) => check.id === "ur:monitors")?.status, "WARNING");
  });

  test("une interruption récente est WARNING", async () => {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () =>
        receiver([
          {
            ...UP_MONITOR,
            logs: [{ type: 1, datetime: nowSeconds - 3600, duration: 120 }],
          },
        ]),
    });

    const incidents = urSection(output).checks.find((check) => check.id === "ur:incidents");
    assert.equal(incidents?.status, "WARNING");
    assert.equal(output.facts.ur_down, 0);
  });

  test("un compte sans monitor est WARNING", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () => receiver([]),
    });

    assert.equal(urSection(output).checks.find((check) => check.id === "ur:monitors")?.status, "WARNING");
    assert.equal(output.facts.ur_total, 0);
  });

  test("une API en échec est BLOCKED, jamais OK", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      fetchImpl: async () => jsonResponse({ stat: "fail", error: { message: "api_key invalid" } }),
    });

    assert.equal(sectionStatus(urSection(output)), "BLOCKED");
    assert.equal(output.facts.uptimerobot_available, false);
  });

  test("corrèle un challenge Bot Protection avec l'état des monitors", async () => {
    const output = await collectUptimeRobot({
      apiKey: "cle-de-test",
      targetUrl: TARGET,
      siteChallenged: true,
      fetchImpl: async () => receiver([UP_MONITOR]),
    });

    const correlation = urSection(output).checks.find((check) => check.id === "ur:bot-protection");
    assert.equal(correlation?.status, "OK");
    assert.equal(correlation?.evidence, "inference");
  });
});
