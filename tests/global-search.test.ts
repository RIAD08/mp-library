import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";

import {
  filterSearchResources,
  matchesSearchQuery,
  normalizeSearchText,
  searchResources,
} from "../data/search-index.ts";
import { mathsEssentials } from "../data/maths-essentials.ts";

const bySubjectType = (subject: string, type: string) =>
  searchResources.filter((r) => r.subject === subject && r.type === type);

describe("recherche globale : catalogue", () => {
  test("213 ressources uniques : 71 cours/résumés + 100 annales Maths + 42 énoncés Physique PC", () => {
    assert.equal(searchResources.length, 213);
    assert.equal(bySubjectType("maths", "cours").length, 18);
    assert.equal(bySubjectType("maths", "resume").length, 13);
    assert.equal(bySubjectType("physique", "cours").length, 27);
    assert.equal(bySubjectType("physique", "resume").length, 13);
    assert.equal(bySubjectType("maths", "annale").length, 100);
    assert.equal(bySubjectType("physique", "annale").length, 42);
    assert.equal(mathsEssentials.length, 18);
  });

  test("ids et hrefs uniques, aucun doublon", () => {
    assert.equal(new Set(searchResources.map((r) => r.id)).size, 213);
    assert.equal(new Set(searchResources.map((r) => r.href)).size, 213);
  });

  test("chaque href pointe vers un fichier existant (public ou Mathematics/)", () => {
    const root = process.cwd();
    for (const resource of searchResources) {
      if (resource.href.startsWith("/api/maths-essentiels/")) {
        const entry = mathsEssentials.find((e) => e.href === resource.href);
        assert.ok(entry, `entrée manquante pour ${resource.href}`);
        const file = path.join(
          root,
          "Mathematics",
          "Cours_essentiels",
          entry!.sourceFileName,
        );
        assert.ok(existsSync(file), `fichier absent : ${file}`);
      } else if (resource.href.startsWith("/ccp-enonces-corriges#ccp-")) {
        // Annales CCP : le lien de consultation vise la page CCP unique (ancre
        // générée dans app/ccp-enonces-corriges/page.tsx) ; le PDF est dans downloadHref.
        const component = readFileSync(
          path.join(root, "app/ccp-enonces-corriges/page.tsx"),
          "utf8",
        );
        assert.ok(
          component.includes("ccp-${session.year}-${subject.id}-"),
          `ancre Concours introuvable pour ${resource.href}`,
        );
        assert.ok(resource.downloadHref, `downloadHref manquant pour ${resource.href}`);
        assert.match(
          resource.downloadHref,
          /^https:\/\/(www\.concours-commun-inp\.fr|maths-france\.fr|www\.alloschool\.com)\//,
        );
      } else if (resource.href.startsWith("/ccp-physique-pc#ccp-pc-")) {
        // Annales Physique PC : même convention d'ancre que les Maths.
        const component = readFileSync(
          path.join(root, "app/ccp-physique-pc/page.tsx"),
          "utf8",
        );
        assert.ok(
          component.includes("ccp-pc-${session.year}-${subject.id}-"),
          `ancre PC introuvable pour ${resource.href}`,
        );
        assert.ok(resource.downloadHref, `downloadHref manquant pour ${resource.href}`);
        assert.match(
          resource.downloadHref,
          /^https:\/\/(www\.concours-commun-inp\.fr|www\.doc-solus\.fr)\//,
        );
      } else {
        const file = path.join(root, "public", decodeURIComponent(resource.href));
        assert.ok(existsSync(file), `fichier absent : ${file}`);
      }
    }
  });
});

describe("recherche globale : normalisation", () => {
  test("accents, casse et espaces ignorés", () => {
    assert.equal(normalizeSearchText("  ÉlectroSTATique   des "), "electrostatique des");
    assert.equal(normalizeSearchText("Séries   Entières"), "series entieres");
    assert.equal(normalizeSearchText("Trous d'Young"), "trous d young");
  });

  test("« electrostatique » sans accent trouve cours et résumés de physique", () => {
    const results = filterSearchResources(searchResources, { query: "electrostatique" });
    assert.ok(results.length >= 2);
    assert.ok(results.every((r) => r.subject === "physique"));
    assert.ok(results.some((r) => r.type === "cours"));
    assert.ok(results.some((r) => r.type === "resume"));
  });

  test("chaque mot de la requête doit être présent", () => {
    const results = filterSearchResources(searchResources, { query: "series entieres" });
    assert.ok(results.length >= 2); // essentiel maths + résumé maths
    assert.ok(results.every((r) => matchesSearchQuery(r, "series entieres")));
    assert.equal(filterSearchResources(searchResources, { query: "series zzzintrouvable" }).length, 0);
  });
});

describe("recherche globale : filtres combinés", () => {
  test("filtre matière seul", () => {
    assert.equal(filterSearchResources(searchResources, { subject: "maths" }).length, 131);
    assert.equal(filterSearchResources(searchResources, { subject: "physique" }).length, 82);
  });

  test("filtre type seul", () => {
    assert.equal(filterSearchResources(searchResources, { type: "cours" }).length, 45);
    assert.equal(filterSearchResources(searchResources, { type: "resume" }).length, 26);
    assert.equal(filterSearchResources(searchResources, { type: "annale" }).length, 142);
  });

  test("recherche CCP par année, matière et nature", () => {
    const results = filterSearchResources(searchResources, {
      query: "ccp 2007 mathematiques 2 corrige",
      subject: "maths",
      type: "annale",
    });
    assert.ok(results.length >= 1);
    assert.ok(results.some((r) => r.href === "/ccp-enonces-corriges#ccp-2007-maths2-corrige"));
    assert.ok(
      results.some(
        (r) =>
          r.downloadHref ===
          "https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M2_corrige.pdf",
      ),
    );
  });

  test("matière + type + requête combinés", () => {
    const results = filterSearchResources(searchResources, {
      query: "michelson",
      subject: "physique",
      type: "resume",
    });
    assert.equal(results.length, 1);
    assert.equal(results[0].subject, "physique");
    assert.equal(results[0].type, "resume");
  });

  test("aucun résultat : liste vide (état vide UI)", () => {
    assert.deepEqual(
      filterSearchResources(searchResources, { query: "qqqq introuvable" }),
      [],
    );
  });

  test("requête vide : tous les documents du filtre", () => {
    assert.equal(filterSearchResources(searchResources, {}).length, 213);
  });
});
