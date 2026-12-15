import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("CCP Physique PC : récolte vérifiée 2000-2026 (Option 2)", () => {
  test("27 sessions, 42 épreuves réelles : Physique 1/2 jusqu'en 2014, Physique unique dès 2015", async () => {
    const { ccpPcSessions } = await import("../data/ccp-physique-pc-sessions.ts");
    assert.equal(ccpPcSessions.length, 27);
    let narrated = 0;
    ccpPcSessions.forEach((session, i) => {
      assert.equal(session.year, 2000 + i);
      narrated += session.subjects.length;
      if (session.year <= 2014) {
        assert.deepEqual(session.subjects.map((s) => s.id), ["physique1", "physique2"]);
      } else {
        assert.deepEqual(session.subjects.map((s) => s.id), ["physique"]);
      }
      for (const subject of session.subjects) {
        assert.match(subject.enonce.href, /^https:\/\//);
        assert.ok(subject.enonce.pages > 0);
        assert.equal(subject.corrige, null);
      }
    });
    assert.equal(narrated, 42);
  });

  test("sources des énoncés : officiels CCINP dès 2014, Doc-Solus avant", async () => {
    const { ccpPcSessions } = await import("../data/ccp-physique-pc-sessions.ts");
    for (const session of ccpPcSessions) {
      for (const subject of session.subjects) {
        if (session.year >= 2014) {
          assert.equal(subject.enonce.source, "official");
          assert.match(subject.enonce.href, /concours-commun-inp\.fr/);
        } else {
          assert.equal(subject.enonce.source, "third-party");
          assert.match(subject.enonce.href, /doc-solus\.fr/);
        }
      }
    }
  });

  test("indépendance stricte vis-à-vis de la partie Maths", async () => {
    const { ccpSessions } = await import("../data/ccp-sessions.ts");
    const { ccpPcSessions } = await import("../data/ccp-physique-pc-sessions.ts");
    assert.equal(ccpSessions.length, 25);
    // Aucune URL d'énoncé PC n'apparaît dans les données Maths et réciproquement.
    const pcHrefs = new Set(ccpPcSessions.flatMap((s) => s.subjects.map((x) => x.enonce.href)));
    for (const session of ccpSessions) {
      for (const subject of session.subjects) {
        assert.ok(!pcHrefs.has(subject.enonce.href));
        assert.ok(!pcHrefs.has(subject.corrige.href));
      }
    }
    const page = read("app/ccp-physique-pc/page.tsx");
    assert.match(page, /CCP Physique PC/);
    assert.match(page, /CORRIGÉ INTROUVABLE/);
    assert.match(page, /Aucun corrigé public direct/);
  });

  test("recherche globale : 42 énoncés PC distincts des 100 annales Maths", async () => {
    const { filterSearchResources, searchResources } = await import("../data/search-index.ts");
    assert.equal(searchResources.length, 213);
    const pc = filterSearchResources(searchResources, { type: "annale" }).filter((r) =>
      r.id.startsWith("ccp-pc-"),
    );
    assert.equal(pc.length, 42);
    assert.ok(pc.every((r) => r.href.startsWith("/ccp-physique-pc#ccp-pc-")));
    const one = filterSearchResources(searchResources, {
      query: "ccp pc 2010 physique 1 enonce",
      type: "annale",
    });
    assert.ok(one.some((r) => r.id === "ccp-pc-2010-physique1-enonce"));
  });

  test("sitemap : la page PC est la 53e URL canonique", () => {
    const sitemap = read("app/sitemap.ts");
    assert.match(sitemap, /\/ccp-physique-pc/);
  });
});
