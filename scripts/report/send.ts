import { httpRequest, MONITOR_USER_AGENT, type FetchLike } from "./http.ts";
import type { SignedEnvelope } from "./sign.ts";

/**
 * Delivery to the Apps Script Web App.
 *
 * Apps Script always answers HTTP 200, even for rejected requests, so the JSON
 * `ok` field is the source of truth. A duplicate answer is a success: it means
 * the report for this dedupe key was already delivered.
 */

export type SendOutcome = {
  delivered: boolean;
  duplicate: boolean;
  status: number;
  attempts: number;
  ms: number;
  error: string | null;
};

export type SendOptions = {
  webhookUrl: string;
  envelope: SignedEnvelope;
  fetchImpl?: FetchLike;
  retries?: number;
  timeoutMs?: number;
  backoffMs?: number;
};

type ReceiverResponse = {
  ok?: unknown;
  duplicate?: unknown;
  delivered?: unknown;
  error?: unknown;
};

function parseReceiverResponse(body: string): ReceiverResponse | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as ReceiverResponse;
    }
    return null;
  } catch {
    return null;
  }
}

function shortError(value: unknown): string {
  if (typeof value !== "string") return "reponse_invalide";
  return value.replace(/[^a-z0-9_-]/gi, "").slice(0, 60) || "reponse_invalide";
}

export async function sendEnvelope(options: SendOptions): Promise<SendOutcome> {
  const response = await httpRequest(options.webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": MONITOR_USER_AGENT,
    },
    body: JSON.stringify(options.envelope),
    timeoutMs: options.timeoutMs ?? 20_000,
    retries: options.retries ?? 2,
    backoffMs: options.backoffMs ?? 1_500,
    fetchImpl: options.fetchImpl,
  });

  if (response.status === 0) {
    return {
      delivered: false,
      duplicate: false,
      status: 0,
      attempts: response.attempts,
      ms: response.ms,
      error: response.timedOut ? "timeout" : (response.error ?? "network_error"),
    };
  }

  const data = parseReceiverResponse(response.body);
  if (data?.ok === true) {
    return {
      delivered: data.duplicate !== true,
      duplicate: data.duplicate === true,
      status: response.status,
      attempts: response.attempts,
      ms: response.ms,
      error: null,
    };
  }

  // A retry of our own envelope can only be rejected as a replay if the first
  // attempt was processed: the receiver stores the nonce only after MailApp
  // succeeded. Treating it as delivered avoids a false failure (and a false
  // alert) when the first HTTP response was lost.
  if (response.attempts > 1 && data && shortError(data.error) === "replay") {
    return {
      delivered: true,
      duplicate: true,
      status: response.status,
      attempts: response.attempts,
      ms: response.ms,
      error: null,
    };
  }

  const reason = data ? shortError(data.error) : `http_${response.status}`;
  return {
    delivered: false,
    duplicate: false,
    status: response.status,
    attempts: response.attempts,
    ms: response.ms,
    error: reason,
  };
}
