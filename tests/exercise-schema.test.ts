import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  assertExerciseSchema,
  findExerciseSchemaIssues,
  type ExerciseTaxonomy,
} from "../lib/exercise-schema.ts";

const taxonomy: ExerciseTaxonomy = {
  mathCategories: ["Analyse", "Algèbre"],
  physicsChapters: [
    "01 Changements de referentiels",
    "26 Particule quantique potentiel",
  ],
  competitions: ["CNC", "CCINP", "CCP"],
};

function validMathsExercise(overrides: Record<string, unknown> = {}) {
  return {
    id: "maths-analyse-cnc-2023",
    title: "Intégrales à paramètre",
    subject: "maths",
    category: "Analyse",
    competition: "CNC",
    year: 2023,
    filiere: "MP",
    chapter: "Intégrales à paramètre",
    statement: {
      href: "/documents/exercices/maths/cnc-2023.pdf",
      fileName: "cnc-2023.pdf",
    },
    ...overrides,
  };
}

function validPhysicsExercise(overrides: Record<string, unknown> = {}) {
  return {
    id: "physique-quantique-ccp-2022",
    title: "Particule quantique",
    subject: "physique",
    category: "26 Particule quantique potentiel",
    competition: "CCP",
    statement: {
      href: "/documents/exercices/physique/ccp-2022.pdf",
      fileName: "ccp-2022.pdf",
    },
    ...overrides,
  };
}

function messagesFor(items: readonly unknown[]): string[] {
  return findExerciseSchemaIssues(items, taxonomy).map(
    (issue) => `${issue.exerciseId}: ${issue.message}`,
  );
}

describe("findExerciseSchemaIssues", () => {
  test("données valides : aucune erreur", () => {
    assert.deepEqual(
      findExerciseSchemaIssues(
        [validMathsExercise(), validPhysicsExercise()],
        taxonomy,
      ),
      [],
    );
  });

  test("liste vide : aucune erreur", () => {
    assert.deepEqual(findExerciseSchemaIssues([], taxonomy), []);
  });

  test("catégorie de maths invalide refusée", () => {
    const messages = messagesFor([validMathsExercise({ category: "Probabilités" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /Probabilités/);
    assert.match(messages[0], /maths/);
    assert.match(messages[0], /Analyse, Algèbre/);
  });

  test("catégorie de physique invalide (catégorie de maths) refusée", () => {
    const messages = messagesFor([validPhysicsExercise({ category: "Analyse" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /physique/);
    assert.match(messages[0], /catalogue des 27 cours/);
  });

  test("chapitre de physique inexistant refusé", () => {
    const messages = messagesFor([
      validPhysicsExercise({ category: "28 Chapitre inventé" }),
    ]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /28 Chapitre inventé/);
  });

  test("matière inconnue refusée", () => {
    const messages = messagesFor([validMathsExercise({ subject: "chimie" })]);
    assert.ok(messages.some((message) => /chimie/.test(message)));
  });

  test("concours invalide refusé", () => {
    const messages = messagesFor([validMathsExercise({ competition: "X-ENS" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /X-ENS/);
  });

  test("identifiants en double refusés", () => {
    const messages = messagesFor([
      validMathsExercise(),
      validPhysicsExercise({ id: "maths-analyse-cnc-2023" }),
    ]);
    assert.ok(messages.some((message) => /en double/.test(message)));
  });

  test("année non entière refusée", () => {
    assert.equal(messagesFor([validMathsExercise({ year: 2023.5 })]).length, 1);
    assert.equal(messagesFor([validMathsExercise({ year: "2023" })]).length, 1);
  });

  test("filière invalide refusée", () => {
    const messages = messagesFor([validMathsExercise({ filiere: "MP2" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /MP2/);
  });

  test("énoncé manquant refusé", () => {
    const messages = messagesFor([validMathsExercise({ statement: undefined })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /énoncé/);
  });

  test("corrigé invalide refusé", () => {
    const messages = messagesFor([
      validMathsExercise({ correction: { href: "https://example.com/x.pdf", fileName: "x.pdf" } }),
    ]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /corrigé/);
    assert.match(messages[0], /example\.com/);
  });

  test("entrée non-objet refusée avec un identifiant de secours", () => {
    const messages = messagesFor([null]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /#0/);
    assert.match(messages[0], /objet exercice attendu/);
  });
});

describe("assertExerciseSchema", () => {
  test("ne lève rien pour des données valides", () => {
    assert.doesNotThrow(() =>
      assertExerciseSchema([validMathsExercise(), validPhysicsExercise()], taxonomy),
    );
  });

  test("lève une erreur explicite nommant l'exercice", () => {
    assert.throws(
      () => assertExerciseSchema([validMathsExercise({ category: "Probabilités" })], taxonomy),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /Données d'exercices invalides/);
        assert.match(error.message, /maths-analyse-cnc-2023/);
        assert.match(error.message, /Probabilités/);
        return true;
      },
    );
  });
});
