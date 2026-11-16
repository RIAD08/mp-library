import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, test } from "node:test";

import {
  ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT,
  buildGtagSrc,
  gaDisableKey,
  isValidMeasurementId,
} from "../lib/analytics.ts";

const projectRoot = process.cwd();

function walk(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    return /\.(ts|tsx)$/.test(entry.name) ? [fullPath] : [];
  });
}

const sourceFiles = ["app", "components", "lib", "data"].flatMap((folder) =>
  walk(join(projectRoot, folder)),
);

describe("identifiant de mesure GA4", () => {
  test("accepte un identifiant de mesure plausible", () => {
    assert.equal(isValidMeasurementId("G-ABC1234567"), true);
    assert.equal(isValidMeasurementId("G-ABCDEF"), true);
  });

  test("tolère les espaces autour de la valeur", () => {
    assert.equal(isValidMeasurementId("  G-ABC1234567  "), true);
  });

  test("refuse un conteneur Google Tag Manager", () => {
    assert.equal(isValidMeasurementId("GTM-WCGBBNQX"), false);
    assert.equal(isValidMeasurementId("GTM-ABC123"), false);
  });

  test("refuse les valeurs vides ou malformées", () => {
    assert.equal(isValidMeasurementId(""), false);
    assert.equal(isValidMeasurementId("   "), false);
    assert.equal(isValidMeasurementId("G-"), false);
    assert.equal(isValidMeasurementId("G-AB12"), false);
    assert.equal(isValidMeasurementId("g-abcdef"), false);
    assert.equal(isValidMeasurementId("UA-12345-1"), false);
    assert.equal(isValidMeasurementId("G-ABC DEF"), false);
    assert.equal(isValidMeasurementId(null), false);
    assert.equal(isValidMeasurementId(undefined), false);
  });

  test("construit l'URL gtag.js sans identifiant en dur", () => {
    assert.equal(
      buildGtagSrc("G-ABC1234567"),
      "https://www.googletagmanager.com/gtag/js?id=G-ABC1234567",
    );
  });
});

describe("Consent Mode v2", () => {
  test("refuse tous les consentements par défaut", () => {
    for (const key of [
      'analytics_storage:"denied"',
      'ad_storage:"denied"',
      'ad_user_data:"denied"',
      'ad_personalization:"denied"',
    ]) {
      assert.ok(
        ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes(key),
        `consentement par défaut manquant : ${key}`,
      );
    }
    assert.ok(
      ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes('"consent","default"'),
      "le script d'amorce doit déclarer un consentement par défaut",
    );
  });

  test("l'amorce ne charge aucun script tiers", () => {
    assert.ok(
      !ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("googletagmanager"),
      "l'amorce ne doit contacter aucun serveur",
    );
    assert.ok(!ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("fetch("));
    assert.ok(!ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("sendBeacon"));
  });
});

describe("absence d'installation Analytics en double", () => {
  test("une seule source construit l'URL gtag.js", () => {
    const filesWithGtagUrl = sourceFiles
      .filter((file) => readFileSync(file, "utf8").includes("googletagmanager.com"))
      .map((file) => relative(projectRoot, file).replaceAll("\\", "/"));

    assert.deepEqual(filesWithGtagUrl, ["lib/analytics.ts"]);
  });

  test("un seul composant charge le script gtag.js", () => {
    const filesUsingBuilder = sourceFiles
      .filter((file) => !file.endsWith("analytics.ts"))
      .filter((file) => readFileSync(file, "utf8").includes("buildGtagSrc("))
      .map((file) => relative(projectRoot, file).replaceAll("\\", "/"));

    assert.deepEqual(filesUsingBuilder, ["components/GoogleAnalytics.tsx"]);
  });

  test("aucun identifiant de conteneur GTM n'est utilisé", () => {
    const offenders = sourceFiles
      .filter((file) => /GTM-[A-Z0-9]{4,}/.test(readFileSync(file, "utf8")))
      .map((file) => relative(projectRoot, file).replaceAll("\\", "/"));

    assert.deepEqual(offenders, []);
  });

  test("le layout monte une seule fois Analytics et la bannière", () => {
    const layout = readFileSync(join(projectRoot, "app/layout.tsx"), "utf8");
    assert.equal(layout.match(/<GoogleAnalytics \/>/g)?.length, 1);
    assert.equal(layout.match(/<ConsentBanner \/>/g)?.length, 1);
    assert.equal(layout.match(/ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT/g)?.length, 2);
  });

  test("aucun page_view manuel en dehors du composant Analytics", () => {
    const filesWithPageView = sourceFiles
      .filter((file) => readFileSync(file, "utf8").includes('"page_view"'))
      .map((file) => relative(projectRoot, file).replaceAll("\\", "/"));

    assert.deepEqual(filesWithPageView, ["components/GoogleAnalytics.tsx"]);
  });

  test("aucun événement file_download manuel (mesure améliorée uniquement)", () => {
    const filesWithDownload = sourceFiles
      .filter((file) => readFileSync(file, "utf8").includes("file_download"))
      .map((file) => relative(projectRoot, file).replaceAll("\\", "/"));

    assert.deepEqual(filesWithDownload, []);
  });

  test("aucune donnée personnelle envoyée dans les événements", () => {
    const component = readFileSync(
      join(projectRoot, "components/GoogleAnalytics.tsx"),
      "utf8",
    );

    for (const forbidden of [
      "email",
      "e-mail",
      "user_email",
      "message",
      "feedback",
      "telephone",
    ]) {
      assert.ok(
        !component.toLowerCase().includes(forbidden),
        `donnée personnelle potentielle dans le composant Analytics : ${forbidden}`,
      );
    }
  });

  test("le retrait de consentement coupe l'envoi via ga-disable", () => {
    const component = readFileSync(
      join(projectRoot, "components/GoogleAnalytics.tsx"),
      "utf8",
    );

    assert.ok(component.includes("gaDisableKey"), "ga-disable doit être utilisé");
    assert.ok(
      component.includes("setCollectionDisabled(true)"),
      "le retrait doit couper la collecte",
    );
    assert.ok(
      component.includes("clearAnalyticsCookies()"),
      "le retrait doit supprimer les cookies de mesure",
    );
  });

  test("la clé ga-disable correspond au mécanisme officiel de gtag.js", () => {
    assert.equal(gaDisableKey("G-ABC1234567"), "ga-disable-G-ABC1234567");
  });

  test("l'amorce attend la mise à jour du consentement avant d'envoyer", () => {
    assert.ok(ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("wait_for_update:500"));
    assert.ok(ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("window.dataLayer"));
    assert.ok(ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT.includes("window.gtag"));
  });
});
