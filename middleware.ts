import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Hôte canonique unique (Phase 2.47) : l'alias historique
 * `mp-library-riad08.vercel.app` redirige en 308 vers le domaine de
 * production canonique `mp-library-omega.vercel.app` (même projet Vercel,
 * aucun changement DNS). Les domaines de preview `*.vercel.app` générés
 * par déploiement ne sont pas affectés (comparaison exacte d'hôte).
 */
const CANONICAL_HOST = "mp-library-omega.vercel.app";
const ALIAS_HOST = "mp-library-riad08.vercel.app";

export function middleware(request: NextRequest) {
  if (request.nextUrl.hostname === ALIAS_HOST) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
