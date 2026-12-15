import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Visibilité SEO/IA : directives robots pour les bots de recherche IA", () => {
  test("jetons de recherche IA explicites (OpenAI, Anthropic, Perplexity, Apple) + moteurs classiques", () => {
    const robots = read("app/robots.ts");
    for (const ua of [
      "OAI-SearchBot",
      "ChatGPT-User",
      "Claude-SearchBot",
      "Claude-User",
      "PerplexityBot",
      "Applebot",
      "Googlebot",
      "Bingbot",
    ]) {
      assert.match(robots, new RegExp(ua), `jeton manquant : ${ua}`);
    }
    // Un groupe nommé remplace "*" : /api/ doit y être redisallow explicite.
    assert.match(robots, /disallow:\s*"\/api\/"/);
    // Aucun blocage d'entraînement ajouté silencieusement (politique inchangée).
    assert.doesNotMatch(robots, /userAgent:\s*\[[^\]]*"GPTBot"/);
    assert.doesNotMatch(robots, /userAgent:\s*\[[^\]]*"ClaudeBot"/);
  });
});

describe("Visibilité SEO/IA : données structurées de contenu", () => {
  test("pages chapitres : LearningResource avec encodage PDF absolu", () => {
    const component = read("components/ChapterJsonLd.tsx");
    assert.match(component, /"@type":\s*"LearningResource"/);
    assert.match(component, /encodingFormat:\s*"application\/pdf"/);
    assert.match(component, /contentUrl/);
    const page = read("app/chapitres/[slug]/page.tsx");
    assert.match(page, /<ChapterJsonLd/);
    // HTML valide : plus de <section> imbriqués dans un <dl>.
    assert.doesNotMatch(page, /<dl[\s>]/);
    assert.match(page, /Organisation dans le catalogue/);
    assert.match(page, /Non disponible/);
  });

  test("page CCP : ItemList des 54 corrigés PDF directs", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    assert.match(page, /CcpCorrigesJsonLd/);
    assert.match(page, /"@type":\s*"ItemList"/);
    assert.match(page, /numberOfItems:\s*items\.length/);
  });

  test("pages matière : index des pages de chapitres liées en interne", () => {
    const subject = read("components/SubjectPage.tsx");
    assert.match(subject, /Pages dédiées par chapitre/);
    assert.match(subject, /chapterPath\(profile\)/);
  });
});

describe("Visibilité SEO/IA : llms.txt", () => {
  test("llms.txt existe, lie uniquement des URLs du sitemap canonique", async () => {
    const llmsPath = join(root, "public", "llms.txt");
    assert.ok(existsSync(llmsPath), "public/llms.txt manquant");
    const llms = readFileSync(llmsPath, "utf8");
    const urls = [...llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);
    assert.ok(urls.length >= 53, `llms.txt devrait lier au moins les 53 URLs du sitemap (vu ${urls.length})`);
    for (const u of urls) {
      assert.ok(u.startsWith("https://mp-library-omega.vercel.app"), `hôte non canonique : ${u}`);
    }
    // Ensemble attendu reconstruit depuis les données (app/sitemap.ts utilise
    // l'alias "@/", non résolvable par le chargeur de tests Node).
    const { chapterPath, chapterProfiles } = await import("../data/chapter-profiles.ts");
    const { hasPublishedExercises } = await import("../data/exercises.ts");
    const { hasPublishedPovResources } = await import("../data/pov.ts");
    const BASE = "https://mp-library-omega.vercel.app";
    const sitemapUrls = new Set<string>([
      BASE,
      `${BASE}/maths`,
      `${BASE}/physique`,
      ...(hasPublishedExercises ? [`${BASE}/exercices`] : []),
      ...(hasPublishedPovResources ? [`${BASE}/pov`] : []),
      `${BASE}/ccp-enonces-corriges`,
      `${BASE}/ccp-physique-pc`,
      `${BASE}/cartographie`,
      `${BASE}/sources`,
      ...chapterProfiles.map((p) => `${BASE}${chapterPath(p)}`),
    ]);
    assert.equal(sitemapUrls.size, 53);
    for (const u of urls) {
      assert.ok(sitemapUrls.has(u), `URL llms.txt hors sitemap : ${u}`);
    }
    // Statuts honnêtes : les brouillons 2025 sont signalés comme non vérifiés.
    assert.match(llms, /non vérifiés/);
    assert.match(llms, /secondaires non officiels/);
  });
});
