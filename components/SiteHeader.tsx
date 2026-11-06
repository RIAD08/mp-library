"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeChoice } from "@/components/ThemeChoice";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/maths", label: "Maths" },
  { href: "/physique", label: "Physique" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="rounded-lg">
          <span className="block text-lg font-semibold text-heading">
            MP Library
          </span>
          <span className="block text-sm text-muted">Prototype CPGE · MP</span>
        </Link>
        <div className="flex items-center gap-2">
          <nav
            id="navigation-principale"
            aria-label="Navigation principale"
            className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full border-b border-line bg-surface px-4 py-3 md:static md:block md:border-0 md:bg-transparent md:p-0`}
          >
          <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-lg px-3 font-semibold ${
                      active
                        ? "bg-brand text-on-brand"
                        : "text-foreground hover:bg-background"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          </nav>
          <ThemeChoice />
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-lg border border-line bg-background px-4 font-semibold md:hidden"
            aria-expanded={open}
            aria-controls="navigation-principale"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Fermer" : "Menu"}
          </button>
        </div>
      </div>
    </header>
  );
}
