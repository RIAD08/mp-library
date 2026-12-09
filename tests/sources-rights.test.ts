import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Phase 2.51 : page Sources et droits", () => {
  test("la page /sources existe, est factuelle et neutre", () => {
    assert.ok(existsSync(join(root, "app/sources/page.tsx")));
    const page = read("app/sources/page.tsx");
    assert.match(page, /Sources, provenance et droits/);
    assert.match(page, /Tout-en-un/);
    assert.match(page, /ne constitue pas un avis juridique/);
    assert.match(page, /\/ccp-enonces-corriges/);
    assert.doesNotMatch(page, /licence libre|partenariat officiel|affilié au CCINP/i);
  });

  test("footer et sitemap référencent la page sources", () => {
    assert.match(read("components/SiteFooter.tsx"), /href="\/sources"/);
    assert.match(read("app/sitemap.ts"), /\/sources/);
  });

  test("les fiches chapitres attribuent la source des essentiels", () => {
    const page = read("app/chapitres/[slug]/page.tsx");
    assert.match(page, /Mathématiques MP-MP\*\. Tout-en-un/);
    assert.match(page, /Physique\. Tout-en-un MP\/MP\*/);
    assert.match(page, /href="\/sources"/);
  });
});
