"use client";

import { useSyncExternalStore } from "react";

import { applyStoredAccent } from "@/lib/appearance";

const storageKey = "cpge-theme-preference";

export type ThemePreference = "light" | "dark" | "system";

const choices: { id: ThemePreference; label: string; icon: "sun" | "moon" | "auto" }[] = [
  { id: "light", label: "Clair", icon: "sun" },
  { id: "dark", label: "Sombre", icon: "moon" },
  { id: "system", label: "Auto", icon: "auto" },
];

function getResolvedTheme(pref: ThemePreference): "light" | "dark" {
  if (pref === "system") {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  }
  return pref;
}

export function applyThemePreference(pref: ThemePreference) {
  if (typeof document === "undefined") return;

  const resolved = getResolvedTheme(pref);
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.setAttribute("data-theme-preference", pref);

  try {
    localStorage.setItem(storageKey, pref);
  } catch {
    // Ignore localStorage write restrictions
  }
  // L'accent personnalisé se re-dérive pour le nouveau thème résolu.
  applyStoredAccent();
}

/** Préférence courante (partagée topbar + Paramètres), synchronisée entre onglets. */
export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(
    subscribeToPreference,
    getPreferenceSnapshot,
    getServerSnapshot,
  );
}

function getPreferenceSnapshot(): ThemePreference {
  if (typeof document === "undefined") {
    return "system";
  }
  const current = document.documentElement.getAttribute("data-theme-preference") as ThemePreference | null;
  return current === "light" || current === "dark" || current === "system" ? current : "system";
}

function getServerSnapshot(): ThemePreference {
  return "system";
}

function subscribeToPreference(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  // 1. Observe attribute changes on documentElement
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" && (m.attributeName === "data-theme-preference" || m.attributeName === "data-theme")) {
        callback();
      }
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme-preference", "data-theme"],
  });

  // 2. Listen to storage changes from other tabs
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey && e.newValue) {
      applyThemePreference(e.newValue as ThemePreference);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);

  // 3. Listen to system preference changes when in 'system' mode
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onMediaChange = () => {
    const currentPref = getPreferenceSnapshot();
    if (currentPref === "system") {
      applyThemePreference("system");
      callback();
    }
  };

  if (mql.addEventListener) {
    mql.addEventListener("change", onMediaChange);
  } else {
    mql.addListener(onMediaChange);
  }

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
    if (mql.removeEventListener) {
      mql.removeEventListener("change", onMediaChange);
    } else {
      mql.removeListener(onMediaChange);
    }
  };
}

export function ThemeChoice() {
  const currentPref = useSyncExternalStore(
    subscribeToPreference,
    getPreferenceSnapshot,
    getServerSnapshot,
  );

  return (
    <div
      role="group"
      aria-label="Choisir le thème d'affichage"
      className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 text-xs font-medium shadow-xs"
    >
      {choices.map((choice) => {
        const isSelected = currentPref === choice.id;
        return (
          <button
            key={choice.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={`Activer le mode ${choice.label}`}
            onClick={() => applyThemePreference(choice.id)}
            title={`Activer le mode ${choice.label}`}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-semibold transition-all sm:px-2.5 ${
              isSelected
                ? "bg-brand text-on-brand shadow-xs"
                : "text-muted hover:text-foreground hover:bg-background"
            }`}
          >
            {choice.icon === "sun" && (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
              </svg>
            )}
            {choice.icon === "moon" && (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" strokeLinejoin="round" />
              </svg>
            )}
            {choice.icon === "auto" && (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <rect x="2" y="3" width="20" height="14" rx="2" strokeLinejoin="round" />
                <path d="M8 21h8M12 17v4" strokeLinecap="round" />
              </svg>
            )}
            <span className="hidden sm:inline">{choice.label}</span>
          </button>
        );
      })}
    </div>
  );
}
