# PHASE 2.55 — AUDIT D'INDÉPENDANCE (CONTENU + TECHNIQUE)

## Niveau d'indépendance actuel (factuel)
- **Contenu** : faible pour les cours (45/45 essentiels = ouvrages commerciaux Tout-en-un hébergés sans permission documentée), moyen pour la plateforme (code, cartographie, outils propres), mixte pour exercices/résumés (E), bon pour les liens CCP (liens externes, aucune copie).
- **Scientifique** : provenances documentées depuis 2.51 ; vérification humaine indépendante absente (pilotes 2.53-2.54 auto-revus seulement).
- **Technique** : portable dans l'essentiel (voir audit dédié) ; dépendances externes limitées et identifiées.
- **Opérationnel** : workflows documentés par les rapports de phases ; dépôt GitHub public = source de vérité du code ; backups locaux des manifestes hors dépôt (`MP_LIBRARY_LOCAL_ARCHIVE`).

## Dépendances de contenu (détail dans la matrice dédiée)
45 essentiels (F) · 26 résumés (E) · 21 exercices (E, mixtes) · 50 corrections tierces liées (E, lien seul) · 54 énoncés officiels liés (C, cible permanente légitime) · 4 corrigés originaux (A) · 2 pilotes internes (non publiés).

## Dépendances techniques (inspectées dans le code)
| Dépendance | Usage réel | Essentielle ? | Alternative libre | Portabilité | Risque SPOF |
|---|---|---|---|---|---|
| Vercel (`riad08/mp-library`) | Hébergement production du site Next.js | Oui (actuel) | Tout hébergeur Node/Next (Docker) ou statique+fonctions | Élevée : app standard Next.js, aucun couplage propre détecté (middleware générique) | Moyen : configuration projet/domaine à reparamétrer ailleurs |
| GitHub (dépôt + Releases) | Code public + hébergement des 18 essentiels maths (1,36 Go) | Oui (actuel) | R2/S3/autre stockage objet pour les assets ; autre forge pour le code | Assets exportables (API), code 100 % dans Git | Moyen : usage Release sans SLA ; assets reproductibles depuis les originaux locaux |
| Neon (`@neondatabase/serverless`) | Uniquement feedback + probe santé (`lib/feedback-store.ts`, `app/api/health`) ; dégradation propre si absent (503 contrôlé) | Non (fonctionnel dégradé sans DB) | PostgreSQL standard (même driver SQL via chaîne de connexion) ou fichier local | Élevée : SQL standard, schéma dans le code | Faible : pas de données pédagogiques en base |
| Google Analytics (env-gated, consentement) | Mesure d'audience optionnelle | Non | Aucune / solution auto-hébergée | Totale (désactivable par variable) | Nul |
| DNS / domaine | Domaine vercel.app uniquement (aucun domaine personnalisé) | Oui (identité) | Apex/domaine propre interchangeable (canonique dans `lib/seo.ts`) | Élevée | Faible |
| Stockage local navigateur | Préférences, favoris, progression, minuteurs (`localStorage`) | Fonctionnel | Export manuel des données par l'utilisateur (JSON déjà structuré) | Élevée (aucun serveur) | Nul côté serveur |

## Constat
Aucune dépendance technique critique et irremplaçable ; la dépendance structurante est **pédagogique** (les 45 essentiels), pas infrastructurelle. Aucune migration n'a été exécutée dans cette phase.
