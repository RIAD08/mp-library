import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("homepage Phase 1 - concours alignment", () => {
  const page = read("app/page.tsx");
  const placeholders = read("data/placeholders.ts");

  test("catalogue exposes CNC, CCINP, CCP with factual destinations", () => {
    for (const id of ["CNC", "CCINP", "CCP"]) {
      assert.match(placeholders, new RegExp(`id:\\s*"${id}"`));
    }
    assert.match(placeholders, /href:\s*"\/exercices"/);
    assert.match(placeholders, /href:\s*"\/ccp-enonces-corriges"/);
  });

  test("homepage renders concours cards from catalogue data with valid links", () => {
    assert.match(page, /contests\.map\(/);
    assert.match(page, /href=\{contest\.href\}/);
    assert.match(page, /contest\.label/);
    assert.match(page, /contest\.fullLabel/);
    assert.match(page, /contest\.description/);
    assert.match(page, /Voir les ressources/);
  });
});

describe("homepage Phase 2 - dynamic maths document count", () => {
  const page = read("app/page.tsx");
  const placeholders = read("data/placeholders.ts");

  test("uses authoritative maths document count helper", () => {
    assert.match(page, /getAvailableMathsDocumentCount\(\)/);
    assert.match(page, /mathsDocumentLabel/);
    assert.match(page, /\{mathsDocumentLabel\}/);
    assert.match(placeholders, /export function getAvailableMathsDocumentCount\(\)/);
  });

  test("does not hardcode maths document count on homepage", () => {
    assert.doesNotMatch(page, /\b5 documents?\s+r[ée]els?\s+disponibles?\b/i);
    assert.doesNotMatch(page, /\b13 documents?\s+(r[ée]els?\s+)?disponibles?\b/i);
  });

  test("handles zero/singular/plural label behavior", () => {
    assert.match(page, /Aucun document disponible/);
    assert.match(page, /document\$\{mathsDocumentCount > 1 \? "s" : ""\} disponible\$\{mathsDocumentCount > 1 \? "s" : ""\}/);
  });
});
