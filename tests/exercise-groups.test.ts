import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  getExerciseViewState,
  groupExerciseResults,
  type CategorizedExercise,
} from "../lib/exercise-groups.ts";

const mathCategories = ["Analyse", "Algèbre"] as const;
const physicsChapters = [
  "01 Changements de referentiels",
  "24 Introduction mecanique quantique",
] as const;

type TestExercise = CategorizedExercise & { title: string };

function exercise(
  title: string,
  subject: TestExercise["subject"],
  category: string,
): TestExercise {
  return { title, subject, category };
}

describe("getExerciseViewState", () => {
  test("catalogue vide : aucun exercice publié", () => {
    assert.equal(getExerciseViewState(0, 0), "no-exercises");
  });

  test("catalogue non vide mais aucun résultat : aucun résultat", () => {
    assert.equal(getExerciseViewState(5, 0), "no-matches");
  });

  test("catalogue non vide avec résultats", () => {
    assert.equal(getExerciseViewState(5, 3), "results");
    assert.equal(getExerciseViewState(1, 1), "results");
  });

  test("total incohérent (négatif) traité comme catalogue vide", () => {
    assert.equal(getExerciseViewState(-1, -1), "no-exercises");
  });
});

describe("groupExerciseResults", () => {
  const ordering = { mathCategories, physicsChapters };

  test("aucun groupe vide n'est renvoyé", () => {
    const sections = groupExerciseResults(
      [exercise("Intégrales", "maths", "Analyse")],
      ordering,
    );
    assert.deepEqual(
      sections.maths.map((group) => [group.category, group.items.length]),
      [["Analyse", 1]],
    );
    assert.deepEqual(sections.physics, []);
  });

  test("les groupes de maths suivent l'ordre canonique", () => {
    const sections = groupExerciseResults(
      [
        exercise("Réduction", "maths", "Algèbre"),
        exercise("Intégrales", "maths", "Analyse"),
        exercise("Espaces", "maths", "Algèbre"),
      ],
      ordering,
    );
    assert.deepEqual(
      sections.maths.map((group) => group.category),
      ["Analyse", "Algèbre"],
    );
    assert.equal(sections.maths[1].items.length, 2);
  });

  test("les groupes de physique suivent l'ordre du programme", () => {
    const sections = groupExerciseResults(
      [
        exercise("Quantique", "physique", "24 Introduction mecanique quantique"),
        exercise("Référentiels", "physique", "01 Changements de referentiels"),
      ],
      ordering,
    );
    assert.deepEqual(
      sections.physics.map((group) => group.category),
      ["01 Changements de referentiels", "24 Introduction mecanique quantique"],
    );
  });

  test("une catégorie inconnue reste visible, à la fin", () => {
    const sections = groupExerciseResults(
      [
        exercise("Inconnu", "maths", "Probabilités"),
        exercise("Intégrales", "maths", "Analyse"),
      ],
      ordering,
    );
    assert.deepEqual(
      sections.maths.map((group) => group.category),
      ["Analyse", "Probabilités"],
    );
    assert.deepEqual(
      sections.maths[1].items.map((item) => item.title),
      ["Inconnu"],
    );
  });

  test("le contenu déjà filtré est respecté groupe par groupe", () => {
    const sections = groupExerciseResults(
      [
        exercise("A", "maths", "Analyse"),
        exercise("B", "maths", "Algèbre"),
        exercise("C", "physique", "01 Changements de referentiels"),
        exercise("D", "physique", "24 Introduction mecanique quantique"),
      ],
      ordering,
    );
    assert.deepEqual(
      sections.maths.flatMap((group) => group.items.map((item) => item.title)),
      ["A", "B"],
    );
    assert.deepEqual(
      sections.physics.flatMap((group) => group.items.map((item) => item.title)),
      ["C", "D"],
    );
  });

  test("liste vide : aucune section", () => {
    const sections = groupExerciseResults([], ordering);
    assert.deepEqual(sections, { maths: [], physics: [] });
  });

  test("une matière absente ne crée pas de section", () => {
    const sections = groupExerciseResults(
      [exercise("Physique", "physique", "01 Changements de referentiels")],
      ordering,
    );
    assert.deepEqual(sections.maths, []);
    assert.equal(sections.physics.length, 1);
  });
});
