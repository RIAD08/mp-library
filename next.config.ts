import type { NextConfig } from "next";

/**
 * En-têtes de sécurité appliqués aux réponses HTML.
 *
 * `Strict-Transport-Security` est volontairement absent : Vercel l'ajoute déjà
 * sur toutes les réponses HTTPS du domaine (vérifié en production), et le
 * dupliquer produirait deux valeurs concurrentes.
 *
 * La CSP autorise :
 * - les scripts inline indispensables à l'hydratation Next.js et à l'amorçage
 *   du Consent Mode v2 (aucun nonce possible avec des pages statiques) ;
 * - `googletagmanager.com` pour gtag.js et `google-analytics.com` pour les
 *   mesures : ces domaines ne sont contactés qu'après consentement explicite ;
 * - les styles inline générés par Tailwind/Next.
 *
 * Elle s'applique uniquement aux documents HTML : les PDF (`/documents/…`) et
 * les ressources statiques (`/_next/…`) en sont exclus pour ne jamais gêner
 * l'ouverture des fichiers dans le lecteur du navigateur.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-src https://www.googletagmanager.com",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      // En développement, le HMR de Next.js utilise `eval` : appliquer la CSP
      // casserait `next dev`. Elle est donc limitée aux builds de production.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              // Documents HTML uniquement : PDF, images et assets Next.js exclus.
              source:
                "/((?!documents(?:/|$)|_next(?:/|$)|favicon\\.ico$|icon\\.svg$|og-cover\\.png$|sitemap\\.xml$|robots\\.txt$).*)",
              headers: [
                {
                  key: "Content-Security-Policy",
                  value: contentSecurityPolicy,
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
