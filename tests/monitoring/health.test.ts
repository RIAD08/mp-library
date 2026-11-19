import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { evaluateDatabaseHealth } from "../../lib/health.ts";

describe("santé de la base : évaluation", () => {
  test("SELECT 1 réussi donne un état sain", async () => {
    const result = await evaluateDatabaseHealth(async () => [{ ok: 1 }]);
    assert.deepEqual(result, { healthy: true, reason: "ok" });
  });

  test("un résultat inattendu n'est pas sain", async () => {
    assert.equal((await evaluateDatabaseHealth(async () => [])).healthy, false);
    assert.equal((await evaluateDatabaseHealth(async () => null)).healthy, false);
    assert.equal((await evaluateDatabaseHealth(async () => [{ ok: 0 }])).reason, "unexpected_result");
    assert.equal((await evaluateDatabaseHealth(async () => [{ nope: 1 }])).healthy, false);
  });

  test("une sonde qui échoue n'est pas saine", async () => {
    const result = await evaluateDatabaseHealth(async () => {
      throw new Error("connexion refusée");
    });
    assert.equal(result.healthy, false);
    assert.equal(result.reason, "probe_error");
  });

  test("un dépassement de délai est signalé comme timeout", async () => {
    const result = await evaluateDatabaseHealth(
      () => new Promise((resolve) => setTimeout(() => resolve([{ ok: 1 }]), 200)),
      10,
    );
    assert.equal(result.healthy, false);
    assert.equal(result.reason, "timeout");
  });

  test("une sonde rapide respecte le délai", async () => {
    const result = await evaluateDatabaseHealth(async () => [{ ok: 1 }], 500);
    assert.equal(result.healthy, true);
  });
});
