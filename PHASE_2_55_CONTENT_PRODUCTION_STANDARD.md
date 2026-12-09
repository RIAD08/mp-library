# PHASE 2.55 — STANDARD DE PRODUCTION DE CONTENU ORIGINAL (VERSION CONSOLIDÉE)

Ce document consolide `PHASE_2_53_CONTENT_PRODUCTION_STANDARD.md` avec les enseignements des revues 2.54. Il ne remplace pas la relecture humaine : aucune étape ne peut être sautée au motif qu'un modèle a rédigé ou auto-revu le texte.

## Structure attendue d'un chapitre
1. Titre et périmètre programme (avec correspondance au texte officiel).
2. Objectifs d'apprentissage mesurables.
3. Prérequis internes (liens catalogue uniquement — jamais présentés comme prérequis officiels sans source).
4. Définitions(numérotées, hypothèses explicites).
5. Théorèmes/propositions (hypothèses complètes, démonstrations complètes ou admission explicitement signalée avec référence au programme).
6. Méthodes standard et exemples traités.
7. Exercices originaux avec solutions complètes recalculées.
8. Erreurs fréquentes et pièges.
9. Fiche résumé.
10. Correspondance programme, sources et provenance, historique de versions, statut de relecture.

## Statuts et transitions (un seul statut à la fois, journalisé en tête de document)
`RÉDIGÉ` → `AUTOCONTRÔLÉ` (recalculs de l'auteur) → `RELU_INDÉPENDAMMENT` (humain qualifié distinct, checklist signée) → `APPROUVÉ` (propriétaire) → `PUBLIÉ` → `CORRIGÉ` (errata datés). Un contenu généré ou auto-revu par un modèle ne dépasse jamais le statut AUTOCONTRÔLÉ.

## Critères d'acceptation mesurables (avant approbation)
- Couverture programme : 100 % des objets listés, écarts explicitement motivés.
- Preuves : aucune étape « d'après un calcul » non détaillée pour les résultats centraux ; existence des objets justifiée avant usage ; transferts de cadre (extension de corps, spécialisation polynomiale) explicitement licites.
- Exercices : solutions entièrement recalculées par le relecteur, pas seulement relues.
- Notation : définie à première occurrence, stable dans tout le document ; conventions de signe énoncées.
- Provenance : sources journalisées (programme officiel + références ouvertes) ; aucune reprise des ouvrages commerciaux.
- Technique : source versionnée, PDF régénéré depuis la source, hash au manifeste, rendu mobile vérifié.

## Schéma de provenance (proposition, non implémenté côté application)
Pour chaque ressource future, un enregistrement de métadonnées versionné : `{ id, titre, matière, chapitre, statut (ci-dessus), auteur, relecteur, dates, sources[], licence, hébergement, sha256 }`. Migration douce : les ressources actuelles conservent leurs URLs ; le schéma ne sert d'abord qu'aux nouveaux contenus et aux pilotes.
