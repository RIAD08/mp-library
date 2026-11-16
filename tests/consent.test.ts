import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  CONSENT_STORAGE_KEY,
  isConsentValue,
  parseStoredConsent,
  readConsent,
  writeConsent,
} from "../lib/consent.ts";

describe("consentement : validation des valeurs", () => {
  test("accepte uniquement « granted » et « denied »", () => {
    assert.equal(isConsentValue("granted"), true);
    assert.equal(isConsentValue("denied"), true);
    assert.equal(isConsentValue("accepted"), false);
    assert.equal(isConsentValue(true), false);
    assert.equal(isConsentValue(null), false);
  });
});

describe("consentement : lecture du stockage", () => {
  test("lit un enregistrement courant", () => {
    const raw = JSON.stringify({
      value: "granted",
      version: 1,
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    assert.equal(parseStoredConsent(raw), "granted");
  });

  test("lit encore l'ancien format texte", () => {
    assert.equal(parseStoredConsent("denied"), "denied");
  });

  test("ignore les valeurs absentes, corrompues ou inconnues", () => {
    assert.equal(parseStoredConsent(null), null);
    assert.equal(parseStoredConsent(""), null);
    assert.equal(parseStoredConsent("{"), null);
    assert.equal(parseStoredConsent("{}"), null);
    assert.equal(parseStoredConsent(JSON.stringify({ value: "maybe" })), null);
    assert.equal(parseStoredConsent(JSON.stringify("granted")), null);
  });

  test("ne lit rien hors navigateur", () => {
    assert.equal(readConsent(), null);
  });

  test("n'échoue pas à l'écriture hors navigateur", () => {
    assert.doesNotThrow(() => writeConsent("granted"));
  });

  test("la clé de stockage est stable et versionnée", () => {
    assert.equal(CONSENT_STORAGE_KEY, "mp-library-consent-v1");
  });
});
