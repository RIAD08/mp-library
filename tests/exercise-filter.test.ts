import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  applyExerciseFilters,
  exerciseCompetitions,
  exerciseYears,
  initialExerciseFilters,
  isFiltering,
  normalizeText,
  sortExercises,
  type ExerciseFilterState,
  type FilterableExercise,
} from "../lib/exercise-filter.ts";

/**
 * Fixtures locales réservées aux tests. Aucune n'est publiée dans
 * `data/exercises.ts` et aucun fichier PDF n'est référencé sur le disque.
 */
const fixtures: FilterableExercise[] = [
  {
    title: "Intégrales à paramètre",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    chapter: "Intégrales à paramètre",
    competition: "CNC",
    year: 2023,
    statement: { fileName: "cnc-2023-analyse-integrales.pdf" },
  },
  {
    title: "Réduction des endomorphismes",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    chapter: "Réduction des endomorphismes",
    competition: "CCINP",
    year: 2021,
    statement: { fileName: "ccinp-2021-algebre-reduction.pdf" },
    correction: { fileName: "ccinp-2021-algebre-reduction-corrige.pdf" },
  },
  {
    title: "Suites et séries de fonctions",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    chapter: "Suites et séries de fonctions",
    competition: "CCP",
    year: 2023,
    statement: { fileName: "ccp-2023-analyse-series.pdf" },
  },
  {
    title: "Changements de référentiels",
    subject: "physique",
    category: "01 Changements de referentiels",
    part: "Mécanique",
    competition: "CCP",
    year: 2022,
    statement: { fileName: "ccp-2022-physique-referentiels.pdf" },
  },
  {
    title: "Particule quantique dans un potentiel",
    subject: "physique",
    category: "26 Particule quantique potentiel",
    part: "Physique quantique",
    competition: "CNC",
    year: 2019,
    statement: { fileName: "cnc-2019-physique-quantique.pdf" },
  },
  {
    title: "Fonctions convexes",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    chapter: "Fonctions convexes",
    competition: "CCP",
    statement: { fileName: "ccp-analyse-convexes.pdf" },
  },
  {
    title: "Ondes lumineuses",
    subject: "physique",
    category: "06 Modèle scalaire des ondes lumineuses",
    part: "Optique",
    competition: "CCINP",
    competitions: ["CCINP", "CCP"],
    years: [2020, 2024],
    statement: { fileName: "ccinp-ondes-2020-2024.pdf" },
  },
];

function withFilters(
  overrides: Partial<ExerciseFilterState>,
): ExerciseFilterState {
  return { ...initialExerciseFilters, ...overrides };
}

function titlesOf(items: readonly FilterableExercise[]): string[] {
  return items.map((item) => item.title);
}

describe("normalizeText", () => {
  test("supprime accents et casse", () => {
    assert.equal(normalizeText("Réduction"), "reduction");
    assert.equal(normalizeText("  INTÉGRALES  "), "integrales");
  });
});

describe("applyExerciseFilters", () => {
  test("sans filtre : tout est conservé", () => {
    assert.equal(applyExerciseFilters(fixtures, initialExerciseFilters).length, 7);
  });

  test("filtre par matière", () => {
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ subject: "maths" })).length,
      4,
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ subject: "physique" })).length,
      3,
    );
  });

  test("filtre par catégorie de mathématiques", () => {
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ category: "Analyse" })).length,
      3,
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ category: "Algèbre" })).length,
      1,
    );
  });

  test("filtre par concours", () => {
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ competition: "CNC" })).length,
      2,
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ competition: "CCINP" })).length,
      2,
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ competition: "CCP" })).length,
      4,
    );
  });

  test("filtre par année", () => {
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ year: "2023" })).length,
      2,
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ year: "2019" })).length,
      1,
    );
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ year: "2024" }))),
      ["Ondes lumineuses"],
    );
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ year: "2020" }))),
      ["Ondes lumineuses"],
    );
  });

  test("filtre par partie", () => {
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ part: "Mécanique" }))),
      ["Changements de référentiels"],
    );
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ part: "Optique" }))),
      ["Ondes lumineuses"],
    );
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ subject: "maths", part: "Analyse" }))
        .length,
      3,
    );
  });

  test("filtre par chapitre explicite", () => {
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ chapter: "Réduction des endomorphismes" }),
        ),
      ),
      ["Réduction des endomorphismes"],
    );
  });

  test("filtre par chapitre de physique déduit de la catégorie", () => {
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ chapter: "01 Changements de referentiels" }),
        ),
      ),
      ["Changements de référentiels"],
    );
  });

  test("recherche insensible aux accents et à la casse", () => {
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ query: "reduction" }))),
      ["Réduction des endomorphismes"],
    );
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ query: "RÉDUCTION" }))),
      ["Réduction des endomorphismes"],
    );
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(fixtures, withFilters({ query: "integrales parametre" })),
      ),
      ["Intégrales à paramètre"],
    );
  });

  test("recherche multi-mots en ET", () => {
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ query: "cnc 2023" }))),
      ["Intégrales à paramètre"],
    );
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ query: "analyse ccp" }))),
      ["Suites et séries de fonctions", "Fonctions convexes"],
    );
  });

  test("recherche dans le nom de fichier", () => {
    assert.deepEqual(
      titlesOf(applyExerciseFilters(fixtures, withFilters({ query: "ccinp-2021" }))),
      ["Réduction des endomorphismes"],
    );
  });

  test("combinaisons matière + catégorie + concours", () => {
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ subject: "maths", category: "Analyse", competition: "CNC" }),
        ),
      ),
      ["Intégrales à paramètre"],
    );
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ subject: "maths", category: "Algèbre", competition: "CCINP" }),
        ),
      ),
      ["Réduction des endomorphismes"],
    );
    assert.equal(
      applyExerciseFilters(
        fixtures,
        withFilters({ subject: "maths", category: "Analyse", competition: "CCINP" }),
      ).length,
      0,
    );
  });

  test("combinaisons physique + concours + année", () => {
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ subject: "physique", competition: "CCP", year: "2022" }),
        ),
      ),
      ["Changements de référentiels"],
    );
  });

  test("combinaisons recherche + catégorie", () => {
    assert.deepEqual(
      titlesOf(
        applyExerciseFilters(
          fixtures,
          withFilters({ category: "Analyse", query: "series" }),
        ),
      ),
      ["Suites et séries de fonctions"],
    );
    assert.equal(
      applyExerciseFilters(
        fixtures,
        withFilters({ category: "Analyse", query: "quantique" }),
      ).length,
      0,
    );
  });

  test("une recherche vide ou composée d'espaces ne filtre rien", () => {
    assert.equal(
      applyExerciseFilters(fixtures, withFilters({ query: "   " })).length,
      7,
    );
  });
});

describe("exerciseYears et exerciseCompetitions", () => {
  test("année unique et années multiples sont normalisées", () => {
    assert.deepEqual(exerciseYears({ year: 2023 }), [2023]);
    assert.deepEqual(
      exerciseYears({ years: [2024, 2020, 2022] }),
      [2020, 2022, 2024],
    );
    assert.deepEqual(exerciseYears({}), []);
  });

  test("le concours principal est inclus sans doublon", () => {
    assert.deepEqual(exerciseCompetitions(fixtures[0]), ["CNC"]);
    assert.deepEqual(exerciseCompetitions(fixtures[6]), ["CCINP", "CCP"]);
  });
});

describe("sortExercises", () => {
  test("année décroissante puis titre alphabétique", () => {
    assert.deepEqual(titlesOf(sortExercises(fixtures)), [
      "Ondes lumineuses",
      "Intégrales à paramètre",
      "Suites et séries de fonctions",
      "Changements de référentiels",
      "Réduction des endomorphismes",
      "Particule quantique dans un potentiel",
      "Fonctions convexes",
    ]);
  });

  test("ne mute pas le tableau d'entrée", () => {
    const input = [...fixtures];
    sortExercises(input);
    assert.deepEqual(titlesOf(input), titlesOf(fixtures));
  });
});

describe("isFiltering", () => {
  test("faux pour l'état initial", () => {
    assert.equal(isFiltering(initialExerciseFilters), false);
  });

  test("faux pour une recherche composée d'espaces", () => {
    assert.equal(isFiltering(withFilters({ query: "   " })), false);
  });

  test("vrai dès qu'un filtre ou une recherche est actif", () => {
    assert.equal(isFiltering(withFilters({ subject: "maths" })), true);
    assert.equal(isFiltering(withFilters({ category: "Analyse" })), true);
    assert.equal(isFiltering(withFilters({ part: "Optique" })), true);
    assert.equal(isFiltering(withFilters({ competition: "CNC" })), true);
    assert.equal(isFiltering(withFilters({ year: "2023" })), true);
    assert.equal(isFiltering(withFilters({ chapter: "Fonctions convexes" })), true);
    assert.equal(isFiltering(withFilters({ query: "cnc" })), true);
  });
});
