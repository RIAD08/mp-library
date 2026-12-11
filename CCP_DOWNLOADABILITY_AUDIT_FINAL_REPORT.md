# CCP DOWNLOADABILITY AUDIT — RAPPORT FINAL (LECTURE SEULE)

## Chiffres exacts (54 corrections, 2000-2026 × M1/M2)
- **Téléchargeables directement depuis MP Library : 4** (PDF hébergés, HEAD 200 + Range 206 + %PDF- vérifiés le 2026-12-09).
  - dont **A (originaux publiables en l'état documentaire) : 2** (2026 M1/M2)
  - dont **F (brouillons/non vérifiés du projet, étiquetés comme tels) : 2** (2025 M1/M2)
- **Disponibles uniquement par lien externe : 50** références pointées (45 fonctionnelles en classe C + 5 défaillantes ci-dessous).
  - **C — page externe fonctionnelle : 45**
  - **D — PDF externe direct : 0** (aucun lien direct vers un PDF tiers n'est utilisé ; les pages Maths-France sont des pages web)
  - **B — licencié/documenté téléchargeable : 0**
- **Manquantes/cassées/non vérifiables en l'état : 5 (classe E)** : 2000 M1, 2000 M2, 2001 M1, 2005 M1, 2005 M2.
- **Énoncés** : 54/54 joignables (42 en HEAD 200 ; 12 en HEAD 404 mais GET/Range 206 PDF — refus de HEAD du serveur CCINP, liens fonctionnels).

## Par matière
| Matière | A | B | C | D | E | F | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mathématiques 1 | 1 | 0 | 22 | 0 | 3 | 1 | 27 |
| Mathématiques 2 | 1 | 0 | 23 | 0 | 2 | 1 | 27 |

## Sessions incorrectes ou inadéquates
2000 (M1+M2) et 2005 (M1+M2) : pages externes vides. 2001 M1 : page listant uniquement M2. Candidats de remplacement AlloSchool vérifiés comme pages (non appliqués, téléchargement non testé) : voir `CCP_DOWNLOAD_FAILURES.md`.

## Incertitudes légales
Aucune correction tierce n'est hébergée ; toute extension de l'hébergement exigerait une permission écrite absente du dossier (`CCP_LEGAL_HOSTING_STATUS.md`). Les 45 essentiels Tout-en-un restent hors du périmètre CCP mais relèvent du même constat (voir Phase 2.51).

## Ordre de remédiation recommandé (aucune exécution dans cet audit)
1. Arbitrer les 5 liens E (remplacement AlloSchool vérifié ou marquage « indisponible » honnête).
2. Faire relire scientifiquement les corrigés 2025 (F) avant tout changement de statut.
3. Si l'objectif « tout téléchargeable » est maintenu : permissions écrites des ayants droit ou production de corrigés originaux vérifiés — aucun raccourci par copie de pages tierces.
4. Activer le plan E2E type TestSprite uniquement avec compte/autorisation du propriétaire.

## Conformité de l'audit
Audit en lecture seule : aucun code, lien, catalogue ou déploiement modifié ; aucun PDF créé/téléchargé/copié/supprimé (seules des requêtes HEAD et des plages de 1 Ko ont été utilisées) ; aucun contournement d'accès. État Git avant/après consigné dans le message de livraison.
