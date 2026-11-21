import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { Env } from "../../scripts/report/config.ts";
import {
  addLiveNeonProbe,
  evaluatePreflight,
  preflight,
  renderPreflight,
  type PreflightResult,
} from "../../scripts/report/preflight.ts";
import type { Check, Section } from "../../scripts/report/types.ts";

/**
 * Fake but structurally valid credentials. None of these values is real.
 * Distinctive markers make it easy to prove they never reach the output.
 */
const FAKE_DB_PASSWORD = "fake-db-password-DO-NOT-PRINT";
const FAKE_HMAC = "a".repeat(64);
const FAKE_VERCEL = "fake-vercel-token-DO-NOT-PRINT";
const FAKE_UPTIME = "fake-uptime-key-DO-NOT-PRINT";
const FAKE_NEON_API = "fake-neon-api-key-DO-NOT-PRINT";

function readyEnv(overrides: Env = {}): Env {
  return {
    VERCEL_TOKEN: FAKE_VERCEL,
    UPTIMEROBOT_API_KEY: FAKE_UPTIME,
    NEON_READONLY_DATABASE_URL: `postgresql://mp_library_monitor:${FAKE_DB_PASSWORD}@ep-example-123.eu-central-1.aws.neon.tech/neondb?sslmode=require`,
    NEON_API_KEY: FAKE_NEON_API,
    REPORT_WEBHOOK_URL: "https://script.google.com/macros/s/AKfycb-example/exec",
    REPORT_HMAC_SECRET: FAKE_HMAC,
    ...overrides,
  };
}

function find(result: PreflightResult, id: string) {
  const found = result.checks.find((item) => item.id === id);
  assert.ok(found, `contrôle ${id} absent`);
  return found;
}

describe("préflight : configuration prête", () => {
  test("accepte une configuration complète et valide", () => {
    const result = evaluatePreflight(readyEnv());
    assert.equal(result.ready, true);
    assert.equal(result.blockers, 0);
    assert.equal(find(result, "vercel-token").status, "OK");
    assert.equal(find(result, "uptimerobot-key").status, "OK");
    assert.equal(find(result, "neon-readonly-url").status, "OK");
    assert.equal(find(result, "report-webhook-url").status, "OK");
    assert.equal(find(result, "report-hmac-secret").status, "OK");
    assert.equal(find(result, "hmac-selftest").status, "OK");
  });

  test("l'absence de NEON_API_KEY est un avertissement non bloquant", () => {
    const result = evaluatePreflight(readyEnv({ NEON_API_KEY: undefined }));
    assert.equal(result.ready, true);
    assert.equal(find(result, "neon-api-key").status, "WARNING");
    assert.equal(find(result, "neon-api-key").required, false);
  });

  test("le jeton d'administration est facultatif", () => {
    const result = evaluatePreflight(readyEnv());
    assert.equal(find(result, "report-admin-token").status, "OK");
    assert.equal(find(result, "report-admin-token").required, false);
  });

  test("une cible absente utilise la valeur par défaut sans bloquer", () => {
    const result = evaluatePreflight(readyEnv());
    assert.equal(find(result, "target-url").status, "OK");
    assert.equal(find(result, "target-url").required, false);
  });
});

describe("préflight : secrets manquants", () => {
  test("aucune configuration ne peut jamais être prête", () => {
    const result = evaluatePreflight({});
    assert.equal(result.ready, false);
    assert.ok(result.blockers >= 5);
    for (const id of [
      "vercel-token",
      "uptimerobot-key",
      "neon-readonly-url",
      "report-webhook-url",
      "report-hmac-secret",
    ]) {
      assert.equal(find(result, id).status, "MISSING", id);
    }
  });
});

describe("préflight : chaîne Neon", () => {
  test("refuse le rôle propriétaire", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL: `postgresql://neondb_owner:${FAKE_DB_PASSWORD}@ep-example.neon.tech/neondb?sslmode=require`,
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "BLOCKED");
    assert.equal(result.ready, false);
  });

  test("refuse le rôle postgres", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL: `postgresql://postgres:${FAKE_DB_PASSWORD}@ep-example.neon.tech/neondb?sslmode=require`,
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "BLOCKED");
  });

  test("refuse un protocole non PostgreSQL", () => {
    const result = evaluatePreflight(
      readyEnv({ NEON_READONLY_DATABASE_URL: "https://ep-example.neon.tech/neondb" }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "BLOCKED");
  });

  test("refuse un mot de passe absent", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL: "postgresql://mp_library_monitor@ep-example.neon.tech/neondb?sslmode=require",
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "BLOCKED");
  });

  test("avertit sans sslmode explicite mais reste prêt", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL: `postgresql://mp_library_monitor:${FAKE_DB_PASSWORD}@ep-example.neon.tech/neondb`,
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "WARNING");
    assert.equal(result.ready, true);
  });

  test("avertit pour un rôle dédié au nom différent", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL: `postgresql://lecteur_dedie:${FAKE_DB_PASSWORD}@ep-example.neon.tech/neondb?sslmode=require`,
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "WARNING");
    assert.equal(result.ready, true);
  });
});

describe("préflight : webhook et HMAC", () => {
  test("refuse un webhook HTTP", () => {
    const result = evaluatePreflight(
      readyEnv({ REPORT_WEBHOOK_URL: "http://script.google.com/macros/s/x/exec" }),
    );
    assert.equal(find(result, "report-webhook-url").status, "BLOCKED");
  });

  test("refuse l'URL de développement /dev", () => {
    const result = evaluatePreflight(
      readyEnv({ REPORT_WEBHOOK_URL: "https://script.google.com/macros/s/x/dev" }),
    );
    assert.equal(find(result, "report-webhook-url").status, "BLOCKED");
  });

  test("avertit pour une URL /exec sur un hôte inattendu", () => {
    const result = evaluatePreflight(
      readyEnv({ REPORT_WEBHOOK_URL: "https://exemple.test/webhook/exec" }),
    );
    assert.equal(find(result, "report-webhook-url").status, "WARNING");
    assert.equal(result.ready, true);
  });

  test("refuse un secret trop court", () => {
    const result = evaluatePreflight(readyEnv({ REPORT_HMAC_SECRET: "court" }));
    assert.equal(find(result, "report-hmac-secret").status, "BLOCKED");
    assert.equal(find(result, "hmac-selftest").status, "BLOCKED");
    assert.equal(result.ready, false);
  });

  test("accepte un secret long non hexadécimal avec avertissement", () => {
    const result = evaluatePreflight(
      readyEnv({ REPORT_HMAC_SECRET: "phrase-de-passe-tres-longue-et-solide-0001" }),
    );
    assert.equal(find(result, "report-hmac-secret").status, "WARNING");
    assert.equal(find(result, "hmac-selftest").status, "OK");
    assert.equal(result.ready, true);
  });

  test("refuse un jeton contenant un espace", () => {
    const result = evaluatePreflight(readyEnv({ VERCEL_TOKEN: "jeton avec espace" }));
    assert.equal(find(result, "vercel-token").status, "BLOCKED");
  });
});

describe("préflight : valeurs d'exemple", () => {
  test("refuse un jeton Vercel d'exemple", () => {
    const result = evaluatePreflight(readyEnv({ VERCEL_TOKEN: "<VERCEL_TOKEN>" }));
    assert.equal(find(result, "vercel-token").status, "BLOCKED");
    assert.equal(result.ready, false);
  });

  test("refuse une clé UptimeRobot d'exemple", () => {
    const result = evaluatePreflight(readyEnv({ UPTIMEROBOT_API_KEY: "your-uptime-key" }));
    assert.equal(find(result, "uptimerobot-key").status, "BLOCKED");
  });

  test("refuse un mot de passe de base d'exemple", () => {
    const result = evaluatePreflight(
      readyEnv({
        NEON_READONLY_DATABASE_URL:
          "postgresql://mp_library_monitor:<password>@ep-example.neon.tech/neondb?sslmode=require",
      }),
    );
    assert.equal(find(result, "neon-readonly-url").status, "BLOCKED");
  });

  test("refuse un secret HMAC d'exemple", () => {
    const result = evaluatePreflight(
      readyEnv({ REPORT_HMAC_SECRET: "<REPORT_HMAC_SECRET_REPLACE_WITH_64_HEX>" }),
    );
    assert.equal(find(result, "report-hmac-secret").status, "BLOCKED");
    assert.equal(find(result, "hmac-selftest").status, "BLOCKED");
    assert.equal(result.ready, false);
  });
});

describe("préflight : aucun secret dans la sortie", () => {
  test("le rendu texte ne contient aucune valeur sensible", () => {
    const result = evaluatePreflight(readyEnv());
    const text = renderPreflight(result);
    for (const secret of [FAKE_DB_PASSWORD, FAKE_HMAC, FAKE_VERCEL, FAKE_UPTIME, FAKE_NEON_API]) {
      assert.equal(text.includes(secret), false);
    }
    assert.match(text, /PRÊT/);
  });

  test("la sortie JSON ne contient aucune valeur sensible", () => {
    const result = evaluatePreflight(readyEnv());
    const json = JSON.stringify(result);
    for (const secret of [FAKE_DB_PASSWORD, FAKE_HMAC, FAKE_VERCEL, FAKE_UPTIME, FAKE_NEON_API]) {
      assert.equal(json.includes(secret), false);
    }
  });

  test("un échec bloquant produit un verdict NON PRÊT", () => {
    const result = evaluatePreflight({});
    const text = renderPreflight(result);
    assert.match(text, /NON PRÊT/);
  });
});

describe("préflight : sonde Neon en direct", () => {
  function fakeCollector(checks: Check[]) {
    return async () => ({
      sections: [{ id: "neon", title: "Neon Database", checks }] satisfies Section[],
      facts: {},
    });
  }

  test("remonte un rôle vérifié et SELECT 1", async () => {
    const result = await addLiveNeonProbe(evaluatePreflight(readyEnv()), readyEnv(), {
      collectNeon: fakeCollector([
        { id: "neon:role", label: "Rôle", status: "OK", evidence: "verified", detail: "Rôle vérifié." },
        { id: "neon:sql", label: "SELECT 1", status: "OK", evidence: "verified", detail: "SELECT 1 exécuté." },
      ]),
    });
    assert.equal(find(result, "neon-live-role").status, "OK");
    assert.equal(find(result, "neon-live-sql").status, "OK");
    assert.equal(result.ready, true);
  });

  test("un rôle non vérifié bloque l'activation", async () => {
    const result = await addLiveNeonProbe(evaluatePreflight(readyEnv()), readyEnv(), {
      collectNeon: fakeCollector([
        {
          id: "neon:role",
          label: "Rôle",
          status: "BLOCKED",
          evidence: "verified",
          detail: "Le rôle configuré possède des privilèges d'écriture.",
        },
      ]),
    });
    assert.equal(find(result, "neon-live-role").status, "BLOCKED");
    assert.equal(result.ready, false);
  });

  test("une erreur critique de base bloque l'activation", async () => {
    const result = await addLiveNeonProbe(evaluatePreflight(readyEnv()), readyEnv(), {
      collectNeon: fakeCollector([
        { id: "neon:role", label: "Rôle", status: "CRITICAL", evidence: "unavailable", detail: "Base injoignable." },
      ]),
    });
    assert.equal(find(result, "neon-live-role").status, "BLOCKED");
    assert.equal(result.ready, false);
  });

  test("sans URL Neon, la sonde n'ajoute aucun contrôle", async () => {
    const env = readyEnv({ NEON_READONLY_DATABASE_URL: undefined });
    const result = await preflight(env, {
      live: true,
      collectNeon: fakeCollector([]),
    });
    assert.equal(result.checks.some((item) => item.id.startsWith("neon-live")), false);
  });
});
