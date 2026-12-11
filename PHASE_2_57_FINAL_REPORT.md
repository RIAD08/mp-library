# PHASE 2.57 — RAPPORT FINAL : CORRIGÉS CCP TÉLÉCHARGEABLES DIRECTEMENT

## Résultat principal

Les 54 corrigés CCP Mathématiques 1 & 2 (2000–2026) sont désormais téléchargeables en un clic depuis MP Library :

| Indicateur | Avant (audit 2026-12-09) | Après Phase 2.57 |
|---|---:|---:|
| Corrigés directement téléchargeables en PDF | **4/54** (2025–2026 hébergés) | **54/54** |
| — PDF directs chez les auteurs (externes) | 0 | **50** (42 Maths-France + 8 AlloSchool) |
| — PDF hébergés MP Library (originaux) | 4 | 4 (inchangés) |
| Pages externes seules (bouton « page ») | 45 fonctionnelles + 5 défectueuses | **0** (chaque externe a un PDF direct au premier clic + lien secondaire vers la page de l'auteur) |
| Manquants / non résolus | 5 (classe E) | **0** |
| Énoncés joignables | 54/54 | 54/54 (inchangés) |

## Détail par matière

| Matière | PDF directs externes | PDF hébergés | Total | Manquant |
|---|---:|---:|---:|---:|
| Mathématiques 1 | 25 (20 Maths-France + 5 AlloSchool) | 2 (2025 brouillon non vérifié, 2026 original) | 27/27 | 0 |
| Mathématiques 2 | 25 (22 Maths-France + 3 AlloSchool) | 2 (2025 non vérifié, 2026 original) | 27/27 | 0 |

## Ce qui a été fait

1. **Audit profond des 45 pages externes** (l'audit précédent ne testait que la page) : les pages Maths-France publient en réalité des liens PDF directs `wp-content/uploads/..._corrige.pdf`. Cartographie par titre de section (« Section MP. Mathématiques 1/2 ») → ancre « Corrigé », puis test GET/Range de chaque fichier : **42/42 en 206 `application/pdf` avec signature `%PDF-`** (100–147 Ko), accès anonyme sans connexion ni abonnement, contenu confirmé par en-tête de première page « SESSION <année> FILIERE MP MATHEMATIQUES <1|2> ».
2. **Huit absences découvertes chez Maths-France** (au lieu des 5 connues) : 2000 M1/M2 (page vide), 2001 M1 (M2 seul), **2002 M1 (énoncé seul)**, **2004 M1/M2 (énoncés seuls)**, 2005 M1/M2 (page vide). Remplacement vérifié par **AlloSchool** pour les 8 : pages `element/29866, 29868, 29869, 29874, 29882, 29884, 29886, 29888`, PDF directs publics testés 206/%PDF- (56–183 Ko), en-têtes internes et nombres de pages concordants avec les volumes locaux archivés (auteurs : Saint Pierre, Lamard, Palisse…).
3. **Existants préservés** : 2026 M1/M2 originaux et 2025 M1/M2 **brouillons toujours étiquetés « NON VÉRIFIÉ »** (badges inchangés), énoncés officiels inchangés, aucune copie locale `annales/` réintroduite.
4. **Interface** : bouton principal « Télécharger le PDF chez l'auteur » → PDF direct (nouvel onglet, servi par l'auteur) ; bouton secondaire « Page de l'auteur » → page source ; badge « CORRIGÉ SECONDAIRE — PDF CHEZ <SOURCE> » ; notes d'honnêteté mises à jour. La recherche globale télécharge désormais aussi le vrai PDF (`downloadHref`).

## Statut légal des fichiers hébergés

- **Hébergés par MP Library : uniquement les 4 originaux 2025–2026** (droits propres du projet ; 2025 = brouillons non vérifiés, étiquetés comme tels).
- **Non hébergés : les 50 PDF tiers.** Les mentions légales Maths-France interdisent reproduction et réutilisation sans autorisation écrite — aucune copie n'est donc faite ni servie par MP Library/Vercel. Les boutons pointent l'URL publique que l'auteur publie lui-même sur sa page ; aucun accès restreint n'est contourné (les fichiers répondent anonymement). Même traitement pour AlloSchool (provenance/permission amont non documentée : renvoi seul, suppression immédiate en cas de demande fondée de l'ayant droit). Une autorisation écrite d'hébergement reste la seule voie pour héberger des copies — elle n'a pas été sollicitée dans cette phase.

## Tests et validation

- `npm test` : **492/492** (assertions Phase 2.57 : 50 PDF directs, 42 MF + 8 AlloSchool, `landingHref` distincts, badges 2025 préservés).
- `npm run lint` : propre. `npm run build` : exit 0 (65 pages).
- HTML généré : 50 boutons directs, 50 liens auteur, 0 ancien bouton, 0 lien `/documents/ccp/annales`.
- Navigateur (production, viewport 1000) : 50 + 50 liens dans le DOM, pas de débordement, pas d'erreur console, carte Session 2000 vérifiée visuellement. Mobile 390/768/1440 non émulé par l'outil (limite documentée).
- TestSprite : toujours non installé/configuré ; plan maintenu dans `CCP_TESTSPRITE_E2E_PLAN.md`, aucune installation ni dépense.

## Commit, push, production

- Commit principal : **`b8a560e`** « Phase 2.57: CCP corrections as verified direct PDFs from authors (42 Maths-France + 8 AlloSchool), no third-party hosting » — 15 fichiers (code, tests, rapports Phase 2.57 et les 6 rapports de l'audit de téléchargement). Pushé sur `RIAD08/mp-library` `main` (distant vérifié = `b8a560e…`).
- Déploiement Vercel automatique du projet correct (`riad08/mp-library`) : **production vérifiée** sur `https://mp-library-omega.vercel.app/ccp-enonces-corriges` (HTTP 200 après déploiement) — nouveau bouton présent, 42 href PDF Maths-France + 8 AlloSchool, badges 2025 présents, 0 ancien bouton ; les 4 PDF hébergés répondent 206/%PDF- en production.

## URLs de production vérifiées

- Page : https://mp-library-omega.vercel.app/ccp-enonces-corriges
- Exemple PDF direct Maths-France : https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M2_corrige.pdf (206, 131 514 o.)
- Exemple PDF direct AlloSchool : https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2000-corrige.pdf (206, 56 076 o.)
- Exemple PDF hébergé : https://mp-library-omega.vercel.app/documents/ccp/2026/m1/CCP_2026_M1_Corrige_Complet.pdf (206)

## Limites restantes

- Disponibilité future des PDF externes dépend de leurs serveurs (statuts relevés le 2026-12-09).
- Les corrigés 2025 restent des brouillons non vérifiés scientifiquement ; les corrigés tiers restent « secondaires non officiels ».
- Aucun nouvel hébergement tiers sans permission écrite des ayants droit.
