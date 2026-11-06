"use client";

import { useEffect, useState } from "react";

const storageKey = "mp-library-theme";

export type Theme = "light" | "dark";

const choices: { id: Theme; label: string }[] = [
  { id: "light", label: "Clair" },
  { id: "dark", label: "Sombre" },
];

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(storageKey, theme);
}

export function ThemeChoice() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "dark" : "light");
  }, []);

  function choose(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  return (
    <div
      role="group"
      aria-label="Choisir entre le mode clair et le mode sombre"
      className="flex rounded-lg border border-line bg-background p-1"
    >
      {choices.map((choice) => (
        <button
          key={choice.id}
          type="button"
          data-theme-choice={choice.id}
          aria-pressed={theme === choice.id}
          onClick={() => choose(choice.id)}
          className="theme-choice min-h-11 rounded-md px-3 text-sm font-semibold"
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
