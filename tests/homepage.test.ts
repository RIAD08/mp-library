import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("page d'accueil : compte de documents dynamique", () => {
  const page = read("app/page.tsx");
  const placeholders = read("data/placeholders.ts");

  test("le badge maths utilise un compte dynamique, pas une valeur codée en dur", () => {
    assert.match(page, /getAvailableMathsDocumentCount\(\)/);
    assert.doesNotMatch(page, /5 documents/);
  });

  test("le badge physique utilise un compte dynamique, pas une valeur codée en dur", () => {
    assert.match(page, /getChaptersBySubject\("physique"\)\.length/);
    assert.doesNotMatch(page, /27 cours r/);
  });

  test("le catalogue contient au moins 13 chapitres de maths", () => {
    const count = (placeholders.match(/id: "maths-/g) || []).length;
    assert.ok(count >= 13, `attendu au moins 13 chapitres de maths, obtenu ${count}`);
  });

  test("le catalogue contient 27 chapitres de physique", () => {
    // physique chapters are generated from physiqueCourses
    const pc = read("data/physique-courses.ts");
    const count = (pc.match(/fileName: "/g) || []).length;
    assert.equal(count, 27, `attendu 27 chapitres de physique, obtenu ${count}`);
  });
});


describe("page d'accueil : section concours", () => {
  const page = read("app/page.tsx");
  const placeholders = read("data/placeholders.ts");

  test("affiche les trois concours CNC, CCINP et CCP via les données", () => {
    for (const c of ["CNC", "CCINP", "CCP"]) {
      assert.match(placeholders, new RegExp(`id: "${c}"`));
      assert.match(placeholders, new RegExp(`label: "${c}"`));
    }
    assert.match(page, /contests\.map/);
  });

  test("les destinations concours pointent vers des routes valides du site", () => {
    assert.match(placeholders, /href: "\/exercices"/);
    assert.match(placeholders, /href: "\/ccp-enonces-corriges"/);
  });

  test("le catalogue de concours déclare CNC, CCINP et CCP", () => {
    assert.match(placeholders, /id: "CNC"/);
    assert.match(placeholders, /id: "CCINP"/);
    assert.match(placeholders, /id: "CCP"/);
  });

  test("la section concours utilise les données du catalogue", () => {
    assert.match(page, /contests\.map\(\(contest\) =>/);
    assert.match(page, /contest\.fullLabel/);
    assert.match(page, /contest\.href/);
  });
});


describe("page d'accueil : compteur documents maths dynamique", () => {
  const page = read("app/page.tsx");
  const placeholders = read("data/placeholders.ts");

  test("utilise getAvailableMathsDocumentCount comme source de vérité", () => {
    assert.match(page, /getAvailableMathsDocumentCount\(\)/);
    assert.match(placeholders, /export function getAvailableMathsDocumentCount/);
  });

  test("ne code pas en dur un nombre de documents maths", () => {
    assert.doesNotMatch(page, /\b5 documents?\b/);
    assert.doesNotMatch(page, /\b13 documents?\b/);
  });

  test("gère le singulier/pluriel dans le libellé", () => {
    assert.match(page, /document\$\{mathsDocumentCount > 1 \? "s" : ""\} disponible/);
  });
});
