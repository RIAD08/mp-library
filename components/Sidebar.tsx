"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px] shrink-0"
    >
      {children}
    </svg>
  );
}

const icons: Record<string, ReactNode> = {
  home: (
    <>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  maths: <path d="M18 4H7l6 8-6 8h11" />,
  physique: (
    <>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" />
    </>
  ),
  cartographie: (
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  concours: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5H4a4 4 0 0 0 4 4M16 5h4a4 4 0 0 1-4 4" />
      <path d="M12 13v4M8 21h8M12 17v4" />
    </>
  ),
  exercices: <path d="M4 6h16M4 12h16M4 18h10" />,
  ccp: (
    <>
      <path d="M3 21h18M4 18h16" />
      <path d="M6 18v-8M10.5 18v-8M14.5 18v-8M18 18v-8" />
      <path d="M3 10l9-6 9 6Z" />
    </>
  ),
  espace: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" />
    </>
  ),
  progression: <path d="M4 20V11M10 20V4M16 20v-7M2 20h20" />,
  favoris: (
    <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8Z" />
  ),
  planificateur: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  parametres: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19" />
    </>
  ),
};

interface SideLink {
  href: string;
  label: string;
  icon: string;
}

const sections: { heading: string; links: SideLink[] }[] = [
  {
    heading: "Bibliothèque",
    links: [
      { href: "/maths", label: "Mathématiques", icon: "maths" },
      { href: "/physique", label: "Physique", icon: "physique" },
    ],
  },
  {
    heading: "Étude",
    links: [
      { href: "/cartographie", label: "Cartographie du programme", icon: "cartographie" },
      { href: "/exercices", label: "Exercices", icon: "exercices" },
      { href: "/ccp-enonces-corriges", label: "CCP Maths", icon: "ccp" },
      { href: "/ccp-physique-pc", label: "CCP Physique PC", icon: "ccp" },
    ],
  },
  {
    heading: "Personnel",
    links: [
      { href: "/espace", label: "Mon espace", icon: "espace" },
      { href: "/espace#progression-titre", label: "Progression", icon: "progression" },
      { href: "/espace#favoris-titre", label: "Favoris", icon: "favoris" },
      { href: "/espace#planificateur-titre", label: "Planificateur", icon: "planificateur" },
      { href: "/parametres", label: "Paramètres", icon: "parametres" },
    ],
  },
];

/**
 * Barre latérale bureau/tablette (≥ lg). Sur mobile, la navigation est
 * assurée par le menu du bandeau supérieur (aucune occupation permanente).
 */
export function Sidebar() {
  const pathname = usePathname();

  const linkClass = (href: string) => {
    const active = pathname === href;
    return `flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand ${active ? "gradient-brand font-semibold text-on-brand shadow-xs" : "text-foreground/80 hover:bg-surface-alt hover:text-foreground"}`;
  };

  return (
    <aside
      aria-label="Navigation latérale"
      className="sticky top-16 hidden h-fit max-h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto border-r border-line bg-surface/60 px-3 py-5 lg:block"
    >
      <nav aria-label="Sections de la plateforme">
        <ul className="space-y-5">
          <li>
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={linkClass("/")}
            >
              <Icon>{icons.home}</Icon>
              Accueil
            </Link>
          </li>
          {sections.map((section) => (
            <li key={section.heading}>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted">
                {section.heading}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className={linkClass(link.href)}
                    >
                      <Icon>{icons[link.icon]}</Icon>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-6 px-3 text-[11px] leading-4 text-muted">
        Cours essentiels et résumés sont présentés séparément dans chaque
        bibliothèque.
      </p>
    </aside>
  );
}
