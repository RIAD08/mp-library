import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  alertDedupeKey,
  dedupeKeyFor,
  formatDuration,
  isScheduledSendWindow,
  localParts,
  REPORT_LOCAL_HOUR,
  REPORT_TIMEZONE,
} from "../../scripts/report/time.ts";

describe("temps : fuseau du rapport", () => {
  test("le rapport cible 07:00 Africa/Casablanca", () => {
    assert.equal(REPORT_TIMEZONE, "Africa/Casablanca");
    assert.equal(REPORT_LOCAL_HOUR, 7);
    assert.equal(isScheduledSendWindow(7), true);
    assert.equal(isScheduledSendWindow(6), false);
    assert.equal(isScheduledSendWindow(0), false);
    assert.equal(isScheduledSendWindow(8), true);
    assert.equal(isScheduledSendWindow(14), true);
    assert.equal(isScheduledSendWindow(23), true);
  });

  test("06:00 UTC est converti selon les données de fuseau disponibles", () => {
    const instant = new Date("2026-11-19T06:00:00.000Z");
    const parts = localParts(instant);

    // Le décalage de Africa/Casablanca dépend du tzdata embarqué (Maroc passe
    // de UTC+1 à UTC+0, y compris pour des règles annoncées après 2025).
    // On vérifie donc la cohérence avec Intl plutôt qu'un +01 codé en dur.
    const offsetLabel = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      timeZoneName: "longOffset",
    })
      .format(instant)
      .match(/GMT([+-])(\d{2}):(\d{2})/);
    assert.ok(offsetLabel, "décalage illisible");
    const sign = offsetLabel[1] === "-" ? -1 : 1;
    const offsetHours = sign * Number(offsetLabel[2]);

    assert.equal(parts.date, "2026-11-19");
    assert.equal(parts.hour, (6 + offsetHours) % 24);
    assert.equal(parts.time, `${String(parts.hour).padStart(2, "0")}:00`);
    assert.equal(parts.year, 2026);
    assert.equal(parts.month, 11);
    assert.equal(parts.day, 19);
  });

  test("respecte un fuseau explicite", () => {
    const parts = localParts(new Date("2026-11-19T06:00:00.000Z"), "UTC");
    assert.equal(parts.time, "06:00");
  });

  test("le changement de jour est correctement formaté", () => {
    const parts = localParts(new Date("2026-01-01T23:30:00.000Z"));
    assert.equal(parts.date, "2026-01-02");
    assert.equal(parts.time, "00:30");
  });
});

describe("temps : idempotence", () => {
  test("le rapport quotidien a une clé par date, préfixée par le mode", () => {
    assert.equal(dedupeKeyFor("2026-11-19", "daily", "12345"), "daily:2026-11-19");
  });

  test("un test manuel ne consomme pas l'emplacement quotidien", () => {
    const key = dedupeKeyFor("2026-11-19", "test", "run-abc-123");
    assert.equal(key, "test:2026-11-19:run-abc-123");
    assert.notEqual(key, "daily:2026-11-19");
    assert.notEqual(dedupeKeyFor("2026-11-19", "test", "autre-run"), key);
  });

  test("un identifiant de run vide reste utilisable", () => {
    assert.equal(dedupeKeyFor("2026-11-19", "test", ""), "test:2026-11-19:manual");
  });

  test("une alerte a une clé distincte d'un rapport ou d'un test", () => {
    const alert = alertDedupeKey("2026-11-19", "42");
    assert.equal(alert, "test:2026-11-19:alert-42");
    assert.notEqual(alert, dedupeKeyFor("2026-11-19", "test", "42"));
    assert.notEqual(alert, dedupeKeyFor("2026-11-19", "daily", "42"));
  });
});

describe("temps : durée lisible", () => {
  test("formate millisecondes, secondes et minutes", () => {
    assert.equal(formatDuration(830), "830 ms");
    assert.equal(formatDuration(3_400), "3,4 s");
    assert.equal(formatDuration(65_000), "1 min 5 s");
  });
});
