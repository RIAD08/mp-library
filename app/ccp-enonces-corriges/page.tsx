import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CCP 2025 & 2026 — Énoncés et corrigés MP",
  description:
    "Section CCINP/CCP MP Mathématiques 1 & 2 (2025-2026) : liens officiels vers les énoncés et corrigés originaux MP Library (non officiels), avec limites de vérification explicites.",
  path: "/ccp-enonces-corriges",
  index: true,
});

type Resource = {
  label: string;
  kind: "statement" | "correction";
  href: string;
  external?: boolean;
  status: string;
  note?: string;
};

type Subject = {
  year: 2025 | 2026;
  subject: "Mathématiques 1" | "Mathématiques 2";
  resources: Resource[];
  excluded?: { label: string; reason: string }[];
};

const subjects: Subject[] = [
  {
    year: 2025,
    subject: "Mathématiques 1",
    resources: [
      {
        label: "Énoncé officiel (CCINP)",
        kind: "statement",
        href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths1_2025.pdf?download=true",
        external: true,
        status: "SOURCE OFFICIELLE — LIEN EXTERNE",
        note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas le PDF de l'énoncé.",
      },
      {
        label: "Exercice 1 — Corrigé original (Q1–Q2)",
        kind: "correction",
        href: "/documents/ccp/2025/m1/CCP_2025_M1_Exercice_1_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Vérification indépendante (spot-check) : VERIFIED. Inspection visuelle PDF non réalisée.",
      },
      {
        label: "Exercice 2 — Corrigé original (Q3–Q4)",
        kind: "correction",
        href: "/documents/ccp/2025/m1/CCP_2025_M1_Exercice_2_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Vérification indépendante (spot-check) : VERIFIED. Inspection visuelle PDF non réalisée.",
      },
    ],
    excluded: [
      {
        label: "Corrigé complet / Corrigé Problème (Q5–Q12)",
        reason:
          "Exclus : Q11b contient une ambiguïté de formule source non confirmable visuellement (texte source illisible). Publication différée jusqu'à résolution.",
      },
    ],
  },
  {
    year: 2025,
    subject: "Mathématiques 2",
    resources: [
      {
        label: "Énoncé officiel (CCINP)",
        kind: "statement",
        href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths%202_2025.pdf?download=true",
        external: true,
        status: "SOURCE OFFICIELLE — LIEN EXTERNE",
        note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas le PDF de l'énoncé.",
      },
      {
        label: "Exercice 1 — Corrigé original (Q1–Q6)",
        kind: "correction",
        href: "/documents/ccp/2025/m2/CCP_2025_M2_Exercice_1_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Spot-check VERIFIED. Inspection visuelle PDF non réalisée.",
      },
      {
        label: "Exercice 2 — Corrigé original (Q7–Q12)",
        kind: "correction",
        href: "/documents/ccp/2025/m2/CCP_2025_M2_Exercice_2_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Spot-check VERIFIED. Inspection visuelle PDF non réalisée.",
      },
    ],
    excluded: [
      {
        label: "Corrigé complet / Corrigé Problème (Q13–Q25)",
        reason:
          "Exclus : Q23/Q24 (formes matricielles) et Q13/Q21 (notation/convention de signe) nécessitent confirmation visuelle de l'énoncé source. Publication différée jusqu'à résolution.",
      },
    ],
  },
  {
    year: 2026,
    subject: "Mathématiques 1",
    resources: [
      {
        label: "Énoncé officiel (CCINP)",
        kind: "statement",
        href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP1M1.pdf?download=true",
        external: true,
        status: "SOURCE OFFICIELLE — LIEN EXTERNE",
        note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas le PDF de l'énoncé.",
      },
      {
        label: "Corrigé complet — original (Q1–Q22)",
        kind: "correction",
        href: "/documents/ccp/2026/m1/CCP_2026_M1_Corrige_Complet.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Spot-check cohérent ; Q19/Q21 s'appuient sur des résultats admis par l'énoncé (signalé). Re-dérivation complète indépendante non effectuée. Inspection visuelle PDF non réalisée.",
      },
      {
        label: "Exercice I — Corrigé original (Q1–Q4)",
        kind: "correction",
        href: "/documents/ccp/2026/m1/CCP_2026_M1_Exercice_1_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "SQL : conventions NULL usuelles signalées. Inspection visuelle PDF non réalisée.",
      },
      {
        label: "Exercice II — Corrigé original (Q5–Q8)",
        kind: "correction",
        href: "/documents/ccp/2026/m1/CCP_2026_M1_Exercice_2_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      },
      {
        label: "Problème — Corrigé original (Q9–Q22)",
        kind: "correction",
        href: "/documents/ccp/2026/m1/CCP_2026_M1_Probleme_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Q19/Q21 utilisent des résultats admis par l'énoncé. Inspection visuelle PDF non réalisée.",
      },
    ],
  },
  {
    year: 2026,
    subject: "Mathématiques 2",
    resources: [
      {
        label: "Énoncé officiel (CCINP)",
        kind: "statement",
        href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP3M2.pdf?download=true",
        external: true,
        status: "SOURCE OFFICIELLE — LIEN EXTERNE",
        note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas le PDF de l'énoncé.",
      },
      {
        label: "Corrigé complet — original (Q1–Q20)",
        kind: "correction",
        href: "/documents/ccp/2026/m2/CCP_2026_M2_Corrige_Complet.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Spot-check cohérent ; Q15 contient un artefact d'encodage source interprété par cohérence mathématique standard (signalé). Re-dérivation complète indépendante non effectuée. Inspection visuelle PDF non réalisée.",
      },
      {
        label: "Exercice 1 — Corrigé original (Q1–Q4)",
        kind: "correction",
        href: "/documents/ccp/2026/m2/CCP_2026_M2_Exercice_1_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      },
      {
        label: "Exercice 2 — Corrigé original (Q5–Q9)",
        kind: "correction",
        href: "/documents/ccp/2026/m2/CCP_2026_M2_Exercice_2_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      },
      {
        label: "Problème — Corrigé original (Q10–Q20)",
        kind: "correction",
        href: "/documents/ccp/2026/m2/CCP_2026_M2_Probleme_Corrige.pdf",
        status: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
        note: "Q15 : notation source avec artefact d'encodage, interprétation standard documentée. Inspection visuelle PDF non réalisée.",
      },
    ],
  },
];

function statusClass(status: string): string {
  if (status.includes("LIEN EXTERNE"))
    return "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-200 dark:border-blue-800";
  if (status.includes("NON OFFICIEL"))
    return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-800";
  return "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800";
}

export default function CcpEnoncesCorrigesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "CCP 2025 & 2026", path: "/ccp-enonces-corriges" },
        ]}
      />
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li><Link href="/" className="hover:text-brand transition-colors">Accueil</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">CCP 2025 &amp; 2026</li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Section indépendante
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          CCP 2025 &amp; 2026 — Énoncés et corrigés
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Ressources CCINP/CCP MP Mathématiques 1 &amp; 2, sessions 2025 et 2026. Les énoncés sont
          référencés via liens officiels CCINP. Les corrigés hébergés sont des{" "}
          <strong className="text-foreground">corrections originales MP Library, non officielles</strong>,
          publiées avec leurs limites de vérification.
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="text-sm leading-6">
          <strong className="font-semibold">Transparence.</strong> MP Library n&apos;est pas une plateforme officielle CCINP et n&apos;est pas
          affiliée/validée par CCINP. Les énoncés ne sont pas hébergés par MP Library (droits de reproduction réservés par CCINP ; autorisation expresse non établie).
          Les corrigés sont originaux, non officiels, et{" "}
          <strong className="font-semibold">non certifiés scientifiquement comme parfaits</strong> : re-dérivation indépendante complète non effectuée,
          inspection visuelle des PDF non réalisée, et certaines ambiguïtés source restent documentées. Les ressources potentiellement trompeuses sont exclues de publication.
        </p>
      </aside>

      <div className="mt-8 space-y-10">
        {[2025, 2026].map((year) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="text-2xl font-bold text-heading">Session {year}</h2>
            <div className="mt-4 space-y-6">
              {subjects.filter((s) => s.year === year).map((s) => (
                <div key={`${s.year}-${s.subject}`} className="rounded-xl border border-line bg-surface p-5">
                  <h3 className="text-lg font-semibold text-foreground">{s.subject}</h3>
                  <div className="mt-4 space-y-3">
                    {s.resources.map((r) => (
                      <article key={r.label} className="rounded-lg border border-line/70 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                            {r.kind === "statement" ? "Énoncé" : "Corrigé"}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClass(r.status)}`}>
                            {r.status}
                          </span>
                        </div>
                        <h4 className="mt-2 text-sm font-semibold text-foreground">{r.label}</h4>
                        {r.note && <p className="mt-2 text-sm leading-6 text-muted">{r.note}</p>}
                        <div className="mt-3 flex flex-wrap gap-3">
                          <a
                            href={r.href}
                            target={r.external ? "_blank" : undefined}
                            rel={r.external ? "noopener noreferrer" : undefined}
                            className="inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity"
                          >
                            {r.external ? "Ouvrir la source officielle" : "Télécharger le PDF"}
                          </a>
                          {!r.external && (
                            <a href={r.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-line px-3 py-1.5 text-sm font-medium text-foreground hover:bg-background transition-colors">
                              Ouvrir
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                  {s.excluded && s.excluded.length > 0 && (
                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800 dark:bg-amber-950/20">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">Ressources exclues (publication différée)</p>
                      <ul className="mt-2 space-y-2">
                        {s.excluded.map((e) => (
                          <li key={e.label} className="text-sm text-amber-900 dark:text-amber-100">
                            <strong className="font-medium">{e.label} :</strong> {e.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 rounded-xl border border-line bg-surface p-5" aria-labelledby="limits-title">
        <h2 id="limits-title" className="text-lg font-bold text-heading">Limites et avertissements</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
          <li>Corrections originales MP Library, <strong className="text-foreground">non officielles</strong>, non affiliées à CCINP.</li>
          <li>Re-dérivation indépendante complète de toutes les questions non effectuée ; inspection visuelle rendue des PDF non réalisée par le modèle.</li>
          <li>Ambiguïtés source connues : 2025 M1 Q11b (formule source illisible) ; 2025 M2 Q23/Q24 (formes matricielles à confirmer visuellement), Q13/Q21 (notation/convention) ; 2026 M2 Q15 (artefact d&apos;encodage, interprétation standard).</li>
          <li>Les PDF contenant des zones potentiellement trompeuses non résolues sont exclus de publication jusqu&apos;à résolution.</li>
          <li>Énoncés : liens officiels CCINP uniquement, aucun hébergement par MP Library sans autorisation expresse.</li>
        </ul>
      </section>
    </div>
  );
}