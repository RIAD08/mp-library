import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { FetchLike } from "../../scripts/report/http.ts";
import {
  collectWebsite,
  parseSitemapUrls,
  samplePaths,
} from "../../scripts/report/collectors/website.ts";
import { sectionStatus } from "../../scripts/report/status.ts";
import type { Section } from "../../scripts/report/types.ts";
import { emptyResponse, jsonResponse, textResponse } from "./fetch-mock.ts";

const SECURITY_HEADERS: Record<string, string> = {
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "content-security-policy": "default-src 'self'",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=()",
};

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://mp-library-riad08.vercel.app/</loc></url>
  <url><loc>https://mp-library-riad08.vercel.app/exercices</loc></url>
  <url><loc>https://mp-library-riad08.vercel.app/maths</loc></url>
</urlset>`;

function pathFetch(routes: Record<string, () => Response>): FetchLike {
  return async (input: string) => {
    const path = new URL(input).pathname;
    const handler = routes[path];
    if (!handler) throw new Error(`chemin non simulé dans le test : ${path}`);
    return handler();
  };
}

function healthyRoutes(): Record<string, () => Response> {
  const page = () => textResponse("<html></html>", 200, { ...SECURITY_HEADERS, "x-vercel-cache": "HIT" });
  return {
    "/": page,
    "/exercices": page,
    "/maths": page,
    "/feedback": page,
    "/api/health": () => jsonResponse({ status: "ok" }),
    "/api/feedback": () => emptyResponse(405),
    "/__mp-library-monitor-404__": () => textResponse("not found", 404),
    "/sitemap.xml": () => textResponse(SITEMAP, 200),
    "/documents/a.pdf": () =>
      emptyResponse(200, { "content-type": "application/pdf", "content-length": "1024" }),
    "/robots.txt": () =>
      textResponse("User-agent: *\nAllow: /\nSitemap: https://mp-library-riad08.vercel.app/sitemap.xml\n", 200),
  };
}

const TLS_OK = async () => ({ validTo: "2027-02-17T00:00:00.000Z", daysLeft: 90, issuer: "Test CA", error: null });

function section(output: { sections: Section[] }, id: Section["id"]): Section {
  const found = output.sections.find((candidate) => candidate.id === id);
  assert.ok(found, `section ${id} absente`);
  return found;
}

describe("site : analyse du sitemap et échantillonnage", () => {
  test("extrait les URL du sitemap", () => {
    const urls = parseSitemapUrls(SITEMAP);
    assert.deepEqual(urls, [
      "https://mp-library-riad08.vercel.app/",
      "https://mp-library-riad08.vercel.app/exercices",
      "https://mp-library-riad08.vercel.app/maths",
    ]);
  });

  test("ignore un sitemap vide ou invalide", () => {
    assert.deepEqual(parseSitemapUrls(""), []);
    assert.deepEqual(parseSitemapUrls("<urlset></urlset>"), []);
  });

  test("échantillonne début, milieu et fin sans doublon", () => {
    const paths = ["/a", "/b", "/c", "/d", "/e"];
    assert.deepEqual(samplePaths(paths, 3), ["/a", "/c", "/e"]);
    assert.deepEqual(samplePaths(["/a", "/b"], 3), ["/a", "/b"]);
    assert.deepEqual(samplePaths([], 3), []);
  });
});

describe("site : collecte saine", () => {
  test("toutes les pages, en-têtes, santé et PDF sont conformes", async () => {
    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(healthyRoutes()),
      pdfPaths: ["/documents/a.pdf"],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    assert.equal(sectionStatus(section(output, "site")), "OK");
    assert.equal(sectionStatus(section(output, "pdf")), "OK");
    assert.equal(sectionStatus(section(output, "perf")), "OK");
    assert.equal(output.facts.pages_ok, 4);
    assert.equal(output.facts.pages_total, 4);
    assert.equal(output.facts.site_challenged, false);
    assert.equal(output.facts.health_http, 200);
    assert.equal(output.facts.pdf_ok, 1);
    assert.equal(output.facts.sitemap_urls, 3);
  });

  test("aucun POST n'est effectué sur l'API feedback", async () => {
    const methods: string[] = [];
    const routes = healthyRoutes();
    const fetchImpl: FetchLike = async (input, init) => {
      methods.push(`${init?.method ?? "GET"} ${new URL(input).pathname}`);
      return pathFetch(routes)(input, init);
    };

    await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl,
      pdfPaths: [],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    assert.deepEqual(methods.filter((entry) => entry.startsWith("POST ")), []);
    assert.ok(methods.every((entry) => entry.startsWith("GET ")));
    assert.ok(methods.includes("GET /"));
    assert.ok(!methods.some((entry) => entry.includes("/api/feedback")));
  });
});

describe("site : Bot Protection", () => {
  test("un challenge 429 est classé BLOCKED, jamais CRITICAL", async () => {
    const challenged = () => textResponse("challenge", 429, { "x-vercel-mitigated": "challenge" });
    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch({
        "/": challenged,
        "/exercices": challenged,
        "/maths": challenged,
        "/feedback": challenged,
        "/api/health": challenged,
        "/api/feedback": challenged,
        "/__mp-library-monitor-404__": challenged,
        "/sitemap.xml": challenged,
        "/documents/a.pdf": challenged,
        "/robots.txt": challenged,
      }),
      pdfPaths: ["/documents/a.pdf"],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    assert.equal(output.facts.site_challenged, true);
    assert.equal(sectionStatus(section(output, "site")), "BLOCKED");
    assert.equal(sectionStatus(section(output, "pdf")), "BLOCKED");
    const page = section(output, "site").checks.find((check) => check.id === "page:/");
    assert.equal(page?.status, "BLOCKED");
    assert.equal(page?.evidence, "unavailable");
    assert.match(page?.detail ?? "", /Bot Protection/);
  });
});

describe("site : indisponibilités", () => {
  test("un 500 sur les pages est CRITICAL", async () => {
    const broken = () => textResponse("boom", 500);
    const routes = healthyRoutes();
    for (const key of ["/", "/exercices", "/maths", "/feedback"]) routes[key] = broken;

    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(routes),
      pdfPaths: [],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    assert.equal(sectionStatus(section(output, "site")), "CRITICAL");
    const page = section(output, "site").checks.find((check) => check.id === "page:/");
    assert.equal(page?.status, "CRITICAL");
  });

  test("un en-tête de sécurité manquant est WARNING", async () => {
    const routes = healthyRoutes();
    routes["/"] = () => textResponse("<html></html>", 200, { "x-frame-options": "DENY" });

    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(routes),
      pdfPaths: [],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    const headers = section(output, "site").checks.find((check) => check.id === "site:headers");
    assert.equal(headers?.status, "WARNING");
    assert.match(headers?.detail ?? "", /HSTS/);
    assert.equal(sectionStatus(section(output, "site")), "WARNING");
  });

  test("un endpoint de santé absent est UNKNOWN informatif", async () => {
    const routes = healthyRoutes();
    routes["/api/health"] = () => textResponse("not found", 404);

    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(routes),
      pdfPaths: [],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    const health = section(output, "site").checks.find((check) => check.id === "health:endpoint");
    assert.equal(health?.status, "UNKNOWN");
    assert.equal(health?.informational, true);
    assert.equal(output.facts.health_http, 404);
    assert.equal(sectionStatus(section(output, "site")), "OK");
  });

  test("un endpoint de santé en 503 est CRITICAL", async () => {
    const routes = healthyRoutes();
    routes["/api/health"] = () => jsonResponse({ status: "unavailable" }, 503);

    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(routes),
      pdfPaths: [],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    const health = section(output, "site").checks.find((check) => check.id === "health:endpoint");
    assert.equal(health?.status, "CRITICAL");
    assert.equal(sectionStatus(section(output, "site")), "CRITICAL");
  });

  test("un PDF absent est WARNING et jamais OK", async () => {
    const routes = healthyRoutes();
    routes["/documents/a.pdf"] = () => textResponse("not found", 404);

    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(routes),
      pdfPaths: ["/documents/a.pdf"],
      tlsChecker: TLS_OK,
      retries: 0,
    });

    const pdf = section(output, "pdf").checks.find((check) => check.id === "pdf:/documents/a.pdf");
    assert.equal(pdf?.status, "WARNING");
    assert.equal(output.facts.pdf_ok, 0);
  });
});

describe("site : certificat TLS", () => {
  test("un certificat expirant bientôt est CRITICAL", async () => {
    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(healthyRoutes()),
      pdfPaths: [],
      tlsChecker: async () => ({ validTo: null, daysLeft: 5, issuer: "Test CA", error: null }),
      retries: 0,
    });

    const tls = section(output, "perf").checks.find((check) => check.id === "site:tls");
    assert.equal(tls?.status, "CRITICAL");
  });

  test("un certificat expiré est CRITICAL avec conseil de renouvellement", async () => {
    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(healthyRoutes()),
      pdfPaths: [],
      tlsChecker: async () => ({
        validTo: null,
        daysLeft: 0,
        issuer: null,
        error: "CERT_HAS_EXPIRED",
        expired: true,
      }),
      retries: 0,
    });

    const tls = section(output, "perf").checks.find((check) => check.id === "site:tls");
    assert.equal(tls?.status, "CRITICAL");
    assert.match(tls?.detail ?? "", /expiré/i);
    assert.match(tls?.detail ?? "", /renouveler/i);
    assert.equal(output.facts.tls_expired, true);
  });

  test("une vérification TLS impossible est WARNING", async () => {
    const output = await collectWebsite({
      baseUrl: "https://mp-library-riad08.vercel.app",
      fetchImpl: pathFetch(healthyRoutes()),
      pdfPaths: [],
      tlsChecker: async () => ({ validTo: null, daysLeft: 0, issuer: null, error: "ENOTFOUND" }),
      retries: 0,
    });

    const tls = section(output, "perf").checks.find((check) => check.id === "site:tls");
    assert.equal(tls?.status, "WARNING");
    assert.equal(tls?.evidence, "unavailable");
  });
});
