# PHASE 2.49 — GOOGLE SEARCH CONSOLE : ÉTAT, ACTIONS ET LIMITES

## Baseline vérifiée (Step 1)
- HEAD au départ : `57344f5` (`main`) ; canonique `https://mp-library-omega.vercel.app` ; alias `mp-library-riad08.vercel.app` → **308** (vérifié en production).
- Sitemap production avant travaux : 6 URL canoniques (`/`, `/maths`, `/physique`, `/exercices`, `/ccp-enonces-corriges`, `/cartographie`) ; robots avec règles explicites Googlebot/Bingbot/OAI-SearchBot/ChatGPT-User (Phase 2.47).
- Indexables existantes : 6 pages + ressources PDF liées (hors sitemap, découvertes via liens) ; aucune page chapitre individuelle avant cette phase.

## Accès GSC
Session authentifiée existante sur la propriété `https://mp-library-omega.vercel.app/` (compte riad(hourmatriad07@gmail.com) visible). **Aucune demande d'indexation d'URL soumise** dans cette phase (2.49 : pas d'envois en masse ; quota quotidien déjà constaté le 2026-12-07).

## Sitemap
- État relevé : soumis le 2026-12-06, **relu le 2026-12-08**, « Opération effectuée », **6 pages découvertes**.
- Après déploiement des pages chapitres (sitemap local/prod à **51 URL**), **sitemap resoumis** dans GSC le 2026-12-09 : confirmation affichée « Sitemap envoyé — Google le traitera régulièrement… ». Le compteur « pages découvertes » se mettra à jour à la prochaine lecture par Google (51 attendues) ; ce résultat n'est pas encore observable à la rédaction de ce rapport.

## Couverture (inspections du 2026-12-08, détaillées au rapport 2.29 appendu)
- **Indexée** : `/ccp-enonces-corriges` (explorée le 2026-12-07 20:54:41 par Googlebot smartphone, canoniques cohérentes, HTTPS et fils d'Ariane valides).
- **Détectées non explorées** : `/maths`, `/exercices` (via sitemap).
- **Non reconnues par l'inspection** : `/`, `/physique`, `/cartographie`.
- **Performances** : 0 clic, 0 impression, aucune requête exploitable à la date du contrôle (site indexé depuis 2 jours seulement) — aucun chiffre de performance n'est revendiqué.

## Actions restantes (propriétaire)
1. Laisser Google relire le sitemap resoumis (51 URL) — aucune action requise.
2. Si une demande d'indexation est souhaitée plus tard : une URL importante à la fois, en respectant le quota quotidien (arrêt immédiat dès « Quota dépassé »).
3. Surveiller la couverture dans le rapport d'indexation ; aucune erreur serveur/canonique détectée à la date du contrôle.
