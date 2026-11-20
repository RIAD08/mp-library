/**
 * HTTP helper with a hard timeout, bounded retries, bounded body reads and
 * structured results. Native fetch only: the project does not gain a runtime
 * dependency.
 */

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export type HttpRequestOptions = {
  method?: "GET" | "HEAD" | "POST" | "OPTIONS";
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  /** Number of *additional* attempts after the first one. */
  retries?: number;
  backoffMs?: number;
  fetchImpl?: FetchLike;
  retryStatuses?: number[];
  redirect?: RequestRedirect;
  /** Hard cap on the response body; the transfer is cancelled beyond it. */
  maxBytes?: number;
};

export type HttpResponse = {
  status: number;
  ok: boolean;
  ms: number;
  attempts: number;
  headers: Headers;
  body: string;
  /** Sanitized error category, never a full URL or header value. */
  error: string | null;
  timedOut: boolean;
  /** True when Vercel Bot Protection answered with a challenge. */
  challenged: boolean;
  /** True when the body exceeded `maxBytes` and was cut/cancelled. */
  truncated: boolean;
};

export const DEFAULT_TIMEOUT_MS = 10_000;
export const DEFAULT_BACKOFF_MS = 600;
export const DEFAULT_MAX_BODY_BYTES = 512 * 1024;
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];
const MAX_BACKOFF_MS = 5_000;

/**
 * Transparent monitoring identity. We never impersonate a browser: if Vercel
 * Bot Protection challenges this agent, the challenge is reported as BLOCKED
 * instead of being worked around.
 */
export const MONITOR_USER_AGENT = "mp-library-monitor/1.0 (+https://github.com/RIAD08/mp-library)";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isVercelChallenge(status: number, headers: Headers): boolean {
  if (status !== 429 && status !== 403) return false;
  const mitigation = headers.get("x-vercel-mitigated");
  if (mitigation && /challenge/i.test(mitigation)) return true;
  return headers.get("x-vercel-challenge-token") !== null;
}

function errorName(error: unknown): string {
  if (error instanceof Error) return error.name || "Error";
  return "network_error";
}

type BoundedBody = { body: string; truncated: boolean };

function decodeBytes(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

/**
 * Read at most `maxBytes` from the response. A declared Content-Length above
 * the cap aborts the transfer without downloading anything; a streamed body is
 * cut at the cap and the reader is cancelled, so a hostile or broken upstream
 * can never exhaust the runner memory.
 */
async function readBoundedBody(response: Response, maxBytes: number): Promise<BoundedBody> {
  const declared = Number(response.headers.get("content-length") ?? Number.NaN);
  if (Number.isFinite(declared) && declared > maxBytes) {
    try {
      await response.body?.cancel();
    } catch {
      // Cancelling an already-closed body is not an error worth reporting.
    }
    return { body: "", truncated: true };
  }

  const stream = response.body;
  if (!stream || typeof stream.getReader !== "function") {
    const text = await response.text();
    const bytes = Buffer.byteLength(text, "utf8");
    if (bytes <= maxBytes) return { body: text, truncated: false };
    const cut = Buffer.from(text, "utf8").subarray(0, maxBytes);
    return { body: decodeBytes(cut), truncated: true };
  }

  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
      const remaining = maxBytes - total;
      if (chunk.byteLength > remaining) {
        chunks.push(chunk.subarray(0, remaining));
        total = maxBytes;
        truncated = true;
        break;
      }
      chunks.push(chunk);
      total += chunk.byteLength;
    }
  } finally {
    if (truncated) {
      try {
        await reader.cancel();
      } catch {
        // The body may already be closed by the abort signal.
      }
    }
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { body: decodeBytes(merged), truncated };
}

export async function httpRequest(url: string, options: HttpRequestOptions = {}): Promise<HttpResponse> {
  const method = options.method ?? "GET";
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retries = Math.max(0, options.retries ?? 1);
  const backoffMs = options.backoffMs ?? DEFAULT_BACKOFF_MS;
  const retryStatuses = options.retryStatuses ?? RETRYABLE_STATUSES;
  const maxBytes = Math.max(1, options.maxBytes ?? DEFAULT_MAX_BODY_BYTES);
  const fetchImpl = options.fetchImpl ?? fetch;

  const started = Date.now();
  let attempts = 0;
  let lastError: string | null = null;
  let timedOut = false;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (attempt > 0) {
      await sleep(Math.min(backoffMs * 2 ** (attempt - 1), MAX_BACKOFF_MS));
    }

    attempts += 1;
    try {
      const response = await fetchImpl(url, {
        method,
        headers: {
          "user-agent": MONITOR_USER_AGENT,
          ...options.headers,
        },
        body: options.body,
        redirect: options.redirect ?? "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });

      const challenged = isVercelChallenge(response.status, response.headers);
      const { body, truncated } = await readBoundedBody(response, maxBytes);

      const result: HttpResponse = {
        status: response.status,
        ok: response.ok,
        ms: Date.now() - started,
        attempts,
        headers: response.headers,
        body,
        error: null,
        timedOut: false,
        challenged,
        truncated,
      };

      if (retryStatuses.includes(response.status) && !challenged && attempt < retries) {
        lastError = `HTTP ${response.status}`;
        continue;
      }

      return result;
    } catch (error) {
      lastError = errorName(error);
      timedOut = lastError === "TimeoutError" || lastError === "AbortError";
      if (attempt >= retries) break;
    }
  }

  return {
    status: 0,
    ok: false,
    ms: Date.now() - started,
    attempts,
    headers: new Headers(),
    body: "",
    error: lastError ?? "network_error",
    timedOut,
    challenged: false,
    truncated: false,
  };
}
