import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  addMsToDayBuckets,
  applyActiveTick,
  createDeclaredSession,
  dayKey,
  declaredElapsedMs,
  declaredPeriodTotals,
  electActiveLeader,
  exerciseProgressStats,
  finishDeclaredSession,
  pauseDeclaredSession,
  periodTotalsFromBuckets,
  progressStats,
  recoverDeclaredSession,
  resumeDeclaredSession,
  toggleFavorite,
  addRecent,
  weekStartKey,
  type ActiveTimerState,
} from "../lib/personal.ts";

// Dates locales fixes : lundi 7 décembre 2026, 10:00
const MON = new Date(2026, 11, 7, 10, 0, 0).getTime();
const HOUR = 3600_000;

function activeState(overrides: Partial<ActiveTimerState> = {}): ActiveTimerState {
  return {
    enabled: true,
    buckets: {},
    lastActivityTs: MON,
    lastTickTs: MON,
    ...overrides,
  };
}

describe("compteur de présence active", () => {
  test("crédite le temps visible avec activité récente", () => {
    const next = applyActiveTick(activeState(), MON + 60_000, { visible: true });
    assert.equal(next.buckets[dayKey(new Date(MON))], 60_000);
  });

  test("onglet caché : aucun crédit, tick avancé", () => {
    const next = applyActiveTick(activeState(), MON + 60_000, { visible: false });
    assert.deepEqual(next.buckets, {});
    assert.equal(next.lastTickTs, MON + 60_000);
  });

  test("pause après 5 minutes sans activité", () => {
    const next = applyActiveTick(activeState(), MON + 600_000, { visible: true });
    // Plafond : dernière activité + 5 min, départ au dernier tick → 5 min créditées
    assert.equal(next.buckets[dayKey(new Date(MON))], 300_000);
  });

  test("désactivé : aucun crédit", () => {
    const next = applyActiveTick(
      activeState({ enabled: false }),
      MON + 60_000,
      { visible: true },
    );
    assert.deepEqual(next.buckets, {});
  });

  test("premier tick (lastTickTs=0) : aucun crédit rétroactif", () => {
    const next = applyActiveTick(
      activeState({ lastTickTs: 0, lastActivityTs: MON - 10 * HOUR }),
      MON,
      { visible: true },
    );
    assert.deepEqual(next.buckets, {});
  });

  test("leader multi-onglets : la plus petite tabId fraîche gagne", () => {
    const heartbeats = [
      { tabId: "b-tab", ts: MON },
      { tabId: "a-tab", ts: MON },
      { tabId: "0-stale", ts: MON - 60_000 },
    ];
    assert.equal(electActiveLeader(heartbeats, MON, "a-tab"), true);
    assert.equal(electActiveLeader(heartbeats, MON, "b-tab"), false);
    assert.equal(electActiveLeader([], MON, "x"), true);
  });
});

describe("buckets jour/semaine/mois", () => {
  test("répartition à minuit local", () => {
    const start = new Date(2026, 11, 7, 23, 30).getTime();
    const buckets = addMsToDayBuckets({}, start, start + HOUR);
    assert.equal(buckets["2026-12-07"], 1800_000);
    assert.equal(buckets["2026-12-08"], 1800_000);
  });

  test("totaux aujourd'hui / semaine (lundi) / mois / total", () => {
    const buckets = {
      "2026-12-06": 1000, // dimanche précédent (semaine précédente)
      "2026-12-07": 2000, // lundi (aujourd'hui)
      "2026-11-30": 4000, // mois précédent
    };
    const totals = periodTotalsFromBuckets(buckets, new Date(MON));
    assert.equal(totals.today, 2000);
    assert.equal(totals.week, 2000);
    assert.equal(totals.month, 3000); // décembre : 06 (1000) + 07 (2000)
    assert.equal(totals.total, 7000);
    assert.equal(weekStartKey(new Date(MON)), "2026-12-07");
  });
});

describe("sessions déclarées", () => {
  test("création, pause, reprise, fin : durées exactes", () => {
    let s = createDeclaredSession("s1", MON, "Physique", "physique-11");
    s = { ...s, lastTickTs: MON + 10 * 60_000 };
    const paused = pauseDeclaredSession(s, MON + 10 * 60_000);
    assert.equal(paused.accumulatedMs, 600_000);
    assert.equal(declaredElapsedMs(paused, MON + 999 * 60_000), 600_000);
    const resumed = resumeDeclaredSession(paused, MON + 20 * 60_000);
    assert.equal(declaredElapsedMs(resumed, MON + 25 * 60_000), 900_000);
    const finished = finishDeclaredSession(resumed, MON + 25 * 60_000);
    assert.equal(finished.status, "terminée");
    assert.equal(finished.accumulatedMs, 900_000);
  });

  test("récupération : tick récent = en cours conservé", () => {
    const s = createDeclaredSession("s2", MON, null, null);
    assert.equal(recoverDeclaredSession(s, MON + 5000).status, "en cours");
  });

  test("récupération : tick obsolète = interrompue, temps fermé non compté", () => {
    let s = createDeclaredSession("s3", MON, null, null);
    s = { ...s, lastTickTs: MON + 120_000 };
    const recovered = recoverDeclaredSession(s, MON + 3600_000);
    assert.equal(recovered.status, "interrompue");
    assert.equal(recovered.accumulatedMs, 120_000);
    assert.equal(recovered.runningSinceTs, null);
  });

  test("totaux déclarés par période (session attribuée à son jour de début)", () => {
    const s = createDeclaredSession("s4", MON, null, null);
    const finished = finishDeclaredSession(s, MON + 30 * 60_000);
    const totals = declaredPeriodTotals([finished], new Date(MON), MON + 999);
    assert.equal(totals.today, 1800_000);
    assert.equal(totals.week, 1800_000);
    assert.equal(totals.month, 1800_000);
    assert.equal(totals.total, 1800_000);
  });
});

describe("favoris, récents, progression", () => {
  test("basculer un favori", () => {
    assert.deepEqual(toggleFavorite([], "/a.pdf"), ["/a.pdf"]);
    assert.deepEqual(toggleFavorite(["/a.pdf"], "/a.pdf"), []);
  });

  test("récent : dédoublonne par href et plafonne à 20", () => {
    let list = addRecent([], { href: "/a.pdf", title: "A", ts: 1 });
    list = addRecent(list, { href: "/a.pdf", title: "A2", ts: 2 });
    assert.equal(list.length, 1);
    assert.equal(list[0].title, "A2");
    for (let i = 0; i < 25; i++) {
      list = addRecent(list, { href: `/f${i}.pdf`, title: `F${i}`, ts: i });
    }
    assert.equal(list.length, 20);
  });

  test("statistiques de progression par matière", () => {
    const stats = progressStats(
      { "maths-1": "Maîtrisé", "maths-2": "En cours" },
      { maths: ["maths-1", "maths-2", "maths-3"], physique: ["physique-1"] },
    );
    assert.equal(stats.bySubject.maths.fait, 1);
    assert.equal(stats.bySubject.maths.total, 3);
    assert.deepEqual(stats.toContinue, ["maths-2"]);
    const ex = exerciseProgressStats(
      { e1: "Réussi", e2: "À retravailler" },
      ["e1", "e2", "e3"],
    );
    assert.equal(ex.Réussi, 1);
    assert.equal(ex["À retravailler"], 1);
    assert.equal(ex["Non commencé"], 1);
  });
});
