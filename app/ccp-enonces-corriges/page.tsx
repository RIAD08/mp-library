import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CCP 2025 & 2026 — Énoncés et corrigés complets",
  description:
    "CCINP/CCP MP Mathématiques 1 & 2 (2025-2026) : pour chaque sujet, un lien officiel vers l'énoncé complet et, lorsque disponible, un corrigé complet original MP Library (non officiel).",
  path: "/ccp-enonces-corriges",
  index: true,
});

type DocStatus = "available" | "external" | "excluded";

type Doc = {
  label: string;
  status: DocStatus;
  href?: string;
  external?: boolean;
  badge: string;
  note: string;
};

type Subject = {
  year: 2025 | 2026;
  subject: "Mathématiques 1" | "Mathématiques 2";
  enonce: Doc;
  corrige: Doc;
};

const subjects: Subject[] = [
  {
    year: 2025,
    subject: "Mathématiques 1",
    enonce: {
      label: "Énoncé complet",
      status: "external",
      href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths1_2025.pdf?download=true",
      external: true,
      badge: "SOURCE OFFICIELLE — LIEN EXTERNE",
      note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas l'énoncé (droits de reproduction réservés).",
    },
    corrige: {
      label: "Corrigé complet",
      status: "available",
      href: "/documents/ccp/2025/m1/CCP_2025_M1_Corrige_Complet.pdf",
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      note: "Corrigé complet original (Q1–Q12), tous exercices/problème dans l'ordre. Q11b : formule confirmée par extraction layout du PDF source (facteur 2/π, plancher, bornes) et vérification mathématique ; barres de valeur absolue déduites par cohérence. Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
    },
  },
  {
    year: 2025,
    subject: "Mathématiques 2",
    enonce: {
      label: "Énoncé complet",
      status: "external",
      href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths%202_2025.pdf?download=true",
      external: true,
      badge: "SOURCE OFFICIELLE — LIEN EXTERNE",
      note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas l'énoncé (droits de reproduction réservés).",
    },
    corrige: {
      label: "Corrigé complet",
      status: "available",
      href: "/documents/ccp/2025/m2/CCP_2025_M2_Corrige_Complet.pdf",
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      note: "Corrigé complet original (Q1–Q25), tous exercices/problème dans l'ordre. Q23/Q24 formes matricielles confirmées par extraction layout p43 du PDF source ; Q13 notation Y=rg(M) confirmée. Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
    },
  },
  {
    year: 2026,
    subject: "Mathématiques 1",
    enonce: {
      label: "Énoncé complet",
      status: "external",
      href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP1M1.pdf?download=true",
      external: true,
      badge: "SOURCE OFFICIELLE — LIEN EXTERNE",
      note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas l'énoncé (droits de reproduction réservés).",
    },
    corrige: {
      label: "Corrigé complet",
      status: "available",
      href: "/documents/ccp/2026/m1/CCP_2026_M1_Corrige_Complet.pdf",
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      note: "Corrigé complet original (Q1–Q22), tous exercices/problème dans l'ordre. Spot-check cohérent ; Q19/Q21 s'appuient sur des résultats admis par l'énoncé. Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
    },
  },
  {
    year: 2026,
    subject: "Mathématiques 2",
    enonce: {
      label: "Énoncé complet",
      status: "external",
      href: "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP3M2.pdf?download=true",
      external: true,
      badge: "SOURCE OFFICIELLE — LIEN EXTERNE",
      note: "Lien officiel CCINP vérifié le 2026-11-28. MP Library n'héberge pas l'énoncé (droits de reproduction réservés).",
    },
    corrige: {
      label: "Corrigé complet",
      status: "available",
      href: "/documents/ccp/2026/m2/CCP_2026_M2_Corrige_Complet.pdf",
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — NON OFFICIEL",
      note: "Corrigé complet original (Q1–Q20), tous exercices/problème dans l'ordre. Spot-check cohérent ; Q15 : artefact d'encodage source interprété par cohérence mathématique standard (signalé). Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
    },
  },
];

function badgeClass(status: DocStatus): string {
  if (status === "external")
    return "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-200 dark:border-blue-800";
  if (status === "available")
    return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-800";
  return "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800";
}

function DocCard({ doc }: { doc: Doc }) {
  return (
    <article className="rounded-lg border border-line/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeClass(doc.status)}`}>
          {doc.badge}
        </span>
      </div>
      <h4 className="mt-2 text-sm font-semibold text-foreground">{doc.label}</h4>
      <p className="mt-2 text-sm leading-6 text-muted">{doc.note}</p>
      {doc.status === "available" && doc.href ? (
        <div className="mt-3 flex flex-wrap gap-3">
          <a href={doc.href} className="inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity">
            Télécharger le PDF
          </a>
          <a href={doc.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-line px-3 py-1.5 text-sm font-medium text-foreground hover:bg-background transition-colors">
            Ouvrir
          </a>
        </div>
      ) : doc.status === "external" && doc.href ? (
        <a href={doc.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity">
          Ouvrir la source officielle
        </a>
      ) : (
        <p className="mt-3 text-sm font-medium text-amber-800 dark:text-amber-200">Indisponible pour le moment.</p>
      )}
    </article>
  );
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
          CCP 2025 &amp; 2026 — Énoncés et corrigés complets
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Pour chaque sujet CCINP/CCP MP Mathématiques 1 &amp; 2 (2025–2026), vous trouvez l&apos;énoncé complet
          (lien officiel CCINP) et, lorsque le contrôle qualité le permet, un corrigé complet original MP Library
          (<strong className="text-foreground">non officiel</strong>) en un seul PDF.
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="text-sm leading-6">
          <strong className="font-semibold">Transparence.</strong> MP Library n&apos;est pas une plateforme officielle CCINP et n&apos;est pas affiliée/validée par CCINP.
          Les énoncés ne sont pas hébergés par MP Library (droits réservés ; autorisation expresse non établie). Les corrigés sont originaux, non officiels, non certifiés comme parfaits :
          re-dérivation indépendante complète non effectuée, inspection visuelle des PDF non réalisée. Les ambiguïtés source identifiées ont été traitées par extraction layout et vérification mathématique, avec les limites documentées sur la page.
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
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <DocCard doc={s.enonce} />
                    <DocCard doc={s.corrige} />
                  </div>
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
          <li>Re-dérivation indépendante complète non effectuée ; inspection visuelle rendue des PDF non réalisée par le modèle.</li>
          <li>Ambiguïtés source résolues/documentées : 2025 M1 Q11b (formule confirmée par extraction layout p8, valeur absolue déduite par cohérence mathématique) ; 2025 M2 Q23/Q24 (formes matricielles confirmées par extraction layout p43), Q13/Q21 (notation/convention confirmées). Ambiguïté résiduelle signalée : 2026 M2 Q15 (artefact d&apos;encodage, interprétation standard).</li>
          <li>Re-dérivation indépendante complète non effectuée ; inspection visuelle rendue des PDF non réalisée par le modèle. Les corrections publiées restent des corrigés originaux non officiels.</li>
          <li>Énoncés : liens officiels CCINP uniquement, aucun hébergement par MP Library sans autorisation expresse.</li>
        </ul>
      </section>
    </div>
  );
}