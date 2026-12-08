"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { ThemeChoice, useThemePreference } from "@/components/ThemeChoice";
import {
  ACCENT_CHANGED_EVENT,
  applyAccentColor,
  currentTheme,
  DEFAULT_ACCENT_HEX,
  deriveAccentPalette,
  loadStoredAccent,
  normalizeHex,
  parseHex,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  type AccentPalette,
} from "@/lib/appearance";

const suggestions = [
  { hex: "#5b3df5", label: "Violet électrique (défaut)" },
  { hex: "#2563eb", label: "Bleu électrique" },
  { hex: "#7c3aed", label: "Violet" },
  { hex: "#15803d", label: "Vert" },
  { hex: "#0d9488", label: "Turquoise" },
  { hex: "#ea580c", label: "Orange" },
  { hex: "#dc2626", label: "Rouge" },
  { hex: "#db2777", label: "Rose" },
  { hex: "#4f46e5", label: "Indigo" },
];

function subscribeAccent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(ACCENT_CHANGED_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(ACCENT_CHANGED_EVENT, onStoreChange);
  };
}

let cachedAccentRaw: string | null | undefined;
let cachedAccent: string | null = null;
function getAccentSnapshot(): string | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem("mp-library-accent");
  } catch {
    raw = null;
  }
  if (raw !== cachedAccentRaw) {
    cachedAccentRaw = raw;
    cachedAccent = loadStoredAccent();
  }
  return cachedAccent;
}

export function AppearanceSettings() {
  const storedAccent = useSyncExternalStore(
    subscribeAccent,
    getAccentSnapshot,
    () => null,
  );
  const themePref = useThemePreference();
  void themePref; // re-render sur changement de thème (aperçu dérivé par thème)

  const [hexText, setHexText] = useState(DEFAULT_ACCENT_HEX);
  const [rgbText, setRgbText] = useState({ r: "91", g: "61", b: "245" });
  const [hslText, setHslText] = useState({ h: "250", s: "90", l: "60" });
  const [error, setError] = useState<string | null>(null);

  const effectiveHex = storedAccent ?? DEFAULT_ACCENT_HEX;

  // Synchronise les champs quand l'accent change (palette, sélecteur, autre onglet)
  useEffect(() => {
    const sync = () => {
      const current = loadStoredAccent() ?? DEFAULT_ACCENT_HEX;
      setHexText(current);
      const rgb = parseHex(current);
      if (rgb) {
        setRgbText({ r: String(rgb.r), g: String(rgb.g), b: String(rgb.b) });
        const hsl = rgbToHsl(rgb);
        setHslText({ h: String(hsl.h), s: String(hsl.s), l: String(hsl.l) });
      }
      setError(null);
    };
    sync();
    window.addEventListener(ACCENT_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ACCENT_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const preview: AccentPalette | null =
    deriveAccentPalette(effectiveHex, currentTheme()) ??
    deriveAccentPalette(DEFAULT_ACCENT_HEX, currentTheme());

  const applyHex = (input: string, source: string) => {
    const normalized = normalizeHex(input);
    if (!normalized) {
      setError(`Couleur invalide (${source}) : utilisez un HEX valide comme #5b3df5. Aucun changement appliqué.`);
      return;
    }
    setError(null);
    applyAccentColor(normalized);
  };

  const applyRgb = () => {
    const r = Number(rgbText.r);
    const g = Number(rgbText.g);
    const b = Number(rgbText.b);
    if (
      [r, g, b].some((v) => !Number.isFinite(v) || v < 0 || v > 255)
    ) {
      setError("Valeurs RGB invalides : chaque composante doit être entre 0 et 255.");
      return;
    }
    setError(null);
    applyAccentColor(rgbToHex({ r, g, b }));
  };

  const applyHsl = () => {
    const h = Number(hslText.h);
    const s = Number(hslText.s);
    const l = Number(hslText.l);
    if ([h, s, l].some((v) => !Number.isFinite(v)) || h < 0 || h > 360 || s < 0 || s > 100 || l < 0 || l > 100) {
      setError("Valeurs HSL invalides : teinte 0–360, saturation et luminosité 0–100.");
      return;
    }
    setError(null);
    applyAccentColor(rgbToHex(hslToRgb({ h, s, l })));
  };

  const inputCls =
    "mt-1 block min-h-10 rounded-lg border border-line bg-surface px-3 text-sm text-foreground focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-brand";

  return (
    <div className="space-y-6">
      {/* Thème */}
      <section aria-labelledby="apparence-theme-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="apparence-theme-titre" className="text-lg font-bold text-heading">
          Thème
        </h2>
        <p className="mt-1 text-sm text-muted">
          Clair, sombre ou automatique (préférence du système). Choix persisté
          dans ce navigateur, indépendant de la couleur d&apos;accent.
        </p>
        <div className="mt-3">
          <ThemeChoice />
        </div>
      </section>

      {/* Accent */}
      <section aria-labelledby="apparence-accent-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="apparence-accent-titre" className="text-lg font-bold text-heading">
          Couleur d&apos;accent
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Choisissez n&apos;importe quelle couleur : le sélecteur ci-dessous ouvre
          tout le spectre. Les suggestions ne sont que des raccourcis. Les
          variations (survol, fonds doux, bordures, focus) sont calculées pour
          garder un contraste lisible dans le thème actif.
        </p>

        {error && (
          <p role="alert" className="mt-3 rounded-lg border border-error/40 bg-surface-alt px-3 py-2 text-sm font-medium text-error">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-semibold text-heading">
            Spectre complet{" "}
            <input
              type="color"
              aria-label="Sélecteur de couleur plein spectre"
              value={effectiveHex}
              onChange={(e) => applyHex(e.target.value, "sélecteur")}
              className="ml-2 h-11 w-16 cursor-pointer rounded-lg border border-line bg-surface p-1 align-middle focus-visible:outline-2 focus-visible:outline-brand"
            />
          </label>
          <span className="text-sm text-muted">
            Actuelle : <strong className="text-foreground">{effectiveHex}</strong>
            {storedAccent ? "" : " (défaut violet/bleu)"}
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="accent-hex" className="text-sm font-semibold text-heading">HEX</label>
            <input
              id="accent-hex"
              value={hexText}
              onChange={(e) => {
                setHexText(e.target.value);
                const n = normalizeHex(e.target.value);
                if (n) {
                  setError(null);
                  applyAccentColor(n);
                }
              }}
              onBlur={() => {
                if (normalizeHex(hexText) === null && hexText.trim() !== "") {
                  setError("HEX invalide : format attendu #rrggbb (ou #rgb). Aucun changement appliqué.");
                }
              }}
              placeholder="#5b3df5"
              className={`${inputCls} w-full`}
            />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyRgb();
            }}
          >
            <span className="text-sm font-semibold text-heading">RGB</span>
            <div className="mt-1 flex gap-1.5">
              {(["r", "g", "b"] as const).map((key) => (
                <input
                  key={key}
                  aria-label={`Composante ${key.toUpperCase()} RGB`}
                  type="number"
                  min={0}
                  max={255}
                  value={rgbText[key]}
                  onChange={(e) => setRgbText({ ...rgbText, [key]: e.target.value })}
                  className={`${inputCls} w-full`}
                />
              ))}
              <button type="submit" className="mt-1 inline-flex min-h-10 shrink-0 items-center rounded-lg bg-brand px-3 text-xs font-semibold text-on-brand hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand">
                Appliquer
              </button>
            </div>
          </form>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyHsl();
            }}
          >
            <span className="text-sm font-semibold text-heading">HSL</span>
            <div className="mt-1 flex gap-1.5">
              {(["h", "s", "l"] as const).map((key) => (
                <input
                  key={key}
                  aria-label={`Composante ${key.toUpperCase()} HSL`}
                  type="number"
                  min={0}
                  max={key === "h" ? 360 : 100}
                  value={hslText[key]}
                  onChange={(e) => setHslText({ ...hslText, [key]: e.target.value })}
                  className={`${inputCls} w-full`}
                />
              ))}
              <button type="submit" className="mt-1 inline-flex min-h-10 shrink-0 items-center rounded-lg bg-brand px-3 text-xs font-semibold text-on-brand hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand">
                Appliquer
              </button>
            </div>
          </form>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-heading">Suggestions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s.hex}
                type="button"
                aria-label={`Choisir le ${s.label} (${s.hex})`}
                aria-pressed={effectiveHex === s.hex}
                onClick={() => applyHex(s.hex, "suggestion")}
                className="min-h-10 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
              >
                <span aria-hidden="true" className="mr-1.5 inline-block h-3 w-3 rounded-full align-middle" style={{ backgroundColor: s.hex }} />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {preview && (
          <div aria-label="Aperçu en direct" className="mt-5 rounded-xl border border-line bg-surface-alt/50 p-4">
            <p className="text-sm font-semibold text-heading">Aperçu en direct</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold"
                style={{ backgroundColor: preview.brand, color: preview.onBrand }}
              >
                Bouton principal
              </span>
              <span
                className="inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold"
                style={{ backgroundColor: preview.brandStrong, color: preview.onBrand }}
              >
                Survol (renforcé)
              </span>
              <span
                className="inline-flex min-h-10 items-center rounded-full px-3 text-xs font-semibold"
                style={{ backgroundColor: preview.accentSoft, color: preview.brand }}
              >
                Badge doux
              </span>
              <span
                className="inline-flex min-h-10 items-center text-sm font-semibold underline"
                style={{ color: preview.brand }}
              >
                Lien d&apos;accent
              </span>
            </div>
            <div className="mt-3" aria-hidden="true">
              <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: preview.accentSoft }}>
                <div className="h-full w-2/3 rounded-full" style={{ backgroundColor: preview.brand }} />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">
              Base {preview.brand} · Texte sur accent {preview.onBrand} · Fond doux {preview.accentSoft} · Focus {preview.focus}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyAccentColor(null)}
            className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-foreground hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
          >
            Réinitialiser la couleur (violet/bleu par défaut)
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          La réinitialisation de la couleur ne change pas le thème, et
          réciproquement. Préférences persistées automatiquement, sans compte
          et sans transmission externe.
        </p>
      </section>
    </div>
  );
}
