import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { connect } from "node:tls";

import { mapLimit } from "../async.ts";
import { httpRequest, MONITOR_USER_AGENT, type FetchLike, type HttpResponse } from "../http.ts";
import type { Check, CollectorOutput, Metrics, Section } from "../types.ts";

export type WebsiteOptions = {
  baseUrl: string;
  fetchImpl?: FetchLike;
  /** Injected in tests; defaults to a scan of public/documents. */
  pdfPaths?: string[];
  /** Injected in tests to avoid a real TLS handshake. */
  tlsChecker?: (hostname: string) => Promise<CertificateInfo>;
  timeoutMs?: number;
  retries?: number;
};

type PageDefinition = {
  path: string;
  label: string;
  kind: "page";
  expected: number[];
};

export const PUBLIC_PAGES: readonly PageDefinition[] = [
  { path: "/", label: "Accueil", kind: "page", expected: [200] },
  { path: "/exercices", label: "Exercices", kind: "page", expected: [200] },
  { path: "/maths", label: "Maths", kind: "page", expected: [200] },
  { path: "/feedback", label: "Formulaire de feedback", kind: "page", expected: [200] },
];

const REQUIRED_HEADERS: ReadonlyArray<{ name: string; label: string }> = [
  { name: "strict-transport-security", label: "HSTS" },
  { name: "content-security-policy", label: "CSP" },
  { name: "x-content-type-options", label: "X-Content-Type-Options" },
  { name: "x-frame-options", label: "X-Frame-Options" },
  { name: "referrer-policy", label: "Referrer-Policy" },
  { name: "permissions-policy", label: "Permissions-Policy" },
];

const SLOW_PAGE_MS = 1_500;
const MEDIAN_WARNING_MS = 800;
const MEDIAN_CRITICAL_MS = 2_000;

const HTML_ACCEPT = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";

function hostOf(baseUrl: string): string {
  try {
    return new URL(baseUrl).hostname;
  } catch {
    return "";
  }
}

function readableBytes(value: number): string {
  if (value >= 1024) return `${(value / 1024).toFixed(1).replace(".", ",")} Ko`;
  return `${value} o`;
}

export function parseSitemapUrls(xml: string): string[] {
  const urls: string[] = [];
  const pattern = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match: RegExpExecArray | null = pattern.exec(xml);
  while (match !== null) {
    urls.push(match[1].replace(/&amp;/g, "&"));
    match = pattern.exec(xml);
  }
  return urls;
}

export function discoverPdfPaths(root: string = process.cwd()): string[] {
  const documentsRoot = join(root, "public", "documents");
  const found: string[] = [];

  const walk = (directory: string): void => {
    let entries;
    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.isFile() && /\.pdf$/i.test(entry.name)) {
        const relativePath = relative(join(root, "public"), fullPath).split(sep).join("/");
        found.push(`/${encodeURI(relativePath)}`);
      }
    }
  };

  walk(documentsRoot);
  return found.sort((left, right) => left.localeCompare(right, "fr"));
}

export function samplePaths(paths: readonly string[], limit = 3): string[] {
  if (paths.length <= limit) return [...paths];
  const indexes = new Set<number>([0, Math.floor(paths.length / 2), paths.length - 1]);
  for (let index = 1; indexes.size < limit && index < paths.length; index += 1) indexes.add(index);
  return [...indexes]
    .sort((left, right) => left - right)
    .slice(0, limit)
    .map((index) => paths[index]);
}

function pageStatus(response: HttpResponse, expected: readonly number[]): Check["status"] {
  if (response.challenged) return "BLOCKED";
  if (response.status === 0) return "CRITICAL";
  if (expected.includes(response.status)) return "OK";
  if (response.status === 404 || response.status >= 500) return "CRITICAL";
  return "WARNING";
}

function responseDetail(response: HttpResponse): string {
  if (response.status === 0) {
    return response.timedOut
      ? `Aucune réponse dans le délai imparti (${response.attempts} tentative(s)).`
      : `Échec réseau (${response.error ?? "erreur inconnue"}, ${response.attempts} tentative(s)).`;
  }
  return `HTTP ${response.status}, ${response.ms} ms, ${readableBytes(response.body.length)}, ${response.attempts} tentative(s).`;
}

type PageProbe = {
  check: Check;
  ms: number;
  cache: string | null;
  headers: Headers;
  body: string;
};

async function probePage(baseUrl: string, page: PageDefinition, options: WebsiteOptions): Promise<PageProbe> {
  const response = await httpRequest(`${baseUrl}${page.path}`, {
    method: "GET",
    headers: {
      "user-agent": MONITOR_USER_AGENT,
      accept: HTML_ACCEPT,
    },
    redirect: "manual",
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: options.retries ?? 1,
    fetchImpl: options.fetchImpl,
  });

  const status = pageStatus(response, page.expected);
  let detail = responseDetail(response);
  if (response.challenged) {
    detail =
      "Bot Protection (Vercel) a renvoyé un challenge (HTTP 429). " +
      "Vérification directe impossible depuis ce runner; la disponibilité reste couverte par UptimeRobot.";
  } else if (status === "OK" && response.ms > SLOW_PAGE_MS) {
    detail += " Temps de réponse élevé.";
  }
  if (response.truncated) {
    detail += " Corps tronqué à la limite de lecture (protection mémoire).";
  }

  return {
    check: {
      id: `page:${page.path}`,
      label: page.label,
      status,
      evidence: response.status === 0 || response.challenged ? "unavailable" : "verified",
      detail,
      metrics: { http: response.status, ms: response.ms, octets: response.body.length },
    },
    ms: response.ms,
    cache: response.headers.get("x-vercel-cache"),
    headers: response.headers,
    body: response.body,
  };
}

type CertificateInfo = {
  validTo: string | null;
  daysLeft: number;
  issuer: string | null;
  error: string | null;
  /** True when the handshake failed because the certificate is expired. */
  expired?: boolean;
};

export type { CertificateInfo };

export function checkCertificate(hostname: string, timeoutMs = 8_000): Promise<CertificateInfo> {
  return new Promise((resolve) => {
    let settled = false;
    const socket = connect({ host: hostname, port: 443, servername: hostname, rejectUnauthorized: true });

    const finish = (info: CertificateInfo): void => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(info);
    };

    socket.setTimeout(timeoutMs);
    socket.once("timeout", () => finish({ validTo: null, daysLeft: 0, issuer: null, error: "timeout" }));
    socket.once("error", (error: NodeJS.ErrnoException) => {
      const code = error.code ?? "tls_error";
      // An expired certificate aborts the handshake before any leaf data is
      // exposed; it is an outage, not an "unknown" verification state.
      const expired = code === "CERT_HAS_EXPIRED" || /expired/i.test(error.message ?? "");
      finish({ validTo: null, daysLeft: 0, issuer: null, error: code, expired });
    });
    socket.once("secureConnect", () => {
      try {
        const certificate = socket.getPeerCertificate();
        const validTo = certificate.valid_to ?? null;
        const expiresAt = validTo ? Date.parse(validTo) : Number.NaN;
        const daysLeft = Number.isFinite(expiresAt)
          ? Math.floor((expiresAt - Date.now()) / 86_400_000)
          : 0;
        const issuerValue = certificate.issuer?.O ?? certificate.issuer?.CN ?? null;
        finish({
          validTo,
          daysLeft,
          issuer: issuerValue ? String(issuerValue) : null,
          error: Number.isFinite(expiresAt) ? null : "invalid_certificate_date",
        });
      } catch (error) {
        finish({
          validTo: null,
          daysLeft: 0,
          issuer: null,
          error: error instanceof Error ? error.name : "certificate_error",
        });
      }
    });
  });
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[middle - 1] + sorted[middle]) / 2) : sorted[middle];
}

type HealthProbe = { check: Check; http: number };

async function probeHealth(baseUrl: string, options: WebsiteOptions): Promise<HealthProbe> {
  const response = await httpRequest(`${baseUrl}/api/health`, {
    method: "GET",
    headers: { "user-agent": MONITOR_USER_AGENT, accept: "application/json" },
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });

  if (response.challenged) {
    return {
      http: 429,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "BLOCKED",
        evidence: "unavailable",
        detail: "Challenge Bot Protection (HTTP 429) sur /api/health.",
      },
    };
  }

  if (response.status === 404) {
    return {
      http: 404,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "UNKNOWN",
        evidence: "unavailable",
        informational: true,
        detail: "Endpoint de santé non déployé (HTTP 404). Déploiement soumis à approbation.",
      },
    };
  }

  if (response.status === 0) {
    return {
      http: 0,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "CRITICAL",
        evidence: "unavailable",
        detail: `Aucune réponse de /api/health (${response.timedOut ? "timeout" : (response.error ?? "réseau")}).`,
      },
    };
  }

  if (response.status === 503) {
    return {
      http: 503,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "CRITICAL",
        evidence: "verified",
        detail: "L'endpoint de santé répond 503 : la base de données est indisponible.",
      },
    };
  }

  if (response.status !== 200) {
    return {
      http: response.status,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "WARNING",
        evidence: "verified",
        detail: `Réponse inattendue de /api/health (HTTP ${response.status}).`,
      },
    };
  }

  let payload: unknown = null;
  try {
    payload = JSON.parse(response.body);
  } catch {
    payload = null;
  }
  const status = typeof payload === "object" && payload !== null ? (payload as { status?: unknown }).status : null;
  if (status !== "ok") {
    return {
      http: 200,
      check: {
        id: "health:endpoint",
        label: "Endpoint /api/health",
        status: "WARNING",
        evidence: "verified",
        detail: "HTTP 200 mais la charge utile de /api/health n'indique pas un état sain.",
      },
    };
  }

  return {
    http: 200,
    check: {
      id: "health:endpoint",
      label: "Endpoint /api/health",
      status: "OK",
      evidence: "verified",
      detail: `Base de données joignable (SELECT 1) en ${response.ms} ms.`,
      metrics: { ms: response.ms },
    },
  };
}

export async function probeApiSafety(baseUrl: string, options: WebsiteOptions): Promise<Check[]> {
  const checks: Check[] = [];
  const get = await httpRequest(`${baseUrl}/api/feedback`, {
    method: "GET",
    headers: { "user-agent": MONITOR_USER_AGENT, accept: "application/json" },
    redirect: "manual",
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });

  if (get.challenged) {
    checks.push({
      id: "api:feedback-get",
      label: "API feedback — GET (lecture seule)",
      status: "BLOCKED",
      evidence: "unavailable",
      detail: "Challenge Bot Protection sur GET /api/feedback.",
    });
  } else if (get.status === 405) {
    checks.push({
      id: "api:feedback-get",
      label: "API feedback — GET (lecture seule)",
      status: "OK",
      evidence: "verified",
      detail: `405 attendu (${get.ms} ms) : aucune lecture exposée.`,
    });
  } else {
    checks.push({
      id: "api:feedback-get",
      label: "API feedback — GET (lecture seule)",
      status: get.status === 200 ? "WARNING" : "CRITICAL",
      evidence: get.status === 0 ? "unavailable" : "verified",
      detail:
        get.status === 200
          ? "GET répond 200 alors que 405 est attendu : une méthode non prévue est exposée."
          : `Statut inattendu : ${get.status === 0 ? (get.error ?? "réseau") : `HTTP ${get.status}`}.`,
    });
  }

  const preflight = await httpRequest(`${baseUrl}/api/feedback`, {
    method: "OPTIONS",
    headers: { "user-agent": MONITOR_USER_AGENT, origin: "https://example.invalid" },
    redirect: "manual",
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });

  if (preflight.challenged) {
    checks.push({
      id: "api:feedback-options",
      label: "API feedback — OPTIONS (preflight)",
      status: "BLOCKED",
      evidence: "unavailable",
      detail: "Challenge Bot Protection sur OPTIONS /api/feedback.",
    });
  } else if (preflight.status === 204 || preflight.status === 200) {
    const allowOrigin = preflight.headers.get("access-control-allow-origin");
    checks.push({
      id: "api:feedback-options",
      label: "API feedback — OPTIONS (preflight)",
      status: allowOrigin === "*" ? "WARNING" : "OK",
      evidence: "verified",
      detail:
        allowOrigin === "*"
          ? "Preflight autorise toutes les origines (Access-Control-Allow-Origin: *)."
          : `Preflight HTTP ${preflight.status}, aucune origine ouverte.`,
    });
  } else {
    checks.push({
      id: "api:feedback-options",
      label: "API feedback — OPTIONS (preflight)",
      status: "WARNING",
      evidence: preflight.status === 0 ? "unavailable" : "verified",
      detail: `Preflight inattendu : ${preflight.status === 0 ? (preflight.error ?? "réseau") : `HTTP ${preflight.status}`}.`,
    });
  }

  return checks;
}

function buildHeaderCheck(home: PageProbe): Check {
  if (home.check.status === "BLOCKED") {
    return {
      id: "site:headers",
      label: "En-têtes de sécurité",
      status: "BLOCKED",
      evidence: "unavailable",
      detail: "En-têtes non vérifiés (challenge Bot Protection sur la page d'accueil).",
    };
  }
  if (home.check.status !== "OK") {
    return {
      id: "site:headers",
      label: "En-têtes de sécurité",
      status: "WARNING",
      evidence: "unavailable",
      detail: "Page d'accueil indisponible : les en-têtes de sécurité n'ont pas pu être vérifiés.",
    };
  }

  const missing = REQUIRED_HEADERS.filter((header) => home.headers.get(header.name) === null);
  if (missing.length === 0) {
    return {
      id: "site:headers",
      label: "En-têtes de sécurité",
      status: "OK",
      evidence: "verified",
      detail:
        "HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy et Permissions-Policy présents.",
    };
  }
  return {
    id: "site:headers",
    label: "En-têtes de sécurité",
    status: "WARNING",
    evidence: "verified",
    detail: `En-tête(s) manquant(s) : ${missing.map((header) => header.label).join(", ")}.`,
  };
}

function buildTlsCheck(tls: CertificateInfo | null): Check {
  if (!tls) {
    return {
      id: "site:tls",
      label: "Certificat TLS",
      status: "UNKNOWN",
      evidence: "unavailable",
      informational: true,
      detail: "Cible non HTTPS : aucun certificat à vérifier.",
    };
  }
  if (tls.expired) {
    return {
      id: "site:tls",
      label: "Certificat TLS",
      status: "CRITICAL",
      evidence: "verified",
      detail:
        "Certificat TLS expiré : la négociation HTTPS échoue. Renouveler le certificat immédiatement.",
      metrics: { jours_restants: 0 },
    };
  }
  if (tls.error) {
    return {
      id: "site:tls",
      label: "Certificat TLS",
      status: "WARNING",
      evidence: "unavailable",
      detail: `Vérification TLS impossible (${tls.error}).`,
    };
  }
  if (tls.daysLeft < 14) {
    return {
      id: "site:tls",
      label: "Certificat TLS",
      status: "CRITICAL",
      evidence: "verified",
      detail: `Certificat expiré ou expirant dans ${tls.daysLeft} jour(s).`,
      metrics: { jours_restants: tls.daysLeft },
    };
  }
  if (tls.daysLeft < 30) {
    return {
      id: "site:tls",
      label: "Certificat TLS",
      status: "WARNING",
      evidence: "verified",
      detail: `Certificat valide encore ${tls.daysLeft} jour(s).`,
      metrics: { jours_restants: tls.daysLeft },
    };
  }
  return {
    id: "site:tls",
    label: "Certificat TLS",
    status: "OK",
    evidence: "verified",
    detail: `Certificat valide ${tls.daysLeft} jour(s) (émetteur : ${tls.issuer ?? "inconnu"}).`,
    metrics: { jours_restants: tls.daysLeft },
  };
}

export async function collectWebsite(options: WebsiteOptions): Promise<CollectorOutput> {
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const hostname = hostOf(baseUrl);
  const started = Date.now();

  const pageResults = await mapLimit(PUBLIC_PAGES, 3, (page) => probePage(baseUrl, page, options));
  const pageChecks = pageResults.map((result) => result.check);
  const challenged = pageChecks.some((check) => check.status === "BLOCKED");
  const home = pageResults[0];

  const headerCheck = buildHeaderCheck(home);
  const health = await probeHealth(baseUrl, options);

  const notFound = await httpRequest(`${baseUrl}/__mp-library-monitor-404__`, {
    method: "GET",
    headers: { "user-agent": MONITOR_USER_AGENT, accept: HTML_ACCEPT },
    redirect: "manual",
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });
  const notFoundCheck: Check = notFound.challenged
    ? {
        id: "site:404",
        label: "Page inexistante",
        status: "BLOCKED",
        evidence: "unavailable",
        detail: "Challenge Bot Protection sur la sonde 404.",
      }
    : {
        id: "site:404",
        label: "Page inexistante",
        status: notFound.status === 404 ? "OK" : notFound.status === 0 ? "CRITICAL" : "WARNING",
        evidence: notFound.status === 0 ? "unavailable" : "verified",
        detail:
          notFound.status === 404
            ? "404 correctement renvoyée."
            : notFound.status === 0
              ? `Aucune réponse (${notFound.error ?? "réseau"}).`
              : `Statut ${notFound.status} au lieu de 404 (soft 404 possible).`,
      };

  const tls = hostname ? await (options.tlsChecker ?? checkCertificate)(hostname) : null;
  const tlsCheck = buildTlsCheck(tls);

  // Sitemap is fetched once and also used to discover PDF URLs.
  const sitemapResponse = await httpRequest(`${baseUrl}/sitemap.xml`, {
    method: "GET",
    headers: { "user-agent": MONITOR_USER_AGENT, accept: "application/xml,text/xml;q=0.9,*/*;q=0.8" },
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });
  const sitemapUrls = sitemapResponse.status === 200 ? parseSitemapUrls(sitemapResponse.body) : [];
  const sitemapCheck: Check = sitemapResponse.challenged
    ? {
        id: "seo:sitemap",
        label: "Sitemap",
        status: "BLOCKED",
        evidence: "unavailable",
        detail: "Sitemap inaccessible (challenge Bot Protection).",
      }
    : sitemapResponse.status === 200
      ? {
          id: "seo:sitemap",
          label: "Sitemap",
          status: sitemapResponse.truncated || sitemapUrls.length < 2 ? "WARNING" : "OK",
          evidence: "verified",
          detail: sitemapResponse.truncated
            ? `Sitemap tronqué à ${sitemapUrls.length} URL(s) lues : contenu non vérifié intégralement.`
            : `${sitemapUrls.length} URL(s) déclarée(s) dans le sitemap.`,
          metrics: { urls: sitemapUrls.length },
        }
      : {
          id: "seo:sitemap",
          label: "Sitemap",
          status: sitemapResponse.status === 0 ? "CRITICAL" : "WARNING",
          evidence: sitemapResponse.status === 0 ? "unavailable" : "verified",
          detail:
            sitemapResponse.status === 0
              ? `Sitemap inaccessible (${sitemapResponse.error ?? "réseau"}).`
              : `Sitemap HTTP ${sitemapResponse.status}.`,
        };

  const pdfPaths = options.pdfPaths ?? discoverPdfPaths();
  const sampledPdfs = samplePaths(pdfPaths, 3);
  const pdfChecks: Check[] = [];
  if (sampledPdfs.length === 0) {
    pdfChecks.push({
      id: "pdf:discovery",
      label: "Fichiers PDF",
      status: "UNKNOWN",
      evidence: "unavailable",
      informational: true,
      detail: "Aucun PDF trouvé dans public/documents.",
    });
  } else {
    const results = await mapLimit(sampledPdfs, 2, async (path) => {
      let response = await httpRequest(`${baseUrl}${path}`, {
        method: "HEAD",
        headers: { "user-agent": MONITOR_USER_AGENT, accept: "application/pdf" },
        timeoutMs: options.timeoutMs ?? 10_000,
        retries: 0,
        fetchImpl: options.fetchImpl,
      });
      if (response.status === 405 || response.status === 501) {
        response = await httpRequest(`${baseUrl}${path}`, {
          method: "GET",
          headers: { "user-agent": MONITOR_USER_AGENT, accept: "application/pdf", range: "bytes=0-0" },
          timeoutMs: options.timeoutMs ?? 10_000,
          retries: 0,
          fetchImpl: options.fetchImpl,
        });
      }
      return { path, response };
    });

    for (const { path, response } of results) {
      const contentType = response.headers.get("content-type") ?? "";
      const accepted = response.status === 200 || response.status === 206;
      let status: Check["status"];
      if (response.challenged) status = "BLOCKED";
      else if (accepted) status = contentType.includes("pdf") || contentType.includes("octet-stream") ? "OK" : "WARNING";
      else if (response.status === 0 || response.status >= 500) status = "CRITICAL";
      else status = "WARNING";
      const fileName = decodeURI(path.split("/").pop() ?? path);

      pdfChecks.push({
        id: `pdf:${path}`,
        label: `PDF ${fileName}`,
        status,
        evidence: response.status === 0 || response.challenged ? "unavailable" : "verified",
        detail: response.challenged
          ? "Challenge Bot Protection : disponibilité du PDF non vérifiée."
          : accepted
            ? `HTTP ${response.status}, type ${contentType || "inconnu"}.`
            : `Fichier inaccessible (${response.status === 0 ? (response.error ?? "réseau") : `HTTP ${response.status}`}).`,
        metrics: {
          http: response.status,
          octets: Number(response.headers.get("content-length") ?? 0),
        },
      });
    }
  }

  const robots = await httpRequest(`${baseUrl}/robots.txt`, {
    method: "GET",
    headers: { "user-agent": MONITOR_USER_AGENT, accept: "text/plain" },
    timeoutMs: options.timeoutMs ?? 10_000,
    retries: 0,
    fetchImpl: options.fetchImpl,
  });
  const robotsCheck: Check = robots.challenged
    ? {
        id: "seo:robots",
        label: "robots.txt",
        status: "BLOCKED",
        evidence: "unavailable",
        detail: "robots.txt inaccessible (challenge Bot Protection).",
      }
    : robots.status === 200 && /sitemap\s*:/i.test(robots.body)
      ? {
          id: "seo:robots",
          label: "robots.txt",
          status: "OK",
          evidence: "verified",
          detail: "robots.txt lisible et référence le sitemap.",
        }
      : {
          id: "seo:robots",
          label: "robots.txt",
          status: "WARNING",
          evidence: robots.status === 0 ? "unavailable" : "verified",
          detail:
            robots.status === 0
              ? `robots.txt inaccessible (${robots.error ?? "réseau"}).`
              : `robots.txt HTTP ${robots.status} ou sitemap non référencé.`,
        };

  const pageResponseTimes = pageResults.map((result) => result.ms).filter((value) => value > 0);
  const measuredTimes = pageResponseTimes.length > 0 ? pageResponseTimes : [Date.now() - started];
  const medianMs = median(measuredTimes);
  const perfStatus =
    medianMs >= MEDIAN_CRITICAL_MS ? "CRITICAL" : medianMs >= MEDIAN_WARNING_MS ? "WARNING" : "OK";
  const cacheHits = pageResults.filter((result) => result.cache?.toUpperCase() === "HIT").length;

  const siteSection: Section = {
    id: "site",
    title: "Disponibilité du site",
    checks: [...pageChecks, headerCheck, notFoundCheck, health.check],
  };

  const pdfSection: Section = {
    id: "pdf",
    title: "Pages et fichiers PDF",
    checks: [sitemapCheck, ...pdfChecks],
  };

  const perfSection: Section = {
    id: "perf",
    title: "Performance et SEO",
    checks: [
      {
        id: "perf:median",
        label: "Temps de réponse médian",
        status: perfStatus,
        evidence: "verified",
        detail: `${medianMs} ms de médiane sur ${measuredTimes.length} page(s) mesurée(s).`,
        metrics: { median_ms: medianMs },
      },
      {
        id: "perf:cache",
        label: "Cache CDN",
        status: "OK",
        evidence: "verified",
        informational: true,
        detail: `${cacheHits}/${pageChecks.length} page(s) servie(s) depuis le cache CDN (x-vercel-cache).`,
        metrics: { hits: cacheHits },
      },
      robotsCheck,
      tlsCheck,
    ],
  };

  const facts: Metrics = {
    pages_ok: pageChecks.filter((check) => check.status === "OK").length,
    pages_total: pageChecks.length,
    site_challenged: challenged,
    health_http: health.http,
    sitemap_urls: sitemapUrls.length,
    pdf_checked: pdfChecks.filter((check) => check.id.startsWith("pdf:") && check.id !== "pdf:discovery").length,
    pdf_ok: pdfChecks.filter((check) => check.status === "OK").length,
    ttfb_median_ms: medianMs,
    tls_days_left: tls?.daysLeft ?? -1,
    tls_expired: tls?.expired === true,
  };

  return { sections: [siteSection, pdfSection, perfSection], facts };
}
