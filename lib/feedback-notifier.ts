import { createHmac, randomUUID } from "node:crypto";
import { feedbackTypeLabels, type FeedbackInput } from "@/lib/feedback-validation";

type NotifierConfig = {
  url: string;
  secret: string;
};

const REQUEST_TIMEOUT_MS = 10_000;
const MIN_SECRET_LENGTH = 32;

/**
 * Notifications are restricted to Production. Preview and local runs never
 * send email, even if the webhook variables happen to be present.
 */
export function notificationsEnabledForEnvironment() {
  return process.env.VERCEL_ENV === "production";
}

function readNotifierConfig(): NotifierConfig | null {
  if (!notificationsEnabledForEnvironment()) return null;

  const url = process.env.FEEDBACK_WEBHOOK_URL?.trim();
  const secret = process.env.FEEDBACK_WEBHOOK_SECRET?.trim();

  if (!url || !secret || secret.length < MIN_SECRET_LENGTH) return null;
  return { url, secret };
}

export function feedbackNotifierConfigured() {
  return readNotifierConfig() !== null;
}

/**
 * Canonical string must stay in sync with `canonicalString_` in the
 * Google Apps Script receiver (docs/feedback-email/Code.gs).
 */
function canonicalString(
  input: FeedbackInput,
  stored: { id: string; createdAt: string },
  timestamp: number,
  nonce: string,
) {
  return [
    "v1",
    String(timestamp),
    nonce,
    stored.id,
    input.type,
    input.name ?? "",
    input.email ?? "",
    stored.createdAt,
    input.message,
  ].join("\u0001");
}

export async function sendFeedbackNotification(
  input: FeedbackInput,
  stored: { id: string; createdAt: string },
) {
  const config = readNotifierConfig();
  if (!config) {
    throw new Error("Notification non configurée");
  }

  const timestamp = Date.now();
  const nonce = randomUUID();
  const canonical = canonicalString(input, stored, timestamp, nonce);
  const signature = createHmac("sha256", config.secret)
    .update(canonical, "utf8")
    .digest("hex");

  const response = await fetch(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      version: 1,
      id: stored.id,
      timestamp,
      nonce,
      signature,
      payload: {
        type: input.type,
        typeLabel: feedbackTypeLabels[input.type],
        name: input.name,
        email: input.email,
        message: input.message,
        createdAt: stored.createdAt,
      },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
  } | null;

  if (!response.ok || !data?.ok) {
    const reason = data?.error ? String(data.error).slice(0, 100) : `HTTP ${response.status}`;
    throw new Error(`Webhook refusé (${reason})`);
  }
}
