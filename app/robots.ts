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
      // Recherche IA et moteurs classiques : accès explicite pour chaque jeton
      // de recherche documenté par son opérateur (OpenAI, Anthropic, Perplexity,
      // Apple, Google, Microsoft). Un groupe nommé remplace la règle "*" :
      // la restriction /api/ est donc répétée ici.
      // Les jetons d'entraînement (GPTBot, ClaudeBot, Google-Extended, CCBot…)
      // ne sont volontairement pas nommés : ils héritent de l'autorisation "*"
      // ci-dessus — politique inchangée, décision distincte du propriétaire.
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
          "Applebot",
          "Googlebot",
          "Bingbot",
        ],
        allow: "/",
        disallow: "/api/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
