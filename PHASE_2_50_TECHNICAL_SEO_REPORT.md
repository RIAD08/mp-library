# PHASE 2.50 — SEO TECHNIQUE (revérification complète)

| Contrôle | Résultat |
|---|---|
| Canonique | `https://mp-library-omega.vercel.app` partout dans le code (`lib/seo.ts`) ; canonique auto-référente vérifiée sur les 45 fiches |
| Alias riad08 | **308** → canonique (middleware, vérifié en production en 2.47/2.48) |
| Sitemap | **51 URL** en production (6 pages + 45 chapitres), généré depuis les données (`chapterProfiles`) — cohérent avec les pages indexables |
| robots.txt | `*` Allow + Disallow /api/ ; OAI-SearchBot, ChatGPT-User, Googlebot, Bingbot explicitement autorisés ; sitemap déclaré |
| Statuts HTTP | 45/45 fiches en 200 ; slug inconnu 404 (vérifié local + production) |
| Métadonnées | title/description uniques par chapitre (dérivées des compteurs réels) ; OG/Twitter via `pageMetadata` |
| Données structurées | WebSite + Organization (layout), BreadcrumbList par page (chapitres inclus, vérifié dans le HTML de production) — rien de fictif ajouté |
| SSR | pages chapitres rendues serveur (contenu visible dans le HTML brut vérifié) |
| Maillage | fiches → bibliothèque/cartographie/exercices/CCP ; cartographie → fiches ; navigation/footer inchangés |
| noindex | aucun ajout de phase ; pages utilitaires toujours hors index (feedback/espace/paramètres/pov) |

## Google Search Console (relevés de cette phase)
- Sitemap **relu par Google : 51 pages découvertes** (constaté après resoumission du 2026-12-09, « Opération effectuée »).
- Inspection d'une fiche chapitre (`maths-02-reduction-des-endomorphismes`) : « Google ne reconnaît pas cette URL » au moment du contrôle — l'outil d'inspection est en retard sur le compteur du sitemap ; aucune demande d'indexation soumise (pas d'envoi en masse).
- Rappel du 2026-12-08 : `/ccp-enonces-corriges` indexée (explorée le 7 déc.), `/maths` et `/exercices` détectées via sitemap ; performances toujours à zéro impression au dernier relevé.
