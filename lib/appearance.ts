/**
 * Personnalisation de l'accent (phase 2.33, Academic Premium).
 *
 * L'utilisateur peut choisir **n'importe quelle couleur valide** (sélecteur
 * spectre complet, HEX, RGB, HSL). À partir de cette couleur, des variations
 * sont dérivées avec garanties de contraste (texte ≥ 4,5:1 sur les surfaces
 * du thème courant) et appliquées aux variables CSS du design system :
 * `--brand`, `--brand-strong`, `--on-brand`, `--accent`, `--accent-soft`,
 * `--on-accent`, `--focus`. Aucune surface n'est recolorée entièrement :
 * seul l'accent change, indépendamment du thème clair/sombre.
 */

export const ACCENT_STORAGE_KEY = "mp-library-accent";
/** Violet électrique par défaut Design F (réinitialisation = retour aux valeurs CSS). */
export const DEFAULT_ACCENT_HEX = "#5b3df5";

export const LIGHT_SURFACE_HEX = "#ffffff";
export const DARK_SURFACE_HEX = "#111831";

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

/** Normalise `#rgb`/`rgb`/`#rrggbb` → `#rrggbb` minuscules, ou null si invalide. */
export function normalizeHex(input: string): string | null {
  const trimmed = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [r, g, b] = [...trimmed].map((c) => c + c);
    return `#${r}${g}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toLowerCase()}`;
  return null;
}

export function parseHex(input: string): Rgb | null {
  const hex = normalizeHex(input);
  if (!hex) return null;
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const part = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function parseRgbString(input: string): Rgb | null {
  const m = input.trim().match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i);
  if (!m) return null;
  const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if ([r, g, b].some((v) => v > 255)) return null;
  return { r, g, b };
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(hn) * 255),
    b: Math.round(hue2rgb(hn - 1 / 3) * 255),
  };
}

export function parseHslString(input: string): Hsl | null {
  const m = input
    .trim()
    .match(/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*(?:,\s*[\d.]+\s*)?\)$/i);
  if (!m) return null;
  const h = Number(m[1]);
  const s = Number(m[2]);
  const l = Number(m[3]);
  if (h > 360 || s > 100 || l > 100) return null;
  return { h, s, l };
}

/** Mélange `hex` vers `target` : weight = part de la cible (0..1). */
export function mixHex(hex: string, target: string, weight: number): string {
  const a = parseHex(hex);
  const b = parseHex(target);
  if (!a || !b) return hex;
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex({
    r: a.r + (b.r - a.r) * w,
    g: a.g + (b.g - a.g) * w,
    b: a.b + (b.b - a.b) * w,
  });
}

function luminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return 1;
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Texte le plus lisible (noir doux ou blanc) posé sur `bgHex`. */
export function bestOnColor(bgHex: string): string {
  return contrastRatio(bgHex, "#ffffff") >= contrastRatio(bgHex, "#111111")
    ? "#ffffff"
    : "#111111";
}

/**
 * Ajuste `hex` jusqu'à atteindre `minRatio` de contraste sur `surfaceHex`,
 * en mélangeant le moins possible vers le noir ou le blanc (au choix qui
 * augmente le contraste). Garantit une lisibilité sur la surface du thème.
 */
export function ensureContrastOnSurface(
  hex: string,
  surfaceHex: string,
  minRatio = 4.5,
): string {
  const normalized = normalizeHex(hex) ?? DEFAULT_ACCENT_HEX;
  if (contrastRatio(normalized, surfaceHex) >= minRatio) return normalized;
  for (let step = 1; step <= 20; step++) {
    const w = step * 0.05;
    const towardBlack = mixHex(normalized, "#000000", w);
    const towardWhite = mixHex(normalized, "#ffffff", w);
    const blackRatio = contrastRatio(towardBlack, surfaceHex);
    const whiteRatio = contrastRatio(towardWhite, surfaceHex);
    if (Math.max(blackRatio, whiteRatio) >= minRatio) {
      return blackRatio >= whiteRatio ? towardBlack : towardWhite;
    }
    if (step === 20) return blackRatio >= whiteRatio ? towardBlack : towardWhite;
  }
  return normalized;
}

export interface AccentPalette {
  brand: string;
  brandStrong: string;
  onBrand: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  focus: string;
}

/** Dérive toutes les variations depuis la couleur choisie, pour un thème donné. */
export function deriveAccentPalette(hexInput: string, theme: "light" | "dark"): AccentPalette | null {
  const normalized = normalizeHex(hexInput);
  if (!normalized) return null;
  const surface = theme === "dark" ? DARK_SURFACE_HEX : LIGHT_SURFACE_HEX;
  const brand = ensureContrastOnSurface(normalized, surface, 4.5);
  const brandStrong =
    theme === "dark" ? mixHex(brand, "#ffffff", 0.15) : mixHex(brand, "#000000", 0.18);
  return {
    brand,
    brandStrong,
    onBrand: bestOnColor(brand),
    accent: brand,
    accentSoft: mixHex(brand, surface, theme === "dark" ? 0.82 : 0.9),
    onAccent: bestOnColor(brand),
    focus: brand,
  };
}

const ACCENT_VARS = [
  "--brand",
  "--brand-strong",
  "--on-brand",
  "--accent",
  "--accent-soft",
  "--on-accent",
  "--focus",
] as const;

export function applyAccentPalette(palette: AccentPalette): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement.style;
  root.setProperty("--brand", palette.brand);
  root.setProperty("--brand-strong", palette.brandStrong);
  root.setProperty("--on-brand", palette.onBrand);
  root.setProperty("--accent", palette.accent);
  root.setProperty("--accent-soft", palette.accentSoft);
  root.setProperty("--on-accent", palette.onAccent);
  root.setProperty("--focus", palette.focus);
}

export function clearAccentOverrides(): void {
  if (typeof document === "undefined") return;
  for (const name of ACCENT_VARS) document.documentElement.style.removeProperty(name);
}

export function currentTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Réapplique l'accent stocké (ou retire les surcharges si aucun/échec). */
export function applyStoredAccent(): string | null {
  if (typeof document === "undefined") return null;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(ACCENT_STORAGE_KEY);
  } catch {
    stored = null;
  }
  const palette = stored ? deriveAccentPalette(stored, currentTheme()) : null;
  if (!palette) {
    clearAccentOverrides();
    return null;
  }
  applyAccentPalette(palette);
  return stored ? normalizeHex(stored) : null;
}

export const ACCENT_CHANGED_EVENT = "mpl-accent-changed";

function notifyAccentChanged(): void {
  try {
    window.dispatchEvent(new Event(ACCENT_CHANGED_EVENT));
  } catch {
    // ignore
  }
}

/** Valide, persiste et applique un accent. `null` = réinitialisation (défaut CSS bleu). */
export function applyAccentColor(hexInput: string | null): AccentPalette | null {
  if (typeof document === "undefined") return null;
  if (hexInput === null) {
    try {
      localStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch {
      // ignore
    }
    clearAccentOverrides();
    notifyAccentChanged();
    return null;
  }
  const palette = deriveAccentPalette(hexInput, currentTheme());
  if (!palette) return null;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, normalizeHex(hexInput) as string);
  } catch {
    // ignore
  }
  applyAccentPalette(palette);
  notifyAccentChanged();
  return palette;
}

export function loadStoredAccent(): string | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACCENT_STORAGE_KEY);
    return raw ? normalizeHex(raw) : null;
  } catch {
    return null;
  }
}
