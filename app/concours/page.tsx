import { permanentRedirect } from "next/navigation";

/**
 * Phase 2.40 : la section Concours indépendante a disparu. L'archive CCP
 * unique vit sur `/ccp-enonces-corriges` (2000–2026) ; cette ancienne route
 * redirige définitivement (308) vers cette page canonique afin de ne casser
 * aucun lien existant.
 */
export default function ConcoursPage() {
  permanentRedirect("/ccp-enonces-corriges");
}
