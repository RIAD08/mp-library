"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CpgeLogo } from "@/components/CpgeLogo";
import { ThemeChoice } from "@/components/ThemeChoice";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/maths", label: "Mathématiques" },
  { href: "/physique", label: "Physique" },
  { href: "/exercices", label: "Exercices" },
  { href: "/ccp-enonces-corriges", label: "CCP" },
  { href: "/pov", label: "POV" },
  { href: "/feedback", label: "Feedback" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <CpgeLogo />
        </Link>

        {/* Desktop Navigation */}
        <div className="flex items-center gap-3 sm:gap-5">
          <nav
            id="navigation-principale"
            aria-label="Navigation principale"
            className={`${
              open ? "flex" : "hidden"
            } absolute inset-x-0 top-full flex-col border-b border-line bg-surface px-4 py-4 shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            <ul className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-1">
              {links.map((link) => {
                const active = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-10 items-center rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
                        active
                          ? "bg-brand text-on-brand shadow-xs"
                          : "text-foreground/80 hover:bg-background hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="h-5 w-px bg-line hidden lg:block" aria-hidden="true" />

          {/* Theme Selector (3-states) */}
          <ThemeChoice />

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-line bg-surface p-2 text-foreground hover:bg-background lg:hidden focus-visible:outline-2 focus-visible:outline-brand"
            aria-expanded={open}
            aria-controls="navigation-principale"
            aria-label={open ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
