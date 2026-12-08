import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  chapterPath,
  chapterProfiles,
  chapterSlug,
  getChapterProfileBySlug,
} from "../data/chapter-profiles.ts";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Phase 2.49 : pages chapitres indexables", () => {
  test("45 profils avec slugs uniques et chemins stables", () => {
    assert.equal(chapterProfiles.length, 45);
    const slugs = chapterProfiles.map(chapterSlug);
    assert.equal(new Set(slugs).size, 45);
    for (const profile of chapterProfiles) {
      assert.match(chapterPath(profile), /^\/chapitres\/(maths|physique)-\d{2}-[a-z0-9-]+$/);
      assert.equal(getChapterProfileBySlug(chapterSlug(profile))?.id, profile.id);
      assert.ok(profile.essential.href, `essentiel manquant pour ${profile.id}`);
      assert.equal(profile.prerequisites, null);
    }
  });

  test("sitemap inclut les 45 chapitres via chapterProfiles", () => {
    const sitemap = read("app/sitemap.ts");
    assert.match(sitemap, /chapterProfiles\.map/);
    assert.match(sitemap, /chapterPath\(profile\)/);
  });

  test("page chapitre : métadonnées générées, contenu honnête, aucun prérequis inventé", () => {
    const page = read("app/chapitres/[slug]/page.tsx");
    assert.match(page, /generateStaticParams/);
    assert.match(page, /generateMetadata/);
    assert.match(page, /Non disponible/);
    assert.match(page, /notFound\(\)/);
    assert.match(page, /aucun prérequis officiel vérifié/i);
  });

  test("cartographie lie chaque chapitre vers sa fiche", () => {
    const map = read("components/CurriculumMap.tsx");
    assert.match(map, /chapterPath\(selected\.profile\)/);
    assert.match(map, /Fiche complète du chapitre/);
  });
});
