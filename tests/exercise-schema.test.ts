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
  mathParts: ["Analyse", "Algèbre"],
  physicsParts: ["Mécanique", "Physique quantique"],
  physicsChapterParts: {
    "01 Changements de referentiels": "Mécanique",
    "26 Particule quantique potentiel": "Physique quantique",
  },
};

function validMathsExercise(overrides: Record<string, unknown> = {}) {
  return {
    id: "maths-analyse-cnc-2023",
    title: "Intégrales à paramètre",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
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
    part: "Physique quantique",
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
    assert.match(messages[0], /catalogue des cours de physique publiés/);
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

  test("partie manquante refusée", () => {
    const messages = messagesFor([validMathsExercise({ part: undefined })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /part/);
  });

  test("partie de maths incohérente avec la catégorie refusée", () => {
    const messages = messagesFor([validMathsExercise({ part: "Algèbre" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /incohérente/);
  });

  test("partie de physique incohérente avec le chapitre refusée", () => {
    const messages = messagesFor([validPhysicsExercise({ part: "Mécanique" })]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /incohérente/);
    assert.match(messages[0], /Physique quantique/);
  });

  test("années multiples valides acceptées", () => {
    assert.deepEqual(
      messagesFor([
        validMathsExercise({ year: undefined, years: [2020, 2022, 2024] }),
      ]),
      [],
    );
  });

  test("year et years ensemble refusés", () => {
    const messages = messagesFor([
      validMathsExercise({ year: 2023, years: [2022, 2023] }),
    ]);
    assert.equal(messages.length, 1);
    assert.match(messages[0], /year/);
    assert.match(messages[0], /years/);
  });

  test("années multiples invalides, vides ou en double refusées", () => {
    assert.equal(
      messagesFor([validMathsExercise({ year: undefined, years: [] })]).length,
      1,
    );
    assert.equal(
      messagesFor([validMathsExercise({ year: undefined, years: [2023.5] })])
        .length,
      1,
    );
    const duplicate = messagesFor([
      validMathsExercise({ year: undefined, years: [2022, 2022] }),
    ]);
    assert.equal(duplicate.length, 1);
    assert.match(duplicate[0], /en double/);
  });

  test("concours multiples valides acceptés", () => {
    assert.deepEqual(
      messagesFor([
        validMathsExercise({ competitions: ["CNC", "CCINP"] }),
      ]),
      [],
    );
  });

  test("concours multiples invalides ou incohérents refusés", () => {
    assert.ok(
      messagesFor([validMathsExercise({ competitions: ["X-ENS"] })]).some(
        (message) => /X-ENS/.test(message),
      ),
    );
    assert.ok(
      messagesFor([validMathsExercise({ competitions: ["CCINP"] })]).some(
        (message) => /principal/.test(message),
      ),
    );
    assert.equal(
      messagesFor([validMathsExercise({ competitions: [] })]).length,
      1,
    );
    assert.ok(
      messagesFor([
        validMathsExercise({ competitions: ["CNC", "CNC"] }),
      ]).some((message) => /en double/.test(message)),
    );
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
