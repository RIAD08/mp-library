import assert from "node:assert/strict";
import { closeSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

import {
  exerciseCompetitions,
  exercises,
  hasPublishedExercises,
  mathCategories,
  physicsChapterTitles,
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
};

const analysisPath = /^\/documents\/exercices\/maths\/analyse\/[a-z0-9-]+\.pdf$/;

describe("catalogue des exercices publiés", () => {
  test("au moins une ressource est publiée et le drapeau d'indexation suit", () => {
    assert.ok(exercises.length > 0);
    assert.equal(hasPublishedExercises, true);
  });

  test("les données respectent le schéma et la taxonomie existants", () => {
    assert.deepEqual(findExerciseSchemaIssues(exercises, taxonomy), []);
  });

  test("les identifiants et les énoncés ne sont jamais dupliqués", () => {
    const ids = exercises.map((exercise) => exercise.id);
    assert.equal(new Set(ids).size, ids.length);

    const statements = exercises.map((exercise) => exercise.statement.href);
    assert.equal(new Set(statements).size, statements.length);
  });

  test("chaque PDF annoncé existe sur le disque et porte la signature PDF", () => {
    assert.deepEqual(
      findExerciseDocumentIssues(exercises, { probe: diskProbe, toFilePath }),
      [],
    );
  });

  test("les fichiers sont rangés sous maths/analyse avec un href cohérent", () => {
    for (const exercise of exercises) {
      assert.match(exercise.statement.href, analysisPath);
      assert.equal(
        exercise.statement.fileName,
        exercise.statement.href.split("/").pop(),
      );

      if (exercise.correction) {
        assert.match(exercise.correction.href, analysisPath);
        assert.equal(
          exercise.correction.fileName,
          exercise.correction.href.split("/").pop(),
        );
      }
    }
  });

  test("la banque publiée est entièrement classée Maths / Analyse", () => {
    for (const exercise of exercises) {
      assert.equal(exercise.subject, "maths");
      assert.equal(exercise.category, "Analyse");
    }
  });

  test("les années publiées sont des entiers plausibles", () => {
    for (const exercise of exercises) {
      if (exercise.year === undefined) continue;
      assert.ok(Number.isInteger(exercise.year));
      assert.ok(exercise.year >= 1900 && exercise.year <= 2999);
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
});
