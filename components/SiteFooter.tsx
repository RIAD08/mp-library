import Link from "next/link";
import { ConsentSettingsButton } from "@/components/ConsentSettingsButton";
import { CpgeLogo } from "@/components/CpgeLogo";
import { physiqueCourses } from "@/data/physique-courses";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface/80 transition-colors">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-3 sm:col-span-2">
            <CpgeLogo compact />
            <p className="max-w-md text-sm leading-6 text-muted">
              Bibliothèque scientifique libre et collaborative pour les étudiants
              marocains en CPGE (filières MP et MP*). Cours, résumés rigoureux
              et fiches de révision pour un accès équitable au savoir.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Projet académique indépendant
              </span>
            </div>
          </div>

          {/* Column 2: Bibliothèque */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-heading">
              Bibliothèque
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/physique"
                  className="text-muted transition-colors hover:text-brand"
                >
                  Physique ({physiqueCourses.length} chapitres)
                </Link>
              </li>
              <li>
                <Link
                  href="/maths"
                  className="text-muted transition-colors hover:text-brand"
                >
                  Mathématiques (Analyse, Algèbre)
                </Link>
              </li>
              <li>
                <Link
                  href="/exercices"
                  className="text-muted transition-colors hover:text-brand"
                >
                  Exercices (CNC, CCINP, CCP)
                </Link>
              </li>
              <li>
                <Link
                  href="/pov"
                  className="text-muted transition-colors hover:text-brand"
                >
                  POV (nouvelle section)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Concours & Repères */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-heading">
              Concours CPGE
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">

              <li>Concours National Commun (CNC — Maroc)</li>
              <li>Concours Commun INP (CCINP — France)</li>
              <li>Concours Communs Polytechniques (CCP — France)</li>
              <li className="text-xs text-muted/80 pt-1">
                Programme officiel MP & MP*
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <p>© 2026 CPGE MP Library · Développé pour les préparationnaires du Maroc.</p>
          <p className="flex items-center gap-4">
            <Link href="/feedback" className="transition-colors hover:text-brand">
              Votre avis
            </Link>
            <Link href="/sources" className="transition-colors hover:text-brand">
              Sources et droits
            </Link>
            <ConsentSettingsButton />
            <span>Accessible à tous · Sans publicité</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
