import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("Course/summary pages - competition filters removed", () => {
  const subjectLibrary = read("components/SubjectLibrary.tsx");
  const subjectPage = read("components/SubjectPage.tsx");
  const mathsPage = read("app/maths/page.tsx");
  const physiquePage = read("app/physique/page.tsx");

  test("SubjectLibrary does not expose CNC/CCINP/CCP competition filters", () => {
    assert.doesNotMatch(subjectLibrary, /\bCNC\b|\bCCINP\b|\bCCP\b/);
    assert.doesNotMatch(subjectLibrary, /contests/);
    assert.doesNotMatch(subjectLibrary, /contest\s*===\s*filter/);
    assert.doesNotMatch(subjectLibrary, /Filtrer les documents d'exemple par concours/);
  });

  test("maths and physics course pages render SubjectLibrary without competition filter logic", () => {
    assert.match(mathsPage, /SubjectPage subject="maths"/);
    assert.match(physiquePage, /SubjectPage subject="physique"/);
    assert.match(subjectPage, /SubjectLibrary/);
    assert.doesNotMatch(subjectPage, /filtre CCP/i);
  });

  test("chapter search remains available", () => {
    assert.match(subjectLibrary, /SearchBar/);
    // Reconciliation 2.44: recherche locale approuvee par normalizeSearchText
    // (equivalent fonctionnel de la recherche floue distante, sans dependance Fuse).
    assert.match(subjectLibrary, /normalizeSearchText/);
    assert.match(subjectLibrary, /normalizeSearchText\(query\)/);
  });

  test("maths Analyse/Algèbre category filters remain available", () => {
    assert.match(subjectLibrary, /Analyse/);
    assert.match(subjectLibrary, /Algèbre/);
    assert.match(subjectLibrary, /Toutes les catégories/);
    assert.match(subjectLibrary, /setCategory\(cat\)/);
  });

  test("course document counts remain dynamic", () => {
    assert.match(subjectLibrary, /documentCount/);
    assert.match(subjectLibrary, /countLabel\(documentCount, fictional, subject\)/);
  });
});

describe("Exercises - competition filters preserved", () => {
  const exerciseLibrary = read("components/ExerciseLibrary.tsx");
  const exerciseFilter = read("lib/exercise-filter.ts");

  test("exercise library still exposes competition filter UI", () => {
    assert.match(exerciseLibrary, /Concours/);
    assert.match(exerciseLibrary, /competitionOptions/);
    assert.match(exerciseLibrary, /filters\.competition/);
    assert.match(exerciseLibrary, /Tous les concours/);
  });

  test("exercise filter logic still supports CNC/CCINP/CCP", () => {
    assert.match(exerciseFilter, /competition/);
    assert.match(exerciseFilter, /exerciseCompetitions|competitionsOfExercise/);
  });
});
