import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Route technique du formulaire de feedback : inutile pour les moteurs.
        disallow: "/api/",
      },
      // Recherche IA (ChatGPT Search) et moteurs classiques : accès explicite.
      // GPTBot (collecte d'entraînement) hérite de la règle "*" ci-dessus —
      // distinction indexation de recherche / entraînement laissée au choix
      // du propriétaire (aucun blocage par défaut).
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "Googlebot", "Bingbot"],
        allow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
