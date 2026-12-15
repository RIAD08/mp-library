import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ccpPcArchiveHref, ccpPcSessions } from "@/data/ccp-physique-pc-sessions";
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CCP Physique PC énoncés — CCINP PC 2000–2026",
  description:
    "Énoncés CCP/CCINP Physique filière PC vérifiés (2000–2026) : Physique 1 et 2 jusqu'en 2014, épreuve unique de Physique depuis 2015. Liens officiels CCINP ou Doc-Solus contrôlés ; aucun corrigé public direct n'a été trouvé lors de la récolte du 2026-12-15 — statut indiqué par épreuve.",
  path: "/ccp-physique-pc",
});

/**
 * Liste structurée des énoncés PC vérifiés (données factuelles du
 * catalogue) : PDF officiels CCINP (2014+) ou Doc-Solus (2000-2013),
 * en-têtes internes contrôlés le 2026-12-15. Aucun corrigé n'est
 * hébergé ni relié à ce stade.
 */
function CcpPcEnoncesJsonLd() {
  const items = ccpPcSessions.flatMap((session) =>
    session.subjects.map((subject) => ({
      name: `CCP/CCINP PC ${session.year} — ${subject.label} : énoncé`,
      url: subject.enonce.href,
      description:
        subject.enonce.source === "official"
          ? "Énoncé officiel CCINP — lien externe"
          : "Énoncé tiers vérifié (Doc-Solus) — lien externe",
    })),
  );
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Énoncés CCP/CCINP Physique PC (2000–2026)",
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

type PcSubject = (typeof ccpPcSessions)[number]["subjects"][number];

function badgeClass(official: boolean): string {
  return official
    ? "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-200 dark:border-blue-800"
    : "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800";
}

function EnonceCard({ subject, year }: { subject: PcSubject; year: number }) {
  const official = subject.enonce.source === "official";
  return (
    <article className="rounded-lg border border-line/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeClass(official)}`}
        >
          {official
            ? "SOURCE OFFICIELLE CCINP — LIEN EXTERNE"
            : "ÉNONCÉ TIERS VÉRIFIÉ (DOC-SOLUS) — LIEN EXTERNE"}
        </span>
      </div>
      <h4 className="mt-2 text-sm font-semibold text-foreground">
        Énoncé — {subject.label}
      </h4>
      <p className="mt-2 text-sm leading-6 text-muted">
        {official
          ? `Lien officiel CCINP (page Annales PC, récolté et vérifié le 2026-12-15 : en-tête interne « FILIÈRE PC » contrôlé). Aucune copie hébergée (droits réservés).`
          : `PDF Doc-Solus téléchargé et contrôlé le 2026-12-15 (en-tête interne « CCP ${subject.label} PC ${year} »). MP Library n'héberge aucune copie.`}
      </p>
      <a
        href={subject.enonce.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-on-brand hover:opacity-90 transition-opacity"
      >
        Télécharger le PDF chez la source
      </a>
    </article>
  );
}

function CorrigeCard({ subject }: { subject: PcSubject }) {
  return (
    <article className="rounded-lg border border-line/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          CORRIGÉ INTROUVABLE (RÉCOLTE DU 2026-12-15)
        </span>
      </div>
      <h4 className="mt-2 text-sm font-semibold text-foreground">
        Corrigé — {subject.label}
      </h4>
      <p className="mt-2 text-sm leading-6 text-muted">
        Aucun corrigé public direct correspondant exactement à cette épreuve
        n&apos;a été trouvé lors de la récolte du 2026-12-15 (sources officielles
        et pédagogiques publiques testées). MP Library ne publie pas de
        correction inventée pour cette épreuve ; voir l&apos;
        <a
          href={ccpPcArchiveHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand hover:underline"
        >
          archive officielle CCINP (sujets et rapports)
        </a>{" "}
        et l&apos;inventaire documenté dans le dépôt du projet.
      </p>
      <p className="mt-3 text-sm font-medium text-amber-800 dark:text-amber-200">
        Indisponible pour le moment.
      </p>
    </article>
  );
}

export default function CcpPhysiquePcPage() {
  const absolute = (href: string) =>
    href.startsWith("http") ? href : new URL(href, SITE_URL).toString();
  void absolute;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "CCP Physique PC", path: "/ccp-physique-pc" },
        ]}
      />
      <CcpPcEnoncesJsonLd />
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="hover:text-brand transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li
            className="font-semibold text-foreground"
            aria-current="page"
          >
            CCP Physique PC
          </li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Archive CCP/CCINP Physique PC
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          CCP Physique PC — énoncés 2000–2026
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Sessions CCP/CCINP Physique de la filière PC, en ordre chronologique
          croissant. Organisation réelle des épreuves : Physique 1 et
          Physique 2 de 2000 à 2014, épreuve unique de Physique depuis 2015.
          Chaque énoncé a été téléchargé et contrôlé (en-tête interne : année,
          filière PC, matière, épreuve) le 2026-12-15 : liens officiels CCINP
          de 2014 à 2026, PDF tiers vérifiés (Doc‑Solus) de 2000 à 2013. Cette
          partie est indépendante de la partie Maths (CCP énoncés et corrigés) :
          les sujets et corrigés ne sont pas mélangés.
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="text-sm leading-6">
          <strong className="font-semibold">Transparence.</strong> MP Library
          n&apos;est pas une plateforme officielle CCINP. Aucun PDF tiers
          n&apos;est hébergé ni copié : les boutons téléchargent le PDF
          directement chez sa source. <strong className="font-semibold">Corrigés :</strong>{" "}
          aucun corrigé public direct correspondant exactement aux épreuves PC
          n&apos;a été trouvé lors de la récolte du 2026-12-15 ; chaque épreuve
          l&apos;indique explicitement plutôt que de publier une correction
          inventée ou non vérifiée.
        </p>
      </aside>

      <div className="mt-8 space-y-4">
        {ccpPcSessions.map((session) => (
          <details
            key={session.year}
            id={`session-${session.year}`}
            open={session.year === 2000}
            className="group scroll-mt-24 rounded-xl border border-line bg-surface"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
              <h2 id={`year-${session.year}`} className="text-xl font-bold text-heading">
                Session {session.year}
                <span className="ml-2 text-sm font-normal text-muted">
                  {session.subjects.map((s) => s.label).join(" · ")}
                </span>
              </h2>
              <span
                aria-hidden="true"
                className="text-muted transition-transform group-open:rotate-180"
              >
                ▾
              </span>
            </summary>
            <div className="space-y-6 border-t border-line px-5 py-4">
              {session.subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="rounded-xl border border-line bg-surface p-5"
                >
                  <h3 className="text-lg font-semibold text-foreground">
                    {subject.label}
                  </h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div
                      id={`ccp-pc-${session.year}-${subject.id}-enonce`}
                      className="scroll-mt-28"
                    >
                      <EnonceCard subject={subject} year={session.year} />
                    </div>
                    <div
                      id={`ccp-pc-${session.year}-${subject.id}-corrige`}
                      className="scroll-mt-28"
                    >
                      <CorrigeCard subject={subject} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>

      <section
        className="mt-10 rounded-xl border border-line bg-surface p-5"
        aria-labelledby="limits-title"
      >
        <h2 id="limits-title" className="text-lg font-bold text-heading">
          Limites et avertissements
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
          <li>
            2000–2013 : énoncés Doc‑Solus (tiers) vérifiés par en‑tête interne ;
            2014–2026 : liens officiels CCINP. Aucune copie hébergée. Les copies
            de travail de récolte sont conservées hors du site publié.
          </li>
          <li>
            Corrigés : aucun corrigé public direct PC n&apos;a été trouvé lors de
            la récolte du 2026-12-15 (42 épreuves concernées) — statut
            « introuvable » explicite par épreuve, aucune correction présentée
            comme officielle ou complète à tort.
          </li>
          <li>
            Filière strictement PC : les épreuves Physique MP éventuellement
            reçues ne sont pas intégrées ici.
          </li>
        </ul>
      </section>
    </div>
  );
}
