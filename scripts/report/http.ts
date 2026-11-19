/**
 * HTTP helper with a hard timeout, bounded retries and structured results.
 * Native fetch only: the project does not gain a runtime dependency.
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
};

export const DEFAULT_TIMEOUT_MS = 10_000;
export const DEFAULT_BACKOFF_MS = 600;
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];
const MAX_BACKOFF_MS = 5_000;

export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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

export async function httpRequest(url: string, options: HttpRequestOptions = {}): Promise<HttpResponse> {
  const method = options.method ?? "GET";
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retries = Math.max(0, options.retries ?? 1);
  const backoffMs = options.backoffMs ?? DEFAULT_BACKOFF_MS;
  const retryStatuses = options.retryStatuses ?? RETRYABLE_STATUSES;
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
      const body = await response.text();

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
  };
}
