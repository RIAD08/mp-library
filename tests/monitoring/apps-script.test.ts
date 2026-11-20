import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import { createContext, runInContext } from "node:vm";

import { signEnvelope, type SignedFields } from "../../scripts/report/sign.ts";

const SECRET = "a".repeat(64);
const SOURCE = readFileSync(
  join(process.cwd(), "docs", "monitoring", "apps-script", "Code.gs"),
  "utf8",
);

type ReceiverReply = {
  ok: boolean;
  delivered?: boolean;
  duplicate?: boolean;
  error?: string;
};

type Harness = {
  post: (envelope: unknown) => ReceiverReply;
  postRaw: (raw: string) => ReceiverReply;
  get: () => ReceiverReply;
  checkDailyReport: () => void;
  emails: Array<Record<string, unknown>>;
  properties: Map<string, string>;
  cache: Map<string, string>;
};

/** Same local date the receiver computes with Utilities.formatDate. */
export function casablancaDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatCasablanca(date: Date, timeZone: string, format: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: string) => parts.find((candidate) => candidate.type === type)?.value ?? "";
  if (format === "yyyy-MM-dd") return `${part("year")}-${part("month")}-${part("day")}`;
  if (format === "H") return String(Number(part("hour")));
  return "";
}

function createHarness(
  secret: string | null = SECRET,
  now?: Date,
  onSendEmail?: (message: Record<string, unknown>) => void,
): Harness {
  const properties = new Map<string, string>();
  if (secret !== null) properties.set("REPORT_HMAC_SECRET", secret);
  const cache = new Map<string, string>();
  const emails: Array<Record<string, unknown>> = [];
  const fixedNow = now ? now.getTime() : null;

  class SandboxDate extends Date {
    constructor(value?: number) {
      if (value === undefined) super(fixedNow ?? Date.now());
      else super(value);
    }

    static now(): number {
      return fixedNow ?? Date.now();
    }
  }

  const output = (text: string) => ({
    text,
    mimeType: "",
    setMimeType(mimeType: string) {
      this.mimeType = mimeType;
      return this;
    },
    getContent() {
      return this.text;
    },
  });

  const context = createContext({
    console: { log: () => undefined, error: () => undefined },
    JSON,
    Number,
    String,
    isFinite,
    Date: SandboxDate,
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => output(text),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key: string) => properties.get(key) ?? null,
        setProperty: (key: string, value: string) => {
          properties.set(key, value);
        },
        deleteProperty: (key: string) => {
          properties.delete(key);
        },
        getProperties: () => Object.fromEntries(properties),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (key: string) => cache.get(key) ?? null,
        put: (key: string, value: string) => {
          cache.set(key, value);
        },
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      Charset: { UTF_8: "UTF_8" },
      formatDate: (date: Date, timeZone: string, format: string) =>
        formatCasablanca(date, timeZone, format),
      computeDigest: (_algorithm: string, value: string) =>
        Array.from(createHash("sha256").update(String(value), "utf8").digest()),
      computeHmacSha256Signature: (value: string, key: string) =>
        Array.from(createHmac("sha256", String(key)).update(String(value), "utf8").digest()),
    },
    MailApp: {
      sendEmail: (message: Record<string, unknown>) => {
        if (onSendEmail) onSendEmail(message);
        emails.push(message);
      },
    },
  });

  runInContext(
    `${SOURCE}\n;globalThis.__doGet = doGet; globalThis.__doPost = doPost; globalThis.__checkDailyReport = checkDailyReport;`,
    context,
  );
  const sandbox = context as unknown as {
    __doPost: (event: { postData: { contents: string } }) => { text: string };
    __doGet: () => { text: string };
    __checkDailyReport: () => void;
  };

  return {
    post: (envelope: unknown) => JSON.parse(sandbox.__doPost({ postData: { contents: JSON.stringify(envelope) } }).text),
    postRaw: (raw: string) => JSON.parse(sandbox.__doPost({ postData: { contents: raw } }).text),
    get: () => JSON.parse(sandbox.__doGet().text),
    checkDailyReport: () => sandbox.__checkDailyReport(),
    emails,
    properties,
    cache,
  };
}

const TODAY = casablancaDate(new Date());

const FIELDS: SignedFields = {
  mode: "daily",
  dedupeKey: `daily:${TODAY}`,
  subject: `[MP LIBRARY] Rapport quotidien — ${TODAY} — OK`,
  text: "Rapport texte",
  html: "<p>Rapport HTML</p>",
};

describe("Apps Script : réception signée", () => {
  test("accepte une enveloppe valide et envoie un seul email", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(reply.ok, true);
    assert.equal(reply.delivered, true);
    assert.equal(harness.emails.length, 1);
    assert.equal(harness.emails[0].subject, FIELDS.subject);
    assert.equal(harness.emails[0].to, "hourmatriad07@gmail.com");
    assert.equal(harness.properties.get(`sent:daily:${TODAY}`) !== undefined, true);
  });

  test("un second envoi pour la même date est un doublon sans second email", () => {
    const harness = createHarness();
    const first = harness.post(signEnvelope(SECRET, FIELDS));
    const second = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(first.delivered, true);
    assert.equal(second.ok, true);
    assert.equal(second.duplicate, true);
    assert.equal(second.delivered, false);
    assert.equal(harness.emails.length, 1);
  });

  test("un mode test utilise une clé distincte sans bloquer le rapport quotidien", () => {
    const harness = createHarness();
    const testKey = `test:${TODAY}:abc`;
    harness.post(signEnvelope(SECRET, { ...FIELDS, mode: "test", dedupeKey: testKey }));
    harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(harness.emails.length, 2);
    assert.equal(harness.properties.has(`sent:${testKey}`), true);
    assert.equal(harness.properties.has(`sent:daily:${TODAY}`), true);
  });

  test("une clé quotidienne périmée est refusée sans consommer le créneau", () => {
    const harness = createHarness();
    const reply = harness.post(
      signEnvelope(SECRET, { ...FIELDS, dedupeKey: "daily:1999-01-01" }),
    );

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "stale_dedupe_key");
    assert.equal(harness.emails.length, 0);
    assert.equal(
      [...harness.properties.keys()].some((key) => key.startsWith("sent:")),
      false,
    );
  });

  test("une clé hors format est refusée", () => {
    for (const dedupeKey of ["2026-11-19", "daily:19-11-2026", "test:2026-11-19:abc:def"]) {
      const harness = createHarness();
      const reply = harness.post(signEnvelope(SECRET, { ...FIELDS, dedupeKey }));
      assert.equal(reply.ok, false, dedupeKey);
      assert.equal(reply.error, "bad_dedupe_key", dedupeKey);
      assert.equal(harness.emails.length, 0, dedupeKey);
    }
  });

  test("une signature invalide est refusée sans email", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const tampered = { ...envelope, signature: "b".repeat(64) };
    const reply = harness.post(tampered);

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "bad_signature");
    assert.equal(harness.emails.length, 0);
  });

  test("une charge utile modifiée est refusée", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const reply = harness.post({ ...envelope, html: "<p>Falsifié</p>" });

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "bad_signature");
    assert.equal(harness.emails.length, 0);
  });

  test("un horodatage expiré est refusé", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS, Date.now() - 10 * 60 * 1000));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "expired");
    assert.equal(harness.emails.length, 0);
  });

  test("un horodatage trop en avance est refusé", () => {
    const harness = createHarness();
    const reply = harness.post(signEnvelope(SECRET, FIELDS, Date.now() + 5 * 60 * 1000));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "expired");
  });

  test("un rejeu strict du même nonce est refusé", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    assert.equal(harness.post(envelope).ok, true);
    const replay = harness.post(envelope);

    assert.equal(replay.ok, false);
    assert.equal(replay.error, "replay");
    assert.equal(harness.emails.length, 1);
  });

  test("un secret absent empêche tout envoi", () => {
    const harness = createHarness(null);
    const reply = harness.post(signEnvelope(SECRET, FIELDS));

    assert.equal(reply.ok, false);
    assert.equal(reply.error, "not_configured");
    assert.equal(harness.emails.length, 0);
  });

  test("une version inconnue est refusée", () => {
    const harness = createHarness();
    const envelope = signEnvelope(SECRET, FIELDS);
    const reply = harness.post({ ...envelope, version: 2 });
    assert.equal(reply.ok, false);
    assert.equal(reply.error, "unsupported_version");
  });
});

describe("Apps Script : détection de rapport manquant", () => {
  function atUtcHour(hour: number): Date {
    const now = new Date();
    now.setUTCHours(hour, 0, 0, 0);
    return now;
  }

  test("alerte une seule fois après 9 h locales quand aucun rapport n'est reçu", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness(SECRET, now);

    harness.checkDailyReport();
    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
    assert.match(String(harness.emails[0].subject), new RegExp(localNow));
    assert.equal(harness.properties.has(`deadman:${localNow}`), true);
  });

  test("aucune alerte avant 9 h locales", () => {
    const harness = createHarness(SECRET, atUtcHour(5));
    harness.checkDailyReport();
    assert.equal(harness.emails.length, 0);
  });

  test("aucune alerte quand le rapport du jour est déjà reçu", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness(SECRET, now);
    harness.properties.set(`sent:daily:${localNow}`, "2026-01-01T00:00:00.000Z");

    harness.checkDailyReport();
    assert.equal(harness.emails.length, 0);
  });

  // F-A13: configuration alert when HMAC secret is missing
  test("F-A13 : secret absent → alerte de configuration envoyée (pas d'alerte rapport manquant)", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness(null, now); // no secret

    harness.checkDailyReport();

    // One configuration alert, no missing-report alert
    assert.equal(harness.emails.length, 1);
    assert.match(String(harness.emails[0].subject), /Configuration HMAC incomplète/);
    assert.match(String(harness.emails[0].body), /absent/);
    // The daily watchdog key records the alert; it is not a success marker.
    assert.equal(harness.properties.has(`deadman:${localNow}`), true);
    // No sent:daily: key either (no false success marker)
    assert.equal([...harness.properties.keys()].some((k) => k.startsWith("sent:daily:")), false);
  });

  // F-A13: configuration alert when HMAC secret is too short
  test("F-A13 : secret trop court (< 32 chars) → alerte de configuration envoyée", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness("short", now);

    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
    assert.match(String(harness.emails[0].subject), /Configuration HMAC incomplète/);
    assert.match(String(harness.emails[0].body), /trop court/);
    assert.equal(harness.properties.has(`deadman:${localNow}`), true);
    assert.equal([...harness.properties.keys()].some((k) => k.startsWith("sent:daily:")), false);
  });

  // F-A13: configuration alert is not sent before the alert hour
  test("F-A13 : pas d'alerte de configuration avant 9 h locales", () => {
    const harness = createHarness(null, atUtcHour(5));
    harness.checkDailyReport();
    assert.equal(harness.emails.length, 0);
  });

  // F-A13: configuration alert is deduplicated — not sent twice on the same day
  test("F-A13 : alerte de configuration envoyée une seule fois par jour", () => {
    const now = atUtcHour(12);
    const harness = createHarness(null, now);

    harness.checkDailyReport();
    harness.checkDailyReport();
    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
  });

  // F-A13: MailApp failure → no deduplication key set → retry on next invocation
  test("F-A13 : échec MailApp → clé non enregistrée → réessai possible", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    let attempts = 0;

    const harness = createHarness(null, now, () => {
      attempts++;
      if (attempts === 1) throw new Error("MailApp quota exceeded");
    });

    // First invocation: MailApp throws — key must NOT be recorded
    harness.checkDailyReport();
    assert.equal(harness.emails.length, 0, "no email after MailApp failure");
    assert.equal(harness.properties.has(`deadman:${localNow}`), false, "key not set after failure");

    // Second invocation: MailApp succeeds — key must be recorded
    harness.checkDailyReport();
    assert.equal(harness.emails.length, 1, "email sent on retry");
    assert.equal(harness.properties.has(`deadman:${localNow}`), true, "key set after success");
  });

  // F-A13: configuration alert uses default email when REPORT_TO_EMAIL is unset
  test("F-A13 : alerte de configuration envoyée au destinataire par défaut si REPORT_TO_EMAIL absent", () => {
    const now = atUtcHour(12);
    const harness = createHarness(null, now);
    // Ensure REPORT_TO_EMAIL is not set (harness with null secret does not set it)

    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
    assert.equal(harness.emails[0].to, "hourmatriad07@gmail.com");
  });

  // F-A13: configuration alert uses REPORT_TO_EMAIL when set
  test("F-A13 : alerte de configuration envoyée au destinataire configuré", () => {
    const now = atUtcHour(12);
    const harness = createHarness(null, now);
    harness.properties.set("REPORT_TO_EMAIL", "custom@example.com");

    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
    assert.equal(harness.emails[0].to, "custom@example.com");
  });

  // F-A13: configuration alert does not set a sent:daily: success marker
  test("F-A13 : alerte de configuration ne pose pas de marqueur sent:daily:", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness(null, now);

    harness.checkDailyReport();

    // No false successful daily-report marker
    assert.equal([...harness.properties.keys()].some((k) => k.startsWith("sent:daily:")), false);
    // The daily watchdog key is recorded, under `deadman:<date>`.
    assert.equal(harness.properties.has(`deadman:${localNow}`), true);
  });

  // F-A13: valid secret → missing-report path is used, not config alert
  test("F-A13 : secret valide → chemin rapport manquant utilisé, pas alerte config", () => {
    const now = atUtcHour(12);
    const localNow = casablancaDate(now);
    const harness = createHarness(SECRET, now);

    harness.checkDailyReport();

    assert.equal(harness.emails.length, 1);
    assert.match(String(harness.emails[0].subject), /Aucun rapport quotidien/);
    assert.equal(harness.properties.has(`deadman:${localNow}`), true);
  });
});

describe("Apps Script : entrées malformées", () => {
  test("GET est refusé", () => {
    assert.deepEqual(createHarness().get(), { ok: false, error: "method_not_allowed" });
  });

  test("un JSON invalide est refusé", () => {
    const harness = createHarness();
    assert.deepEqual(harness.postRaw("{"), { ok: false, error: "bad_json" });
    assert.equal(harness.emails.length, 0);
  });

  test("une enveloppe incomplète est refusée sans email", () => {
    const harness = createHarness();
    const reply = harness.post({ version: 1, mode: "daily" });
    assert.equal(reply.ok, false);
    assert.equal(harness.emails.length, 0);
  });
});
