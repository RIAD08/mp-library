import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("Phase 2.40 : destination CCP unique, plus d'entrée Concours", () => {
  test("aucune entrée Concours dans le bandeau supérieur (desktop + mobile) ; CCP énoncés et corrigés présent", () => {
    const header = read("components/SiteHeader.tsx");
    assert.doesNotMatch(header, /href:\s*"\/concours"/);
    // Libellé « CCP Maths » depuis l'intégration PC (section dédiée séparée).
    assert.match(header, /href:\s*"\/ccp-enonces-corriges",\s*label:\s*"CCP Maths"/);
    assert.match(header, /href:\s*"\/ccp-physique-pc",\s*label:\s*"Physique PC"/);
    assert.match(header, /href:\s*"\/exercices",\s*label:\s*"Exercices"/);
  });

  test("aucune entrée Concours dans la barre latérale ; CCP Maths et CCP Physique PC présents", () => {
    const sidebar = read("components/Sidebar.tsx");
    assert.doesNotMatch(sidebar, /href:\s*"\/concours"/);
    assert.match(sidebar, /href:\s*"\/ccp-enonces-corriges",\s*label:\s*"CCP Maths"/);
    assert.match(sidebar, /href:\s*"\/ccp-physique-pc",\s*label:\s*"CCP Physique PC"/);
    assert.match(sidebar, /href:\s*"\/exercices",\s*label:\s*"Exercices"/);
  });

  test("/concours redirige définitivement vers la page CCP unique", () => {
    const page = read("app/concours/page.tsx");
    assert.match(page, /permanentRedirect\("\/ccp-enonces-corriges"\)/);
  });

  test("/exercices ne contient pas les annales CCP et lie vers la page CCP", () => {
    const page = read("app/exercices/page.tsx");
    assert.doesNotMatch(page, /ccpSessions|annales-ccp/);
    assert.match(page, /href="\/ccp-enonces-corriges"/);
    assert.match(page, /Exercices par chapitre/);
  });

  test("la route /ccp-enonces-corriges (2025-2026) est conservée", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    assert.match(page, /year:\s*2025/);
    assert.match(page, /year:\s*2026/);
    assert.match(page, /Session \{year\}/);
    assert.match(page, /concours-commun-inp\.fr/);
  });
});

describe("Phase 2.40 : sessions CCP 2000-2024 fusionnées dans la page CCP", () => {
  test("la page CCP expose toutes les sessions en ordre ascendant (ancres par session/document)", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    assert.match(page, /CCP énoncés et corrigés/);
    assert.match(page, /ccpSessions\.map/);
    assert.match(page, /id=\{`session-\$\{session\.year\}`\}/);
    assert.match(page, /id=\{`ccp-\$\{session\.year\}-\$\{subject\.id\}-enonce`\}/);
    assert.match(page, /CCP_2025_M1_Corrige_Complet\.pdf/);
    assert.match(page, /CCP_2026_M2_Corrige_Complet\.pdf/);
  });

  test("100 documents : 25 ans (2000-2024) × (M1+M2) × (énoncé+corrigé), 657 pages, corrigés en PDF directs externes vérifiés (Phase 2.57)", async () => {
    const { ccpSessions } = await import("../data/ccp-sessions.ts");
    assert.equal(ccpSessions.length, 25);
    let totalPages = 0;
    let count = 0;
    let mfDirect = 0;
    let alloDirect = 0;
    for (let i = 0; i < ccpSessions.length; i += 1) {
      const session = ccpSessions[i];
      assert.equal(session.year, 2000 + i);
      assert.equal(session.subjects.length, 2);
      assert.equal(session.subjects[0].id, "maths1");
      assert.equal(session.subjects[1].id, "maths2");
      for (const subject of session.subjects) {
        count += 1;
        totalPages += subject.enonce.pages;
        assert.match(subject.enonce.href, /^https:\/\/www\.concours-commun-inp\.fr\//);
        assert.doesNotMatch(subject.enonce.href, /\/documents\/ccp\/annales\//);
        count += 1;
        totalPages += subject.corrige.pages;
        // Phase 2.57 : href = PDF direct chez l'auteur (jamais une copie hébergée),
        // landingHref = page de l'auteur, sourceName attribue la source.
        assert.match(
          subject.corrige.href,
          /^https:\/\/(maths-france\.fr\/wp-content\/uploads\/[^"]+_corrige\.pdf|www\.alloschool\.com\/assets\/documents\/course-236\/[^"]+-corrige\.pdf)$/,
        );
        assert.doesNotMatch(subject.corrige.href, /\/documents\/ccp\/annales\//);
        assert.ok(subject.corrige.landingHref, "landingHref auteur requis");
        assert.notEqual(subject.corrige.landingHref, subject.corrige.href);
        if (subject.corrige.sourceName === "Maths-France") {
          mfDirect += 1;
          assert.match(subject.corrige.landingHref!, /^https:\/\/maths-france\.fr\/math-spe\/problemes\/ccinp\//);
        } else {
          assert.equal(subject.corrige.sourceName, "AlloSchool");
          alloDirect += 1;
          assert.match(subject.corrige.landingHref!, /^https:\/\/www\.alloschool\.com\/element\/\d+$/);
        }
      }
    }
    assert.equal(count, 100);
    assert.equal(totalPages, 657);
    assert.equal(mfDirect, 42);
    assert.equal(alloDirect, 8);
  });

  test("Phase 2.57 : bouton PDF direct chez l'auteur + lien Page de l'auteur, badges secondaires", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    assert.match(page, /Télécharger le PDF chez l&apos;auteur/);
    assert.match(page, /Page de l&apos;auteur/);
    assert.match(page, /CORRIGÉ SECONDAIRE — PDF CHEZ/);
    assert.match(page, /MP Library n'héberge aucune copie/);
    // Les brouillons 2025 restent étiquetés non vérifiés.
    assert.match(page, /BROUILLON NON VÉRIFIÉ/);
    assert.match(page, /CORRIGÉ ORIGINAL MP LIBRARY — NON VÉRIFIÉ/);
  });

  test("aucune copie locale des annales 2000-2024 dans public/ (archive privée hors déploiement)", () => {
    assert.throws(() => statSync(join(root, "public/documents/ccp/annales")));
  });

  test("les anciens PDF agrégés ne sont plus exposés publiquement", () => {
    assert.throws(() =>
      statSync(join(root, "public/documents/ccp/annales-2004-2024")),
    );
    const sessionsData = read("data/ccp-sessions.ts");
    assert.doesNotMatch(sessionsData, /CCP_MP_MATHS_[12]_(ENONCES|CORRIGES)_2004-2024/);
  });

  test("les corrigés sont explicitement secondaires non officiels", () => {
    const page = read("app/ccp-enonces-corriges/page.tsx");
    const data = read("data/ccp-sessions.ts");
    assert.match(data, /Corrigés secondaires non officiels/);
    assert.match(page, /CORRIGÉ SECONDAIRE — PDF CHEZ/);
    assert.doesNotMatch(page, /CORRIGÉ SECONDAIRE OFFICIEL/);
  });

  test("recherche globale : les sessions sont trouvables par année/matière/nature", async () => {
    const { filterSearchResources, searchResources } = await import(
      "../data/search-index.ts"
    );
    const annales = filterSearchResources(searchResources, { type: "annale" });
    // 100 annales Maths (2000-2024) + 42 énoncés Physique PC (2000-2026).
    assert.equal(annales.length, 142);
    const one = filterSearchResources(searchResources, {
      query: "ccp 2024 mathematiques 1 enonce",
      subject: "maths",
      type: "annale",
    });
    assert.ok(one.length >= 1);
    // Les résultats CCP pointent vers la page CCP unique (ancre document),
    // le téléchargement direct vise le PDF de la session.
    assert.ok(one.some((r) => r.href === "/ccp-enonces-corriges#ccp-2024-maths1-enonce"));
    assert.ok(
      one.some((r) => r.downloadHref?.startsWith("https://www.concours-commun-inp.fr/")),
    );
  });
});
