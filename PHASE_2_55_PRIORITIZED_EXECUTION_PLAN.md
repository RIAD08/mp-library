# PHASE 2.55 — PLAN D'EXÉCUTION PRIORISÉ (VAGUES 1-6)

| Vague | Livrables | Dépendances | Critères d'acceptation | Risques | Effort indicatif | Parallèle possible |
|---|---|---|---|---|---|---|
| 1 — Valider les pilotes | Relectures humaines signées maths-02 + physique-11 ; corrections intégrées ; décision de publication par chapitre | Un relecteur qualifié distinct (recrutement bénévole/propriétaire) ; texte officiel du programme | Checklist signée par document ; désaccords résolus | Indisponibilité de relecteur (allonge tout le programme) | 3-5 j de relecture par pilote | Recherche de relecteurs |
| 2 — Premier lot original | 6 chapitres classe A restants (maths-10/11/17, physique-03/06/10) rédigés + relus | Standards 2.53/2.55 ; programme officiel | Critères du standard (couverture, preuves, exercices refaits) | Rédaction plus rapide que la relecture | 6 × (5-12 j rédaction + 2-4 j relecture) | Rédaction des 6 en série bornée (≤2 simultanés) |
| 3 — Extension 45 | 37 chapitres restants (classes B puis C) en ordre catalogue par matière | Vagues 1-2 validées ; arbitrages droits en cours | Idem par chapitre ; revue de vague | Fatigue qualité sur les chapitres C (peu de témoins) | 37 × (5-12 j + relecture) | Arbitrages droits (vague 5) en parallèle |
| 4 — Écosystème original | Résumés originaux (26), banque d'exercices originaux + corrections propres | Cours originaux correspondants | Cohérence cours↔résumés↔exercices vérifiée | Double emploi avec l'existant E non résolu | 20-30 j par lot de 10 fiches | Vague 3 |
| 5 — Dépendances tierces | Arbitrage des 5 liens CCP ; registres de droits à jour ; demandes de permission documentées | Décisions propriétaire (dossier 2.54) | Aucun lien mort ; statuts consignés | Non-réponse des ayants droit | Administratif + intégration | Vagues 2-4 |
| 6 — Portabilité technique | Runbook de restauration testé à blanc (DB export, assets, redéploiement hors Vercel) | Environnement vierge de test | Restauration réussie sans perte (hashes vérifiés) | Temps de test sous-estimé | 3-6 j | Vague 3 |

## Règles de cadence
- Le débit suit la capacité de **relecture**, jamais l'inverse : pas de nouveau chapitre en rédaction au-delà de 2 en parallèle tant que la file de relecture n'est pas vide.
- Chaque vague se termine par une validation complète (tests/lint/build + vérification des liens) et un rapport avant la suivante.
