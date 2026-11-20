import type { FetchLike } from "../../scripts/report/http.ts";

/** Build a `Response` with a JSON body. */
export function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

export function textResponse(
  body: string,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(body, { status, headers });
}

export function emptyResponse(status: number, headers: Record<string, string> = {}): Response {
  return new Response(null, { status, headers });
}

export type Route = {
  /** Substring matched against the full request URL. */
  match: string;
  response: () => Response;
};

/**
 * Minimal fetch double: the first route whose `match` is contained in the URL
 * wins. Unmatched requests fail loudly so a missing mock can never silently
 * look like a healthy service.
 */
export function routedFetch(routes: readonly Route[]): FetchLike {
  return async (input: string) => {
    for (const route of routes) {
      if (input.includes(route.match)) return route.response();
    }
    throw new Error(`URL non simulée dans le test : ${input}`);
  };
}

/** Never-resolving fetch that honours the abort signal as a timeout. */
export const timeoutFetch: FetchLike = (_input, init) =>
  new Promise<Response>((_resolve, reject) => {
    const rejectWithTimeout = () => {
      const error = new Error("The operation was aborted due to timeout");
      error.name = "TimeoutError";
      reject(error);
    };
    if (init?.signal?.aborted) rejectWithTimeout();
    else init?.signal?.addEventListener("abort", rejectWithTimeout);
  });
