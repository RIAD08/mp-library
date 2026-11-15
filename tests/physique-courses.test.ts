import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

import {
  physiqueCourses,
  physiqueCourseTitles,
  titleFromPhysiqueFile,
} from "../data/physique-courses.ts";

const publicDir = join(process.cwd(), "public");

describe("catalogue des cours de physique", () => {
  test("27 cours, titres uniques et non vides", () => {
    assert.equal(physiqueCourses.length, 27);
    assert.equal(physiqueCourseTitles.length, 27);
    assert.equal(new Set(physiqueCourseTitles).size, 27);
    for (const title of physiqueCourseTitles) {
      assert.ok(title.trim().length > 0);
      assert.ok(!title.endsWith(".pdf"));
    }
  });

  test("chaque titre est rattaché au fichier de son numéro de chapitre", () => {
    for (const course of physiqueCourses) {
      const derived = titleFromPhysiqueFile(course.fileName);
      const chapterNumber = derived.slice(0, 2);
      assert.match(chapterNumber, /^\d{2}$/);
      assert.ok(
        course.title.startsWith(`${chapterNumber} `),
        `titre mal rattaché : « ${course.title} » pour « ${course.fileName} »`,
      );
      assert.match(course.href, /^\/documents\/physique\/[^\s]+\.pdf$/);
    }
    assert.equal(
      new Set(physiqueCourses.map((course) => course.fileName)).size,
      physiqueCourses.length,
      "deux cours partagent le même fichier PDF",
    );
  });

  test("les 27 PDF référencés existent et sont de vrais PDF", () => {
    for (const course of physiqueCourses) {
      const path = join(publicDir, course.href);
      assert.ok(existsSync(path), `PDF manquant : ${course.href}`);
      const head = readFileSync(path).subarray(0, 1024).toString("latin1");
      assert.ok(
        head.includes("%PDF-"),
        `signature PDF absente : ${course.href}`,
      );
    }
  });
});
