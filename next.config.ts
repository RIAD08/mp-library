import type { NextConfig } from "next";

/**
 * En-têtes de sécurité appliqués aux réponses HTML.
 *
 * `Strict-Transport-Security` est volontairement absent : Vercel l'ajoute déjà
 * sur toutes les réponses HTTPS du domaine (vérifié en production), et le
 * dupliquer produirait deux valeurs concurrentes.
 *
 * CSP (AUD-003) :
 * - `script-src` conserve `'unsafe-inline'` : requis par l'hydratation/RSC
 *   Next.js sur pages statiques/prérendues (`cacheComponents`) et par les
 *   scripts inline stables de thème/Consent Mode v2. Une CSP nonce par requête
 *   forcerait un rendu dynamique incompatible avec l'architecture actuelle.
 * - `script-src-attr 'none'` bloque les handlers d'événements inline HTML
 *   (React n'en utilise pas).
 * - `googletagmanager.com`/`google-analytics.com` ne sont utilisés qu'après
 *   consentement explicite.
 * - Les styles inline restent autorisés pour Tailwind/Next.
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
  "script-src-attr 'none'",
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
