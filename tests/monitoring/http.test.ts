import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { httpRequest, isVercelChallenge } from "../../scripts/report/http.ts";
import { jsonResponse, textResponse, timeoutFetch, type Route, routedFetch } from "./fetch-mock.ts";

describe("HTTP : challenge Vercel", () => {
  test("détecte un challenge par en-tête de mitigation", () => {
    const headers = new Headers({ "x-vercel-mitigated": "challenge" });
    assert.equal(isVercelChallenge(429, headers), true);
    assert.equal(isVercelChallenge(403, headers), true);
  });

  test("détecte un challenge par jeton", () => {
    assert.equal(isVercelChallenge(429, new Headers({ "x-vercel-challenge-token": "1" })), true);
  });

  test("ne confond pas un 429 ordinaire avec un challenge", () => {
    assert.equal(isVercelChallenge(429, new Headers({ "retry-after": "60" })), false);
    assert.equal(isVercelChallenge(200, new Headers({ "x-vercel-mitigated": "challenge" })), false);
  });
});

describe("HTTP : lecture bornée du corps", () => {
  test("tronque un corps streamé au-delà de la limite", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => textResponse("x".repeat(5_000)),
      retries: 0,
      maxBytes: 128,
    });

    assert.equal(result.status, 200);
    assert.equal(result.truncated, true);
    assert.equal(result.body.length, 128);
  });

  test("n'aspire pas un corps annoncé plus grand que la limite", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () =>
        new Response("ignore", {
          status: 200,
          headers: { "content-length": "999999" },
        }),
      retries: 0,
      maxBytes: 256,
    });

    assert.equal(result.truncated, true);
    assert.equal(result.body, "");
  });

  test("un corps sous la limite n'est pas marqué tronqué", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => textResponse("petit"),
      retries: 0,
      maxBytes: 256,
    });

    assert.equal(result.truncated, false);
    assert.equal(result.body, "petit");
  });

  test("un corps multi-octets tronqué reste décodable", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => textResponse("é".repeat(200)),
      retries: 0,
      maxBytes: 10,
    });

    assert.equal(result.truncated, true);
    assert.ok(result.body.length > 0);
    assert.ok(!result.body.includes("\uFFFD") || result.body.endsWith("\uFFFD"));
  });
});

describe("HTTP : retry et timeout", () => {
  test("réessaie un 500 puis réussit", async () => {
    let calls = 0;
    const routes: Route[] = [
      {
        match: "example.invalid",
        response: () => {
          calls += 1;
          return calls === 1 ? textResponse("boom", 500) : textResponse("ok", 200);
        },
      },
    ];

    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: routedFetch(routes),
      retries: 1,
      backoffMs: 0,
    });

    assert.equal(result.status, 200);
    assert.equal(result.attempts, 2);
    assert.equal(result.challenged, false);
  });

  test("abandonne après le nombre de tentatives prévu", async () => {
    let calls = 0;
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => {
        calls += 1;
        return textResponse("boom", 503);
      },
      retries: 2,
      backoffMs: 0,
    });

    assert.equal(result.status, 503);
    assert.equal(result.attempts, 3);
    assert.equal(calls, 3);
  });

  test("ne réessaie pas un challenge Bot Protection", async () => {
    let calls = 0;
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => {
        calls += 1;
        return textResponse("challenge", 429, { "x-vercel-mitigated": "challenge" });
      },
      retries: 2,
      backoffMs: 0,
    });

    assert.equal(result.status, 429);
    assert.equal(result.challenged, true);
    assert.equal(result.attempts, 1);
    assert.equal(calls, 1);
  });

  test("un timeout produit un résultat structuré, jamais une exception", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: timeoutFetch,
      timeoutMs: 20,
      retries: 1,
      backoffMs: 0,
    });

    assert.equal(result.status, 0);
    assert.equal(result.ok, false);
    assert.equal(result.timedOut, true);
    assert.equal(result.attempts, 2);
    assert.equal(typeof result.error, "string");
  });

  test("une erreur réseau est normalisée en catégorie", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () => {
        const error = new Error("getaddrinfo ENOTFOUND example.invalid");
        error.name = "TypeError";
        throw error;
      },
      retries: 0,
    });

    assert.equal(result.status, 0);
    assert.equal(result.error, "TypeError");
    assert.equal(result.timedOut, false);
    assert.equal(result.body, "");
  });

  test("transmet les en-têtes de sécurité au résultat", async () => {
    const result = await httpRequest("https://example.invalid/", {
      fetchImpl: async () =>
        jsonResponse({ ok: true }, 200, {
          "x-vercel-cache": "HIT",
          "strict-transport-security": "max-age=63072000",
        }),
      retries: 0,
    });

    assert.equal(result.headers.get("x-vercel-cache"), "HIT");
    assert.equal(result.headers.get("strict-transport-security"), "max-age=63072000");
  });
});
