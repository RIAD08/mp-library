# PHASE PC — PUBLICATION READINESS (préparation, aucune publication effectuée)

Date : 2026-12-15. Périmètre : section locale `/ccp-physique-pc` (Phase PC Option 2). **Aucun commit, push, déploiement ni soumission Google/Bing pendant cette phase.**

## 1. Résultat responsive (build local, Chrome CDP avec émulation d'appareil)

| Dimension | Débordement horizontal | Sessions dépliables | Boutons PDF | Erreurs console | Lecture visuelle |
|---|---|---|---|---|---|
| 390 × 844 | Aucun (`scrollWidth` 390 = `innerWidth`) | 27 sessions présentes ; ouverture par clic sur `summary` vérifiée (3 dépliées en test, 1 ouverte par défaut) | 42/42 boutons ≥120×30 px mesurés | 0 | Captures relues : titre, badges et carte lisibles ; bandeau consentement présent (comportement site) |
| 768 × 1024 | Aucun (768 = 768) | idem | 42/42 | 0 | — |
| 1440 × 900 | **Défaut détecté et corrigé** (voir ci-dessous) : avant correction `scrollWidth` 1512 > 1440 ; après correction **1425 ≤ 1440, 0 élément débordant** | idem | 42/42 | 0 | Capture relue après correction : header complet, aucun tronquage |

**Défaut corrigé pendant cette phase** (technique, borné à l'en‑tête global) : à 1440 px, la barre de navigation dépassait de 72 px (libellé « CCP Physique PC » + espacements). Correctifs : libellé du header raccourci en « Physique PC » (la sidebar conserve « CCP Physique PC ») et padding horizontal des liens 3,5 → 2,5. Re‑mesuré : plus aucun débordement aux trois largeurs. Le `details` supplémentaire compté par un premier script (28) est le panneau de recherche globale du header, pas une session — les 27 sessions sont toutes présentes.

## 2. Résultat des 42 vérifications PDF (re‑vérification individuelle, ce jour)

Chaque URL des données PC a été re‑testée une par une : **42/42 en Range 206 avec signature `%PDF-`**, **nombre de pages du PDF téléchargé égal au compteur des données (42/42)**, en‑tête interne contrôlé (année, filière PC, épreuve) :

- 2000–2013 (28) : « CCP Physique {1|2} PC <année> — Énoncé » / « EPREUVE SPECIFIQUE - FILIERE PC PHYSIQUE {1|2} » (Doc‑Solus tiers vérifiés).
- 2014 (2, officiels CCINP) : PDF valides 10 et 12 pages ; texte non extractible par police — l'intégrité (signature, pages, URL officielle, paragraphe « Physique 1/2 : Sujet » de la page Annales) est établie, la lecture visuelle du contenu n'a pas été faite.
- 2015–2026 (12, officiels) : « SESSION <année> PC… EPREUVE SPECIFIQUE - FILIERE PC PHYSIQUE ».

Aucun lien remplacé : les URLs sont celles de la récolte, inchangées. Badges conservés (« SOURCE OFFICIELLE CCINP » 2014+ ; « ÉNONCÉ TIERS VÉRIFIÉ (DOC-SOLUS) » avant) et statut « CORRIGÉ INTROUVABLE » conservé pour les 42 épreuves — aucun corrigé inventé, aucun rapport de jury présenté comme corrigé.

## 3. État des 27 sessions

27 `<details>` de session (2000–2026), 42 épreuves : Physique 1 + Physique 2 jusqu'en 2014 inclus (15 ans × 2 = 30), épreuve unique Physique 2015–2026 (12). Dépliage par clic vérifié en émulation ; ancres `ccp-pc-<année>-<épreuve>-enonce/corrige` présentes ; ItemList JSON‑LD = 42 éléments PDF.

## 4. État SEO et sitemap (local)

- Route `/ccp-physique-pc` statique au build ; canonical `https://mp-library-omega.vercel.app/ccp-physique-pc` ; `index, follow` ; titre/description uniques ; 1 H1 ; fil d'Ariane structuré.
- **Sitemap généré : 53 URLs** (52 + page PC), aucun `noindex` accidentel sur les pages publiques ; `/espace` et `/parametres` toujours `noindex, follow` (vérifié sur le build) et hors sitemap.
- `llms.txt` : 53 liens == ensemble du sitemap ; `robots.txt` généré inchangé (Phase 2.58) ; recherche globale : 42 entrées PC distinctes des 100 Maths ; aucune URL orpheline nouvelle (la page PC est liée depuis header desktop + sidebar).

## 5. Confirmation de l'intégrité Maths

- `git diff ea86962 -- data/ccp-sessions.ts app/ccp-enonces-corriges/page.tsx public/documents/ccp` : **vide** — les fichiers Maths sont identiques à la baseline `ea86962`.
- Build : page Maths = 100 boutons « Télécharger le PDF chez l'auteur », aucune mention PC/`CORRIGÉ INTROUVABLE` ; les mentions « CCP Physique PC » n'apparaissent que dans la navigation et la recherche.
- Suite de tests complète toujours verte (§6), y compris les tests CCP Maths 2.40/2.41/2.57 adaptés aux seuls libellés de navigation et comptages globaux.

## 6. Résultats tests, lint et build

- `npm test` : **509/509** (dont 5 tests PC dédiés ; invariants de comptage mis à jour 171→213 ressources, 100→142 annales, physique 40→82, libellés de navigation — assertions renforcées, aucune supprimée).
- `npm run lint` : exit 0 (un warning initial sur paramètre inutilisé corrigé).
- `npm run build` : **exit 0** (TypeScript inclus, 66 routes dont `/ccp-physique-pc`).

## 7. Liste exacte des fichiers modifiés pendant CETTE phase

- `components/SiteHeader.tsx` — libellé header « Physique PC » + padding des liens (correction du débordement 1440 px).
- `tests/ccp-navigation.test.ts` — assertion du libellé header alignée.
- `PHASE_PC_PUBLICATION_READINESS.md` — le présent rapport.
- Aucun autre fichier touché par cette phase (2 corrections techniques + ce rapport). Les autres fichiers modifiés/non suivis visibles au statut sont l'héritage de la Phase PC précédente (page PC, données, sitemap, recherche, navigation sidebar, llms.txt, tests PC et d'invariants, rapports et inventaire) — inchangés pendant cette préparation hormis les deux lignes ci-dessus.

## 8. HEAD local et distant

- Local : `778b93784fe62b786f32b424c56a1bbbf5516096` ; distant : identique (`git ls-remote origin main`). Branche `main`. Arbre suivi : modifications Phase PC locales uniquement (voir §7/§B du rapport PC) ; aucun fichier sensible ou temporaire ajouté (logs de build supprimés ; les PDF de vérification restent hors dépôt, dans le temporaire).

## 9. Diff Git final

- Suivi modifié (phase PC + préparation) : `app/page.tsx`, `app/sitemap.ts`, `components/GlobalSearch.tsx`, `components/Sidebar.tsx`, `components/SiteHeader.tsx`, `data/search-index.ts`, `public/llms.txt`, `tests/ccp-navigation.test.ts`, `tests/global-search.test.ts`, `tests/library-counts-curriculum.test.ts`, `tests/seo-visibility.test.ts` (+64/−… au total, `git diff --check` exit 0).
- Nouveaux fichiers : `app/ccp-physique-pc/page.tsx`, `data/ccp-physique-pc-sessions.ts`, `tests/ccp-physique-pc.test.ts`, `CCP_PHYSIQUE_PC_INVENTAIRE_2000_2026.csv`, `PHASE_PC_INTEGRATION_DIAGNOSTIC.md`, `PHASE_PC_FINAL_REPORT.md`, `PHASE_PC_PUBLICATION_READINESS.md`.
- **Aucun fichier Maths modifié** (§5). Aucun commit/push/déploiement effectué pendant cette phase.

## 10. Problèmes restants

1. **42 épreuves sans corrigé relié** (limite documentée de la récolte : aucun corrigé public direct PC trouvé le 2026‑12‑15 ; statuts explicites par épreuve). À traiter par un chantier corrigés distinct (corrections originales par lots + relecture humaine, ou source supplémentaire).
2. Énoncés 2014 : intégrité PDF vérifiée, lecture visuelle non faite (police de texte non extractible).
3. Énoncés 2000–2013 hébergés chez Doc‑Solus (tiers) : disponibilité dépendante de la source ; aucune copie hébergée par MP Library (convention droits).
4. Page PC non encore en production : indexation Google impossible à prétendre avant déploiement autorisé + demandes (aucune effectuée).

## Verdict

**GO FOR PUBLICATION** — tous les contrôles obligatoires de cette phase passent : responsive aux trois dimensions (défaut 1440 px détecté, corrigé et re‑mesuré), 42/42 PDF re‑vérifiés individuellement avec en‑têtes PC conformes, 27 sessions fonctionnelles, SEO local complet (53 URLs au sitemap), intégrité Maths prouvée par diff vide, tests 509/509, lint et build verts. Les limites restantes (§10) sont documentées et ne bloquent pas la publication technique de la section énoncés ; elles concernent les corrigés absents, hors périmètre de publication autorisé sans nouvelle autorisation.
