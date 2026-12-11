import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ccpCorrigeNotice, ccpSessions } from "@/data/ccp-sessions";
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CCP énoncés et corrigés — MP Mathématiques 1 & 2 (2000–2026)",
  description:
    "Archive unique CCP MP par session (2000–2026 quand disponible) : Mathématiques 1 et 2, énoncés officiels ou reproductions fidèles et corrigés, secondaires non officiels pour 2000–2024, originaux MP Library pour 2025–2026.",
  path: "/ccp-enonces-corriges",
  index: true,
});

type DocStatus = "available" | "external" | "externalCorrige" | "local" | "secondary" | "excluded";

type Doc = {
  label: string;
  status: DocStatus;
  href?: string;
  external?: boolean;
  badge: string;
  note: string;
  landingHref?: string;
  sourceName?: string;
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
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — BROUILLON NON VÉRIFIÉ",
      note: "Statut porté par le document lui-même : brouillon de travail — vérification scientifique et revue humaine requises avant publication. Corrigé original (Q1–Q12), tous exercices/problème dans l'ordre. Q11b : formule confirmée par extraction layout du PDF source (facteur 2/π, plancher, bornes) ; barres de valeur absolue déduites par cohérence. Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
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
      badge: "CORRIGÉ ORIGINAL MP LIBRARY — NON VÉRIFIÉ",
      note: "Statut porté par le document lui-même : vérification scientifique et revue humaine requises avant toute certification. Corrigé original (Q1–Q25), tous exercices/problème dans l'ordre. Q23/Q24 formes matricielles confirmées par extraction layout p43 du PDF source ; Q13 notation Y=rg(M) confirmée. Re-dérivation indépendante complète non effectuée ; inspection visuelle PDF non réalisée.",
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

/**
 * Liste structurée des 54 corrigés (données factuelles du catalogue) :
 * chaque élément pointe le PDF direct — chez l'auteur pour 2000–2024,
 * hébergé par MP Library pour les originaux 2025–2026. Aucune note ni
 * qualification n'est déclarée.
 */
function CcpCorrigesJsonLd() {
  const absolute = (href: string) =>
    href.startsWith("http") ? href : new URL(href, SITE_URL).toString();
  const items = [
    ...ccpSessions.flatMap((session) =>
      session.subjects.map((subject) => ({
        name: `CCP MP ${session.year} — ${subject.label} : corrigé`,
        url: absolute(subject.corrige.href),
        description: `Corrigé secondaire non officiel — PDF direct chez ${subject.corrige.sourceName ?? "l'auteur"}`,
      })),
    ),
    ...subjects.map((s) => ({
      name: `CCP MP ${s.year} — ${s.subject} : corrigé`,
      url: absolute(s.corrige.href ?? ""),
      // Statut repris du badge visible de la carte (ex. « BROUILLON NON VÉRIFIÉ » en 2025).
      description: `Corrigé original MP Library — ${s.corrige.badge
        .replace(/^CORRIGÉ ORIGINAL MP LIBRARY — /, "")
        .toLowerCase()}`,
    })),
  ];
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Corrigés CCP MP Mathématiques 1 et 2 (2000–2026)",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: {
        "@type": "LearningResource",
        name: item.name,
        description: item.description,
        url: item.url,
        encodingFormat: "application/pdf",
        inLanguage: "fr-FR",
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function badgeClass(status: DocStatus): string {
  if (status === "external" || status === "local")
    return "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-200 dark:border-blue-800";
  if (status === "available")
    return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-800";
  return "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800";
}

function DocCard({ doc }: { doc: Doc }) {
  const hosted = doc.status === "available" || doc.status === "local" || doc.status === "secondary";
  return (
    <article className="rounded-lg border border-line/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeClass(doc.status)}`}>
          {doc.badge}
        </span>
      </div>
      <h4 className="mt-2 text-sm font-semibold text-foreground">{doc.label}</h4>
      <p className="mt-2 text-sm leading-6 text-muted">{doc.note}</p>
      {hosted && doc.href ? (
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href={doc.href}
            download={doc.status !== "available" ? true : undefined}
            className="inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity"
          >
            Télécharger le PDF
          </a>
          <a href={doc.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-line px-3 py-1.5 text-sm font-medium text-foreground hover:bg-background transition-colors">
            Ouvrir
          </a>
        </div>
      ) : doc.status === "externalCorrige" && doc.href ? (
        <div className="mt-3 flex flex-wrap gap-3">
          <a href={doc.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity">
            Télécharger le PDF chez l&apos;auteur
          </a>
          {doc.landingHref && doc.landingHref !== doc.href ? (
            <a href={doc.landingHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-line px-3 py-1.5 text-sm font-medium text-foreground hover:bg-background transition-colors">
              Page de l&apos;auteur
            </a>
          ) : null}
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

function enonceDoc(
  year: number,
  subjectLabel: string,
  doc: { href: string; source: string; pages: number },
): Doc {
  const direct = doc.source === "official";
  return {
    label: `Énoncé — ${subjectLabel}`,
    status: "external",
    href: doc.href,
    external: true,
    badge: direct ? "SOURCE OFFICIELLE — LIEN EXTERNE" : "ARCHIVE OFFICIELLE CCINP — LIEN EXTERNE",
    note: direct
      ? `Lien officiel CCINP (page Annales MP, vérifié le 2026-12-07). Aucune copie hébergée (droits réservés).`
      : `La page Annales officielle ne publie pas de lien direct pour cette session : lien vers l'archive officielle CCINP. Aucune copie hébergée.`,
  };
}

function corrigeDoc(
  year: number,
  subjectLabel: string,
  doc: { href: string; pages: number; landingHref?: string; sourceName?: string },
): Doc {
  const sourceName = doc.sourceName ?? "l'auteur";
  return {
    label: `Corrigé — ${subjectLabel}`,
    status: "externalCorrige",
    href: doc.href,
    external: true,
    landingHref: doc.landingHref,
    sourceName,
    badge: `CORRIGÉ SECONDAIRE — PDF CHEZ ${sourceName.toUpperCase()}`,
    note: `Correction secondaire tierce : le bouton télécharge le PDF directement chez ${sourceName} (URL publique de l'auteur, vérifiée le 2026-12-09 : réponse PDF 206 et en-tête de session/matière contrôlés). MP Library n'héberge aucune copie de ce document. ${ccpCorrigeNotice}${
      year >= 2023
        ? " Le volume source contient aussi une correction Maths-Concours (GD), non reliée ici."
        : ""
    }`,
  };
}

export default function CcpEnoncesCorrigesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "CCP énoncés et corrigés", path: "/ccp-enonces-corriges" },
        ]}
      />
      <CcpCorrigesJsonLd />
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li><Link href="/" className="hover:text-brand transition-colors">Accueil</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">CCP énoncés et corrigés</li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Archive CCP MP chronologique
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          CCP énoncés et corrigés
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Toutes les sessions CCP MP disponibles, de la plus ancienne (2000)
          à la plus récente (2026), en ordre chronologique croissant. Pour
          chaque session : Mathématiques 1 et Mathématiques 2, énoncé et
          corrigé séparés. Comme pour 2025–2026, MP Library ne republie pas
          les documents tiers : les énoncés pointent vers les sources
          officielles CCINP (liens directs vérifiés à partir de 2014, archive
          officielle avant) et les corrigés 2000–2024 sont des PDF directs
          vérifiés chez leurs auteurs (Maths-France, ou AlloSchool quand
          l’auteur ne publie pas le corrigé de la session), toujours reliés
          vers la page de l’auteur ; seuls les corrigés originaux MP Library
          (2025–2026) sont hébergés ici.
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="text-sm leading-6">
          <strong className="font-semibold">Transparence.</strong> MP Library n&apos;est pas une plateforme officielle CCINP et n&apos;est pas affiliée/validée par CCINP.
          {" "}{ccpCorrigeNotice} Pour 2000–2024, aucun PDF tiers n&apos;est hébergé ni
          copié : les boutons de corrigé téléchargent le PDF directement chez
          son auteur (Maths-France, ou AlloSchool pour 8 sessions absentes
          chez Maths-France), avec lien vers la page de l&apos;auteur, et les
          énoncés pointent vers les sources officielles CCINP. Pour 2025–2026, les corrigés sont originaux, non officiels,
          non certifiés comme parfaits : re-dérivation indépendante complète non effectuée.
        </p>
      </aside>

      <div className="mt-8 space-y-4">
        {ccpSessions.map((session) => (
          <details
            key={session.year}
            id={`session-${session.year}`}
            open={session.year === 2000}
            className="group scroll-mt-24 rounded-xl border border-line bg-surface"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              <h2 id={`year-${session.year}`} className="text-xl font-bold text-heading">
                Session {session.year}
                <span className="ml-2 text-sm font-normal text-muted">Mathématiques 1 · Mathématiques 2</span>
              </h2>
              <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="space-y-6 border-t border-line px-5 py-4">
              {session.subjects.map((subject) => (
                <div key={subject.id} className="rounded-xl border border-line bg-surface p-5">
                  <h3 className="text-lg font-semibold text-foreground">{subject.label}</h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div id={`ccp-${session.year}-${subject.id}-enonce`} className="scroll-mt-28">
                      <DocCard doc={enonceDoc(session.year, subject.label, subject.enonce)} />
                    </div>
                    <div id={`ccp-${session.year}-${subject.id}-corrige`} className="scroll-mt-28">
                      <DocCard doc={corrigeDoc(session.year, subject.label, subject.corrige)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}

        {[2025, 2026].map((year) => (
          <details
            key={year}
            id={`session-${year}`}
            open
            className="group scroll-mt-24 rounded-xl border border-line bg-surface"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              <h2 id={`year-${year}`} className="text-xl font-bold text-heading">
                Session {year}
                <span className="ml-2 text-sm font-normal text-muted">Mathématiques 1 · Mathématiques 2</span>
              </h2>
              <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="space-y-6 border-t border-line px-5 py-4">
              {subjects
                .filter((s) => s.year === year)
                .map((s) => (
                  <div key={`${s.year}-${s.subject}`} className="rounded-xl border border-line bg-surface p-5">
                    <h3 className="text-lg font-semibold text-foreground">{s.subject}</h3>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <DocCard doc={s.enonce} />
                      <DocCard doc={s.corrige} />
                    </div>
                  </div>
                ))}
            </div>
          </details>
        ))}
      </div>

      <section className="mt-10 rounded-xl border border-line bg-surface p-5" aria-labelledby="limits-title">
        <h2 id="limits-title" className="text-lg font-bold text-heading">Limites et avertissements</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
          <li>2000–2024 : aucun document tiers hébergé ni copié — énoncés en liens officiels CCINP (directs vérifiés dès 2014 ; archive officielle avant) et corrigés <strong className="text-foreground">secondaires non officiels</strong> en PDF directs vérifiés chez leurs auteurs (Maths-France ; AlloSchool pour les 8 références que Maths-France ne publie pas : 2000, 2001 M1, 2002 M1, 2004, 2005). Chaque corrigé externe conserve un lien « Page de l&apos;auteur ». Les copies locales éventuelles sont archivées hors ligne, hors du site publié.</li>
          <li>2025–2026 : corrections originales MP Library, <strong className="text-foreground">non officielles</strong>, non affiliées à CCINP.</li>
          <li>Re-dérivation indépendante complète non effectuée pour les corrigés originaux 2025–2026 ; inspection visuelle des PDF de cette génération non réalisée par le modèle.</li>
          <li>Ambiguïtés source 2025–2026 résolues/documentées : Q11b (formule confirmée par extraction layout p8, valeur absolue déduite par cohérence mathématique) ; Q23/Q24 (formes matricielles confirmées par extraction layout p43), Q13/Q21 (notation/convention confirmées). Ambiguïté résiduelle signalée : 2026 M2 Q15 (artefact d&apos;encodage, interprétation standard).</li>
          <li>Énoncés 2025–2026 : liens officiels CCINP uniquement, aucun hébergement par MP Library sans autorisation expresse.</li>
        </ul>
      </section>
    </div>
  );
}
