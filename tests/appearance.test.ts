import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  bestOnColor,
  contrastRatio,
  ensureContrastOnSurface,
  hslToRgb,
  normalizeHex,
  parseHex,
  parseHslString,
  parseRgbString,
  rgbToHex,
  rgbToHsl,
  deriveAccentPalette,
  DARK_SURFACE_HEX,
  LIGHT_SURFACE_HEX,
} from "../lib/appearance.ts";

describe("formats de couleur", () => {
  test("HEX : court, long, avec #, invalides rejetés", () => {
    assert.equal(normalizeHex("#2456C8"), "#2456c8");
    assert.equal(normalizeHex("abc"), "#aabbcc");
    assert.equal(normalizeHex("  #0F0 "), "#00ff00");
    assert.equal(normalizeHex("#12345"), null);
    assert.equal(normalizeHex("#gggggg"), null);
    assert.equal(normalizeHex(""), null);
    assert.equal(normalizeHex("bleu"), null);
  });

  test("RGB / HSL : parsing et validation des bornes", () => {
    assert.deepEqual(parseRgbString("rgb(36, 86, 200)"), { r: 36, g: 86, b: 200 });
    assert.equal(parseRgbString("rgb(300, 0, 0)"), null);
    assert.equal(parseRgbString("36,86,200"), null);
    assert.deepEqual(parseHslString("hsl(221, 82%, 46%)"), { h: 221, s: 82, l: 46 });
    assert.equal(parseHslString("hsl(400, 82%, 46%)"), null);
    assert.equal(parseHslString("hsl(10, 120%, 46%)"), null);
  });

  test("conversions RGB↔HEX↔HSL cohérentes (±1 d'arrondi HSL entier)", () => {
    const rgb = parseHex("#2456c8")!;
    assert.equal(rgbToHex(rgb), "#2456c8");
    const hsl = rgbToHsl(rgb);
    const roundTrip = hslToRgb(hsl);
    assert.ok(Math.abs(roundTrip.r - rgb.r) <= 2);
    assert.ok(Math.abs(roundTrip.g - rgb.g) <= 2);
    assert.ok(Math.abs(roundTrip.b - rgb.b) <= 2);
  });
});

describe("contraste et dérivations", () => {
  test("bestOnColor choisit le texte le plus lisible", () => {
    assert.equal(bestOnColor("#000000"), "#ffffff");
    assert.equal(bestOnColor("#ffffff"), "#111111");
    assert.ok(contrastRatio(bestOnColor("#facc15"), "#facc15") >= 4.5);
  });

  test("ensureContrastOnSurface atteint 4.5:1 pour des couleurs extrêmes, clair et sombre", () => {
    for (const surface of [LIGHT_SURFACE_HEX, DARK_SURFACE_HEX]) {
      for (const hex of ["#facc15", "#22c55e", "#38bdf8", "#f472b6", "#2456c8", "#dc2626"]) {
        const adjusted = ensureContrastOnSurface(hex, surface, 4.5);
        assert.ok(
          contrastRatio(adjusted, surface) >= 4.5,
          `${hex} ajustée en ${adjusted} insuffisante sur ${surface}`,
        );
      }
    }
  });

  test("palette dérivée : hex valides, onBrand lisible, soft distinct", () => {
    for (const theme of ["light", "dark"] as const) {
      const palette = deriveAccentPalette("#7c3aed", theme);
      assert.ok(palette);
      for (const value of Object.values(palette)) {
        assert.match(value, /^#[0-9a-f]{6}$/);
      }
      assert.ok(contrastRatio(palette.onBrand, palette.brand) >= 4.5);
      assert.notEqual(palette.accentSoft, palette.brand);
      assert.equal(palette.focus, palette.brand);
    }
  });

  test("indépendance thème/couleur : même accent, palettes adaptées par thème", () => {
    const light = deriveAccentPalette("#f59e0b", "light")!;
    const dark = deriveAccentPalette("#f59e0b", "dark")!;
    assert.notEqual(light.brand, dark.brand);
    assert.ok(contrastRatio(light.brand, LIGHT_SURFACE_HEX) >= 4.5);
    assert.ok(contrastRatio(dark.brand, DARK_SURFACE_HEX) >= 4.5);
    assert.ok(contrastRatio(light.onBrand, light.brand) >= 4.5);
    assert.ok(contrastRatio(dark.onBrand, dark.brand) >= 4.5);
  });

  test("couleur invalide : palette null", () => {
    assert.equal(deriveAccentPalette("pas-une-couleur", "light"), null);
    assert.equal(deriveAccentPalette("#12345", "dark"), null);
  });
});
