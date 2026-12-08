import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("AUD-002 - CCP clarification deduplication", () => {
  test("keeps a single re-derivation/visual-inspection limitation bullet in limits section", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    // Reconciliation 2.44: formulation locale adaptee — une seule mention
    // dans la section Limites (les notes par document la repetent a juste titre).
    const limitsSection = page.slice(page.indexOf("Limites et avertissements"));
    const matches = limitsSection.match(/Re-dérivation indépendante complète non effectuée/g) ?? [];
    assert.equal(matches.length, 1);
    assert.match(page, /Limites et avertissements/);
  });

  test("preserves transparency and non-official meaning", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    assert.match(page, /non officiel/i);
    assert.match(page, /affiliée\/validée par CCINP/i);
    assert.match(page, /Énoncés.*liens officiels CCINP uniquement/);
  });
});

describe("AUD-008 - custom app state pages", () => {
  test("not-found page exists and provides navigation", () => {
    const file = "app/not-found.tsx";
    assert.ok(existsSync(join(process.cwd(), file)));
    const content = read(file);
    assert.match(content, /Page introuvable/);
    assert.match(content, /Retour à l&apos;accueil|Retour à l'accueil/);
    assert.match(content, /href="\/"/);
  });

  test("error page is a client component with retry and no internal details leak", () => {
    const file = "app/error.tsx";
    assert.ok(existsSync(join(process.cwd(), file)));
    const content = read(file);
    assert.match(content, /"use client"/);
    assert.match(content, /\breset\b/);
    assert.match(content, /Réessayer/);
    assert.doesNotMatch(content, /error\.stack|error\.message/);
  });

  test("loading page is subtle and respects reduced motion", () => {
    const file = "app/loading.tsx";
    assert.ok(existsSync(join(process.cwd(), file)));
    const content = read(file);
    assert.match(content, /aria-busy="true"/);
    assert.match(content, /motion-safe:animate-pulse/);
    assert.match(content, /Chargement du contenu/);
  });
});


