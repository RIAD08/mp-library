import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { ReportMode } from "./types.ts";

/**
 * Signed envelope shared with the Google Apps Script receiver
 * (`docs/monitoring/apps-script/Code.gs`).
 *
 * canonical = "v1" <US> timestamp <US> nonce <US> sha256(version <LF> mode <LF>
 *             dedupeKey <LF> subject <LF> text <LF> html)
 * signature = HMAC-SHA256(canonical, secret) as lowercase hex
 *
 * The same secret is interpreted as a UTF-8 string on both sides, so a
 * 64-character hex value is a 64-byte key and not a 32-byte binary key.
 */

const VERSION = 1;
const UNIT_SEPARATOR = "\u0001";
const MIN_SECRET_LENGTH = 32;
const MAX_PAST_SKEW_MS = 5 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 60 * 1000;
/**
 * Payload caps shared with the Apps Script receiver (`Code.gs`). Both sides
 * count UTF-16 code units (JavaScript `.length`), so the client and receiver
 * agree byte-for-byte on what is accepted.
 */
export const MAX_HTML_CHARS = 280_000;
export const MAX_TEXT_CHARS = 60_000;

export type SignedFields = {
  mode: ReportMode;
  dedupeKey: string;
  subject: string;
  text: string;
  html: string;
};

export type SignedEnvelope = SignedFields & {
  version: 1;
  timestamp: number;
  nonce: string;
  signature: string;
};

export type VerifyResult =
  | { ok: true; envelope: SignedEnvelope }
  | { ok: false; reason: "malformed" | "weak_secret" | "expired" | "replay" | "bad_signature" | "too_large" };

export function isValidSecret(secret: string | null | undefined): secret is string {
  return typeof secret === "string" && secret.trim().length >= MIN_SECRET_LENGTH;
}

export function computeDigest(fields: SignedFields): string {
  const material = [
    String(VERSION),
    fields.mode,
    fields.dedupeKey,
    fields.subject,
    fields.text,
    fields.html,
  ].join("\n");
  return createHash("sha256").update(material, "utf8").digest("hex");
}

export function canonicalString(timestamp: number, nonce: string, digest: string): string {
  return ["v1", String(timestamp), nonce, digest].join(UNIT_SEPARATOR);
}

export function hmacHex(canonical: string, secret: string): string {
  return createHmac("sha256", secret).update(canonical, "utf8").digest("hex");
}

export function signEnvelope(
  secret: string,
  fields: SignedFields,
  now: number = Date.now(),
  nonce: string = randomUUID(),
): SignedEnvelope {
  if (!isValidSecret(secret)) {
    throw new Error("Secret HMAC trop court (32 caractères minimum)");
  }
  const digest = computeDigest(fields);
  const signature = hmacHex(canonicalString(now, nonce, digest), secret);
  return {
    version: VERSION,
    timestamp: now,
    nonce,
    mode: fields.mode,
    dedupeKey: fields.dedupeKey,
    subject: fields.subject,
    text: fields.text,
    html: fields.html,
    signature,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readFields(value: Record<string, unknown>): SignedFields | null {
  const { mode, dedupeKey, subject, text, html } = value;
  if (mode !== "daily" && mode !== "test") return null;
  if (typeof dedupeKey !== "string" || dedupeKey.length === 0 || dedupeKey.length > 120) return null;
  if (typeof subject !== "string" || subject.length === 0 || subject.length > 220) return null;
  if (typeof text !== "string" || text.length === 0) return null;
  if (typeof html !== "string" || html.length === 0) return null;
  return { mode, dedupeKey, subject, text, html };
}

function safeEqualHex(expected: string, received: string): boolean {
  if (expected.length !== received.length) return false;
  try {
    return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(received, "hex"));
  } catch {
    return false;
  }
}

/**
 * Verify an untrusted envelope. `isNonceSeen` implements replay protection;
 * the Apps Script receiver uses CacheService for the same purpose.
 */
export function verifyEnvelope(
  secret: string,
  candidate: unknown,
  now: number = Date.now(),
  isNonceSeen?: (nonce: string) => boolean,
): VerifyResult {
  if (!isValidSecret(secret)) return { ok: false, reason: "weak_secret" };
  if (!isRecord(candidate)) return { ok: false, reason: "malformed" };
  if (candidate.version !== VERSION) return { ok: false, reason: "malformed" };

  const fields = readFields(candidate);
  if (!fields) return { ok: false, reason: "malformed" };

  const timestamp = candidate.timestamp;
  const nonce = candidate.nonce;
  const signature = candidate.signature;
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp)) {
    return { ok: false, reason: "malformed" };
  }
  if (typeof nonce !== "string" || nonce.length < 16 || nonce.length > 80) {
    return { ok: false, reason: "malformed" };
  }
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) {
    return { ok: false, reason: "malformed" };
  }
  if (fields.html.length > MAX_HTML_CHARS || fields.text.length > MAX_TEXT_CHARS) {
    return { ok: false, reason: "too_large" };
  }

  const age = now - timestamp;
  if (age > MAX_PAST_SKEW_MS || age < -MAX_FUTURE_SKEW_MS) {
    return { ok: false, reason: "expired" };
  }

  const digest = computeDigest(fields);
  const expected = hmacHex(canonicalString(timestamp, nonce, digest), secret);
  if (!safeEqualHex(expected, signature.toLowerCase())) {
    return { ok: false, reason: "bad_signature" };
  }

  if (isNonceSeen?.(nonce)) {
    return { ok: false, reason: "replay" };
  }

  return {
    ok: true,
    envelope: {
      version: VERSION,
      timestamp,
      nonce,
      ...fields,
      signature: signature.toLowerCase(),
    },
  };
}
