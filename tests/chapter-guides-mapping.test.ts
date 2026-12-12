import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { chapterProfiles, getChapterProfile } from "../data/chapter-profiles.ts";
import { exercises } from "../data/exercises.ts";
import { chapterGuides } from "../data/chapter-guides.ts";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

function chaptersOf(exerciseChapter: string): string[] {
  return chapterProfiles
    .filter((p) => p.exercises.some((x) => x.exercise.chapter === exerciseChapter))
    .map((p) => p.id);
}

describe("Phase 2.61 : rattachement exercices → chapitres (maths)", () => {
  test("rattachements exacts par titre essentiel toujours actifs", () => {
    assert.deepEqual(chaptersOf("Réduction des endomorphismes"), ["maths-2"]);
    assert.equal(getChapterProfile("maths-2")?.exercises.length, 2);
    assert.deepEqual(chaptersOf("Suites et séries de fonctions"), ["maths-10"]);
    assert.deepEqual(chaptersOf("Séries entières"), ["maths-11"]);
    assert.deepEqual(chaptersOf("Équations différentielles linéaires"), ["maths-17"]);
  });

  test("alias explicites vérifiés rattachés au bon chapitre", () => {
    assert.deepEqual(chaptersOf("Espaces euclidiens et préhilbertiens"), ["maths-14"]);
    assert.deepEqual(chaptersOf("Espaces préhilbertiens réels"), ["maths-14"]);
    assert.deepEqual(chaptersOf("Moments d'une variable aléatoire"), ["maths-16"]);
    assert.deepEqual(chaptersOf("Topologie des espaces vectoriels normés"), ["maths-4"]);
    assert.deepEqual(chaptersOf("Intégrales généralisées et à paramètre"), ["maths-12"]);
    assert.equal(getChapterProfile("maths-14")?.exercises.length, 2);
  });

  test("étiquettes ambiguës et sans chapitre restent non associées", () => {
    assert.deepEqual(chaptersOf("Algèbre linéaire — projecteurs et symétries"), []);
    assert.deepEqual(chaptersOf("Algèbre linéaire — hyperplans et différences finies"), []);
    assert.deepEqual(chaptersOf("Espaces euclidiens"), []);
    const attachedIds = new Set(chapterProfiles.flatMap((p) => p.exercises.map((x) => x.exercise.id)));
    for (const e of exercises) {
      // `chapter` n'existe que pour les maths (la physique utilise `category`).
      if (e.subject === "maths" && !e.chapter) {
        assert.ok(!attachedIds.has(e.id), `exercice maths sans chapter rattaché : ${e.id}`);
      }
    }
  });

  test("aucun exercice dupliqué entre chapitres ; rattachements physique inchangés", () => {
    const ids = chapterProfiles.flatMap((p) => p.exercises.map((x) => x.exercise.id));
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(getChapterProfile("physique-2")?.exercises.length, 1);
    assert.equal(getChapterProfile("physique-3")?.exercises.length, 1);
    assert.equal(getChapterProfile("physique-4")?.exercises.length, 1);
    assert.equal(getChapterProfile("physique-6")?.exercises.length, 1);
    assert.equal(getChapterProfile("physique-10")?.exercises.length, 1);
  });
});

describe("Phase 2.61 : guides des chapitres sans résumé ni exercice", () => {
  const expected = [
    "maths-3", "maths-5", "maths-6", "maths-7", "maths-8", "maths-9", "maths-13", "maths-18",
    "physique-2", "physique-4", "physique-7", "physique-12", "physique-14", "physique-15",
    "physique-16", "physique-17", "physique-18", "physique-19", "physique-20", "physique-21",
    "physique-22", "physique-23", "physique-24", "physique-25", "physique-26", "physique-27",
  ];

  test("un guide original et substantiel pour chacun des 26 chapitres visés", () => {
    assert.deepEqual(Object.keys(chapterGuides).sort(), [...expected].sort());
    const intros = new Set<string>();
    for (const id of expected) {
      const g = chapterGuides[id];
      assert.ok(g, `guide manquant : ${id}`);
      assert.ok(g.intro.length > 80, `intro trop courte : ${id}`);
      assert.ok(g.notions.length >= 4, `notions insuffisantes : ${id}`);
      for (const n of g.notions) assert.ok(n.length > 30, `notion trop courte (${id})`);
      assert.ok(g.exemple.length > 60, `exemple trop court : ${id}`);
      intros.add(g.intro);
    }
    assert.equal(intros.size, expected.length, "introductions dupliquées entre guides");
  });

  test("la page chapitre rend la section Repères et garde le contenu honnête", () => {
    const page = read("app/chapitres/[slug]/page.tsx");
    assert.match(page, /Repères du chapitre/);
    assert.match(page, /chapterGuides\[profile\.id\]/);
    assert.match(page, /Non disponible/);
    assert.match(page, /aucun prérequis officiel vérifié/i);
  });
});

describe("Phase 2.61 : pages-outils hors indexation", () => {
  test("/espace et /parametres en noindex (outils locaux sans contenu éditorial)", () => {
    assert.match(read("app/espace/page.tsx"), /index:\s*false/);
    assert.match(read("app/parametres/page.tsx"), /index:\s*false/);
    const sitemap = read("app/sitemap.ts");
    assert.doesNotMatch(sitemap, /espace|parametres/);
  });
});
