import assert from "node:assert/strict";
import { closeSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

import {
  exerciseCompetitions,
  exercises,
  hasPublishedExercises,
  mathCategories,
  mathParts,
  physicsChapterParts,
  physicsChapterTitles,
  physicsParts,
} from "../data/exercises.ts";
import {
  correctionLocation,
  findExerciseDocumentIssues,
  type DocumentProbe,
} from "../lib/exercise-documents.ts";
import { findExerciseSchemaIssues } from "../lib/exercise-schema.ts";
import {
  applyExerciseFilters,
  initialExerciseFilters,
} from "../lib/exercise-filter.ts";

/**
 * Test du catalogue réellement publié (et non de fixtures) : il échoue si un
 * PDF annoncé manque, n'est pas un PDF, ou si une métadonnée sort du schéma.
 * Les chemins sont résolus depuis la racine du projet, comme au build.
 */
const publicDirectory = join(process.cwd(), "public");
const toFilePath = (href: string) => join(publicDirectory, href);

const diskProbe: DocumentProbe = {
  isFile(path) {
    try {
      return statSync(path).isFile();
    } catch {
      return false;
    }
  },
  readHead(path, length) {
    let descriptor: number | undefined;
    try {
      descriptor = openSync(path, "r");
      const buffer = Buffer.alloc(length);
      const read = readSync(descriptor, buffer, 0, length, 0);
      return buffer.subarray(0, read).toString("latin1");
    } catch {
      return null;
    } finally {
      if (descriptor !== undefined) closeSync(descriptor);
    }
  },
};

const taxonomy = {
  mathCategories,
  physicsChapters: physicsChapterTitles,
  competitions: exerciseCompetitions,
  mathParts,
  physicsParts,
  physicsChapterParts,
};

const exercisePath =
  /^\/documents\/exercices\/(?:maths\/(?:analyse|algebre)|physique\/(?:mecanique|optique|signaux))\/[a-z0-9-]+\.pdf$/;

/** Les 16 fiches ajoutées lors de l'intégration des recueils. */
const integratedExerciseIds = [
  "maths-algebre-ccinp-recueil-espaces-euclidiens",
  "maths-algebre-ccinp-recueil-reduction-positivite",
  "maths-algebre-reduction-endomorphismes-ccinp-cnc",
  "maths-algebre-espaces-euclidiens-recueil-cpge",
  "maths-algebre-espaces-prehilbertiens-reels-ccinp",
  "maths-algebre-projecteurs-symetries-ccinp",
  "maths-analyse-series-entieres-ccinp",
  "maths-analyse-suites-series-fonctions-ccinp",
  "maths-analyse-integrales-generalisees-parametre-ccinp",
  "maths-analyse-equations-differentielles-lineaires-ccinp",
  "maths-algebre-hyperplans-differences-finies-ccinp",
  "physique-optique-modele-scalaire-ondes-lumineuses",
  "physique-mecanique-contact-solides-frottement",
  "physique-signaux-signaux-periodiques-filtrage",
  "physique-optique-interferences-n-ondes-reseau-talbot",
  "physique-mecanique-referentiels-non-galileens",
  "maths-analyse-probabilites-moments-variable-aleatoire",
  "maths-analyse-topologie-espaces-vectoriels-normes",
] as const;

describe("catalogue des exercices publiés", () => {
  test("au moins une ressource est publiée et le drapeau d'indexation suit", () => {
    assert.ok(exercises.length > 0);
    assert.equal(hasPublishedExercises, true);
  });

  test("les données respectent le schéma et la taxonomie existants", () => {
    assert.deepEqual(findExerciseSchemaIssues(exercises, taxonomy), []);
  });

  test("les identifiants sont uniques et les énoncés partagés restent distincts", () => {
    const ids = exercises.map((exercise) => exercise.id);
    assert.equal(new Set(ids).size, ids.length);

    // Un PDF multi-chapitres peut porter plusieurs fiches, mais deux fiches
    // partageant le même PDF doivent viser des chapitres différents.
    const byStatement = new Map<string, string[]>();
    for (const exercise of exercises) {
      const key = `${exercise.category}|${exercise.chapter ?? ""}`;
      const keys = byStatement.get(exercise.statement.href) ?? [];
      assert.ok(
        !keys.includes(key),
        `deux fiches partagent le même PDF et le même chapitre : ${exercise.statement.href} (${key})`,
      );
      keys.push(key);
      byStatement.set(exercise.statement.href, keys);
    }
  });

  test("chaque PDF annoncé existe sur le disque et porte la signature PDF", () => {
    assert.deepEqual(
      findExerciseDocumentIssues(exercises, { probe: diskProbe, toFilePath }),
      [],
    );
  });

  test("les fichiers sont rangés dans les dossiers maths/physique avec un href cohérent", () => {
    for (const exercise of exercises) {
      assert.match(exercise.statement.href, exercisePath);
      assert.equal(
        exercise.statement.fileName,
        exercise.statement.href.split("/").pop(),
      );

      if (exercise.correction) {
        assert.match(exercise.correction.href, exercisePath);
        assert.equal(
          exercise.correction.fileName,
          exercise.correction.href.split("/").pop(),
        );
      }
    }
  });

  test("chaque fiche est classée dans une matière et une partie cohérentes", () => {
    for (const exercise of exercises) {
      if (exercise.subject === "maths") {
        assert.ok(mathCategories.includes(exercise.category));
        assert.equal(exercise.part, exercise.category);
      } else {
        assert.ok(physicsChapterTitles.includes(exercise.category));
        assert.ok(physicsParts.includes(exercise.part));
        assert.equal(exercise.part, physicsChapterParts[exercise.category]);
      }
    }
  });

  test("les années publiées sont des entiers plausibles et non contradictoires", () => {
    for (const exercise of exercises) {
      assert.ok(
        !(exercise.year !== undefined && exercise.years !== undefined),
        `« ${exercise.id} » utilise à la fois year et years`,
      );
      const years =
        exercise.years ?? (exercise.year !== undefined ? [exercise.year] : []);
      for (const year of years) {
        assert.ok(Number.isInteger(year));
        assert.ok(year >= 1900 && year <= 2999);
      }
      assert.equal(new Set(years).size, years.length);
    }
  });

  test("les concours multiples incluent toujours le concours principal", () => {
    for (const exercise of exercises) {
      if (!exercise.competitions) continue;
      assert.ok(exercise.competitions.includes(exercise.competition));
    }
  });

  test("aucune correction n'est annoncée sans fichier correspondant", () => {
    for (const exercise of exercises) {
      if (!exercise.correction) continue;
      assert.ok(diskProbe.isFile(toFilePath(exercise.correction.href)));
    }
  });

  test("la recherche « Laplace » retrouve la fiche CNC 2017", () => {
    const cnc = "maths-analyse-cnc-maths1-mp-2017";
    for (const query of ["laplace", "Laplace", "transformée", "transformee"]) {
      const found = applyExerciseFilters(exercises, {
        ...initialExerciseFilters,
        query,
      });
      assert.ok(
        found.some((exercise) => exercise.id === cnc),
        `« ${query} » devrait renvoyer ${cnc}`,
      );
    }
  });

  test("la nature documentaire est explicite pour chaque fiche", () => {
    const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));

    const fiche1 = byId.get("maths-analyse-ccinp-suites-series-fonctions");
    assert.ok(fiche1);
    assert.match(fiche1.statementNote ?? "", /indications/i);
    assert.match(fiche1.statementNote ?? "", /solutions condensées/i);

    for (const id of [
      "maths-analyse-ccinp-suites-series-fonctions",
      "maths-analyse-ccinp-series-entieres-integrales",
    ]) {
      const exercise = byId.get(id);
      assert.ok(exercise);
      assert.equal(correctionLocation(exercise), "separate");
    }

    for (const id of [
      "maths-analyse-recueil-ccinp-mp",
      "maths-analyse-cnc-maths1-mp-2017",
      "maths-analyse-ccinp-annales-extraits",
    ]) {
      const exercise = byId.get(id);
      assert.ok(exercise);
      assert.equal(correctionLocation(exercise), "included");
    }
  });

  test("les 18 fiches intégrées sont publiées sans remplacer les 5 fiches historiques", () => {
    const ids = new Set(exercises.map((exercise) => exercise.id));
    for (const id of integratedExerciseIds) {
      assert.ok(ids.has(id), `fiche intégrée absente : ${id}`);
    }
    assert.equal(exercises.length, 23);
  });

  test("les 5 fiches historiques restent mono-concours et filtrables", () => {
    const historicalIds = [
      "maths-analyse-ccinp-suites-series-fonctions",
      "maths-analyse-ccinp-series-entieres-integrales",
      "maths-analyse-recueil-ccinp-mp",
      "maths-analyse-cnc-maths1-mp-2017",
      "maths-analyse-ccinp-annales-extraits",
    ];
    for (const id of historicalIds) {
      const exercise = exercises.find((item) => item.id === id);
      assert.ok(exercise, `fiche historique absente : ${id}`);
      assert.equal(
        exercise.competitions,
        undefined,
        `« ${id} » ne doit pas porter de concours secondaire`,
      );
      const found = applyExerciseFilters(exercises, {
        ...initialExerciseFilters,
        competition: exercise.competition,
      });
      assert.ok(
        found.some((item) => item.id === id),
        `« ${id} » doit rester trouvable par son concours ${exercise.competition}`,
      );
    }
  });

  test("les fiches multi-concours sont trouvables par chacun de leurs concours", () => {
    const expected: Record<string, string[]> = {
      "maths-algebre-reduction-endomorphismes-ccinp-cnc": ["CCINP", "CNC"],
      "maths-algebre-espaces-euclidiens-recueil-cpge": ["CCINP", "CNC"],
      "physique-optique-modele-scalaire-ondes-lumineuses": ["CCINP", "CCP"],
    };
    for (const [id, competitions] of Object.entries(expected)) {
      const exercise = exercises.find((item) => item.id === id);
      assert.ok(exercise, `fiche multi-concours absente : ${id}`);
      assert.deepEqual(exercise.competitions, competitions);
      assert.equal(new Set(exercise.competitions).size, competitions.length);
      for (const competition of competitions) {
        const found = applyExerciseFilters(exercises, {
          ...initialExerciseFilters,
          competition,
        });
        assert.ok(
          found.some((item) => item.id === id),
          `« ${id} » doit être trouvable par ${competition}`,
        );
      }
    }
  });

  test("les recoupements de contenu sont signalés dans les descriptions", () => {
    const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    for (const id of [
      "maths-algebre-ccinp-recueil-espaces-euclidiens",
      "maths-algebre-ccinp-recueil-reduction-positivite",
      "maths-algebre-reduction-endomorphismes-ccinp-cnc",
      "maths-algebre-espaces-euclidiens-recueil-cpge",
      "maths-algebre-espaces-prehilbertiens-reels-ccinp",
    ]) {
      const exercise = byId.get(id);
      assert.ok(exercise);
      assert.match(
        exercise.description ?? "",
        /doublon|recoupement/i,
        `recoupement non signalé pour ${id}`,
      );
    }
  });

  test("le problème 2 du recueil doc01 reste dans une seule fiche", () => {
    const exercise = exercises.find(
      (item) => item.id === "maths-algebre-ccinp-recueil-reduction-positivite",
    );
    assert.ok(exercise);
    assert.equal(exercise.chapter, "Réduction des endomorphismes");
    assert.match(exercise.description ?? "", /partie A/i);
    assert.match(exercise.description ?? "", /partie B/i);
  });

  test("doc12 est classé en Interférences à N ondes et en Signaux périodiques", () => {
    const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const nOndes = byId.get("physique-optique-interferences-n-ondes-reseau-talbot");
    assert.ok(nOndes);
    assert.equal(nOndes.category, "10 Interférences à N ondes");
    assert.equal(nOndes.year, 2024);

    const signaux = byId.get("physique-signaux-signaux-periodiques-filtrage");
    assert.ok(signaux);
    assert.equal(signaux.category, "04 Signaux périodiques et filtrage");
    assert.deepEqual(signaux.years, [2020, 2025]);
    assert.match(signaux.description ?? "", /hors périodique strict/i);
  });

  test("doc13 et doc08 sont associés comme énoncé et corrigé séparés", () => {
    const exercise = exercises.find(
      (item) => item.id === "physique-mecanique-referentiels-non-galileens",
    );
    assert.ok(exercise);
    assert.equal(correctionLocation(exercise), "separate");
    assert.match(exercise.statement.fileName, /enonces/);
    assert.match(exercise.correction?.fileName ?? "", /corriges/);
  });
});
