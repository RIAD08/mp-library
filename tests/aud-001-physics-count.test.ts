import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

import { physiqueCourses } from "../data/physique-courses.ts";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

const activeFiles = [
  "app/page.tsx",
  "app/physique/page.tsx",
  "components/SiteFooter.tsx",
  "components/SubjectLibrary.tsx",
  "components/SubjectPage.tsx",
  "lib/seo.ts",
  "README.md",
];

describe("AUD-001 - physics course count is not hardcoded in active UI/SEO", () => {
  test("authoritative physics catalogue has a positive course count", () => {
    assert.ok(physiqueCourses.length > 0);
    assert.equal(new Set(physiqueCourses.map((c) => c.fileName)).size, physiqueCourses.length);
  });

  test("active UI/SEO/docs do not contain stale hardcoded '27 cours'", () => {
    for (const file of activeFiles) {
      const content = read(file);
      assert.doesNotMatch(
        content,
        /\b27\s+cours\b/i,
        `${file} should not hardcode "27 cours"`,
      );
    }
  });

  // Reconciliation 2.44: l'implementation locale approuvee derive les comptes
  // de la source centralisee getLibraryCounts() (catalogue physique inclus),
  // plutot que de l'identifiant `physiqueCourseCount` distant. L'intention
  // AUD-001 (aucun litteral "27 cours", compte dynamique) est conservee.
  test("homepage derives physics count from authoritative catalogue", () => {
    const page = read("app/page.tsx");
    assert.match(page, /getLibraryCounts\(\)/);
    assert.match(page, /counts\.physique\.cours/);
    assert.doesNotMatch(page, /\b27\s+cours\b/i);
  });

  test("physics page metadata derives count from authoritative catalogue", () => {
    const page = read("app/physique/page.tsx");
    assert.doesNotMatch(page, /\b27\s+cours\b/i);
    assert.match(page, /SubjectPage subject="physique"/);
  });

  test("subject page and library use dynamic totals, not stale literals", () => {
    const subjectPage = read("components/SubjectPage.tsx");
    const subjectLibrary = read("components/SubjectLibrary.tsx");
    assert.match(subjectPage, /getLibraryCounts\(\)/);
    assert.match(subjectPage, /counts\.physique\.cours/);
    assert.match(subjectLibrary, /documentCount|countLabel/);
    assert.doesNotMatch(subjectLibrary, /afficher les 27 cours/);
    assert.doesNotMatch(subjectLibrary, /\b27\s+cours\b/);
  });

  test("default SEO description is count-agnostic for physics", () => {
    const seo = read("lib/seo.ts");
    assert.doesNotMatch(seo, /\b\d+\s+cours de physique\b/i);
    assert.match(seo, /cours de physique/);
  });
});
