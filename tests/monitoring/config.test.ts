import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  DEFAULT_REPORT_EMAIL,
  DEFAULT_TARGET_URL,
  loadConfig,
  parseMode,
  sourcePresence,
} from "../../scripts/report/config.ts";

const NOW = new Date("2026-11-19T06:00:00.000Z");

describe("configuration : valeurs par défaut", () => {
  test("la cible et le destinataire sont ceux de production", () => {
    const config = loadConfig([], {}, NOW);
    assert.equal(config.targetUrl, DEFAULT_TARGET_URL);
    assert.equal(config.toEmail, DEFAULT_REPORT_EMAIL);
    assert.equal(config.githubRepo, "RIAD08/mp-library");
    assert.equal(config.mode, "daily");
    assert.equal(config.dryRun, false);
    assert.equal(config.local.date, "2026-11-19");
    assert.equal(config.dedupeKey, "daily:2026-11-19");
  });

  test("aucun secret n'est requis pour un dry-run", () => {
    const config = loadConfig(["--dry-run"], {}, NOW);
    assert.equal(config.dryRun, true);
    assert.equal(config.githubToken, null);
    assert.equal(config.vercelToken, null);
    assert.equal(config.uptimeRobotKey, null);
    assert.equal(config.neonReadonlyUrl, null);
    assert.equal(config.webhookUrl, null);
    assert.equal(config.hmacSecret, null);
  });

  test("la barre oblique finale de la cible est retirée", () => {
    const config = loadConfig([], { REPORT_TARGET_URL: "https://exemple.test///" }, NOW);
    assert.equal(config.targetUrl, "https://exemple.test");
  });

  test("les variables sont lues sans transformation", () => {
    const config = loadConfig(
      [],
      {
        REPORT_TARGET_URL: "https://exemple.test",
        GITHUB_REPOSITORY: "org/repo",
        GITHUB_TOKEN: "jeton",
        VERCEL_TOKEN: "vercel",
        VERCEL_TEAM_ID: "team",
        UPTIMEROBOT_API_KEY: "ur",
        NEON_READONLY_DATABASE_URL: "postgres://lecteur@exemple/db",
        NEON_API_KEY: "neon",
        NEON_PROJECT_ID: "projet",
        REPORT_WEBHOOK_URL: "https://script.google.com/macros/s/x/exec",
        REPORT_HMAC_SECRET: "s".repeat(64),
        REPORT_TO_EMAIL: "autre@example.test",
        GITHUB_RUN_ID: "98765",
      },
      NOW,
    );

    assert.equal(config.githubRepo, "org/repo");
    assert.equal(config.githubToken, "jeton");
    assert.equal(config.vercelToken, "vercel");
    assert.equal(config.vercelTeamId, "team");
    assert.equal(config.uptimeRobotKey, "ur");
    assert.equal(config.neonReadonlyUrl, "postgres://lecteur@exemple/db");
    assert.equal(config.neonApiKey, "neon");
    assert.equal(config.neonProjectId, "projet");
    assert.equal(config.webhookUrl, "https://script.google.com/macros/s/x/exec");
    assert.equal(config.hmacSecret, "s".repeat(64));
    assert.equal(config.toEmail, "autre@example.test");
    assert.equal(config.runId, "98765");
  });
});

describe("configuration : modes", () => {
  test("reconnaît le mode test par argument ou par variable", () => {
    assert.equal(parseMode(["--test"], {}), "test");
    assert.equal(parseMode([], { REPORT_MODE: "test" }), "test");
    assert.equal(parseMode([], { REPORT_MODE: "daily" }), "daily");
    assert.equal(parseMode([], {}), "daily");
  });

  test("le mode test produit une clé d'idempotence distincte", () => {
    const config = loadConfig(["--test"], { GITHUB_RUN_ID: "42" }, NOW);
    assert.equal(config.mode, "test");
    assert.equal(config.dedupeKey, "test:2026-11-19:42");
  });
});

describe("configuration : présence des sources", () => {
  test("n'expose jamais la valeur d'un secret", () => {
    const config = loadConfig(
      [],
      {
        GITHUB_TOKEN: "ghp_tres_secret_1234567890",
        REPORT_ADMIN_TOKEN: "github_pat_tres_secret_1234567890",
        VERCEL_TOKEN: "vercel_tres_secret",
        UPTIMEROBOT_API_KEY: "ur_tres_secret",
        NEON_READONLY_DATABASE_URL: "postgres://user:motdepasse@host/db",
        NEON_API_KEY: "neon_tres_secret",
        REPORT_WEBHOOK_URL: "https://script.google.com/macros/s/tres_secret/exec",
        REPORT_HMAC_SECRET: "a".repeat(64),
      },
      NOW,
    );

    const presence = sourcePresence(config);
    const serialized = JSON.stringify(presence);
    for (const secret of [
      "ghp_tres_secret_1234567890",
      "github_pat_tres_secret_1234567890",
      "vercel_tres_secret",
      "ur_tres_secret",
      "motdepasse",
      "neon_tres_secret",
      "tres_secret",
      "a".repeat(64),
    ]) {
      assert.ok(!serialized.includes(secret));
    }

    assert.deepEqual(presence, {
      github: true,
      github_admin: true,
      vercel: true,
      uptimerobot: true,
      neon_sql: true,
      neon_api: true,
      webhook: true,
      hmac: true,
    });
  });

  test("signale les sources absentes", () => {
    const presence = sourcePresence(loadConfig([], {}, NOW));
    assert.deepEqual(presence, {
      github: false,
      github_admin: false,
      vercel: false,
      uptimerobot: false,
      neon_sql: false,
      neon_api: false,
      webhook: false,
      hmac: false,
    });
  });
});
