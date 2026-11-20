import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { assembleReport } from "../../scripts/report/assemble.ts";
import { escapeHtml, renderHtml, renderMarkdown, subjectFor } from "../../scripts/report/render.ts";
import type { Check, CheckStatus, SectionId } from "../../scripts/report/types.ts";

const SECTIONS: SectionId[] = [
  "site",
  "pdf",
  "vercel",
  "github",
  "uptimerobot",
  "neon",
  "feedback",
  "perf",
];

let counter = 0;

function check(status: CheckStatus, overrides: Partial<Check> = {}): Check {
  counter += 1;
  return {
    id: `render-${counter}`,
    label: "Contrôle",
    status,
    evidence: "verified",
    detail: "Tout va bien",
    ...overrides,
  };
}

function buildReport(detail = "Tout va bien"): ReturnType<typeof assembleReport> {
  return assembleReport({
    startedAt: new Date("2026-11-19T06:00:00.000Z"),
    mode: "daily",
    target: "https://mp-library-riad08.vercel.app",
    sections: SECTIONS.map((id) => ({
      id,
      title: id,
      checks: [check("OK", { detail })],
    })),
    facts: { pages_ok: 4, pages_total: 4, ttfb_median_ms: 120 },
    durationMs: 3_400,
  });
}

describe("rendu : échappement", () => {
  test("échappe les caractères HTML", () => {
    assert.equal(
      escapeHtml(`<script>alert("x")</script> & 'test'`),
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;",
    );
  });

  test("aucun HTML brut venant d'une source externe n'est injecté", () => {
    const html = renderHtml(
      buildReport(`Titre <img src=x onerror="alert(1)"> et <script>alert(2)</script>`),
    );

    assert.ok(!html.includes("<img src=x"));
    assert.ok(!html.includes("<script>alert(2)"));
    assert.ok(html.includes("&lt;img src=x"));
    assert.ok(html.includes("&lt;script&gt;alert(2)"));
  });
});

describe("rendu : objet du message", () => {
  test("respecte le format demandé", () => {
    const report = buildReport();
    assert.equal(subjectFor(report), "[MP LIBRARY] Rapport quotidien — 2026-11-19 — OK");
  });

  test("le statut global apparaît dans l'objet", () => {
    const report = assembleReport({
      startedAt: new Date("2026-11-19T06:00:00.000Z"),
      mode: "daily",
      target: "https://mp-library-riad08.vercel.app",
      sections: SECTIONS.map((id) => ({
        id,
        title: id,
        checks: [check(id === "site" ? "CRITICAL" : "OK")],
      })),
      facts: {},
      durationMs: 100,
    });
    assert.equal(subjectFor(report), "[MP LIBRARY] Rapport quotidien — 2026-11-19 — CRITICAL");
  });
});

describe("rendu : markdown", () => {
  test("contient les 13 parties et le mode", () => {
    const markdown = renderMarkdown(buildReport());
    for (let index = 1; index <= 13; index += 1) {
      assert.match(markdown, new RegExp(`(^|\\n)(${index}\\.|## ${index}\\.)`, "m"));
    }
    assert.ok(markdown.includes("MP Library — Rapport quotidien — 2026-11-19"));
    assert.ok(markdown.includes("Statut global : OK"));
    assert.ok(markdown.includes("Aucun incident détecté."));
    assert.ok(markdown.includes("Aucune action corrective immédiate"));
    assert.ok(markdown.includes("Africa/Casablanca"));
  });

  test("affiche une section manquante comme indisponible", () => {
    const report = assembleReport({
      startedAt: new Date("2026-11-19T06:00:00.000Z"),
      mode: "daily",
      target: "https://mp-library-riad08.vercel.app",
      sections: [
        {
          id: "site",
          title: "Disponibilité du site",
          checks: [check("OK")],
        },
      ],
      facts: {},
      durationMs: 50,
    });

    const markdown = renderMarkdown(report);
    assert.ok(markdown.includes("Collecteur indisponible"));
    assert.ok(markdown.includes("BLOQUÉ"));
    assert.ok(markdown.includes("Statut global : BLOCKED"));
  });

  test("signale le mode test", () => {
    const report = assembleReport({
      startedAt: new Date("2026-11-19T06:00:00.000Z"),
      mode: "test",
      target: "https://mp-library-riad08.vercel.app",
      sections: SECTIONS.map((id) => ({ id, title: id, checks: [check("OK")] })),
      facts: {},
      durationMs: 50,
    });

    assert.ok(renderMarkdown(report).includes("Mode test"));
    assert.ok(renderHtml(report).includes("Mode test manuel"));
  });
});

describe("rendu : HTML", () => {
  test("reste autonome et lisible", () => {
    const html = renderHtml(buildReport());
    assert.ok(html.startsWith("<!doctype html>"));
    assert.ok(html.includes('lang="fr"'));
    assert.ok(html.includes("Rapport quotidien — 2026-11-19"));
    assert.ok(html.includes("1. Résumé exécutif"));
    assert.ok(html.includes("13. Trois prochaines priorités"));
    assert.ok(html.includes("Limites et sources indisponibles"));
    assert.ok(html.trimEnd().endsWith("</html>"));
  });

  test("affiche les compteurs de statut", () => {
    const html = renderHtml(buildReport());
    assert.ok(html.includes("OK : 8"));
  });

  test("les champs de source sont libellés", () => {
    const report = assembleReport({
      startedAt: new Date("2026-11-19T06:00:00.000Z"),
      mode: "daily",
      target: "https://mp-library-riad08.vercel.app",
      sections: SECTIONS.map((id) => ({
        id,
        title: id,
        checks: [
          check(id === "github" ? "BLOCKED" : "OK", {
            evidence: id === "github" ? "unavailable" : "verified",
            detail: "Source indisponible",
          }),
        ],
      })),
      facts: {},
      durationMs: 50,
    });

    const html = renderHtml(report);
    assert.ok(html.includes("indisponible"));
    assert.ok(html.includes("BLOQUÉ"));
  });
});
