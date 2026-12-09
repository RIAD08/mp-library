# PHASE 2.50 — DÉCISIONS D'INDEXABILITÉ PAR PAGE

Principe appliqué : aucune page supprimée, aucun `noindex` de précaution. Décision par classe mesurée (voir matrice d'audit) :

| Classe | Nombre | Décision | Justification |
|---|---:|---|---|
| A — essentiel + résumé(s) + exercice(s) | 7 | **Indexable (conservée)** | Valeur complète vérifiable, intention « cours + exercices corrigés » satisfaite |
| B — essentiel + résumé(s) ou exercice(s) | 14 | **Indexable (conservée)** | Ressource principale + au moins un complément réel |
| C — essentiel seul | 24 | **Indexable (conservée, description différenciée)** | Point d'entrée direct et unique vers le cours du chapitre ; intitulés de recherche réels (ex. « équations de Maxwell MP cours ») ; exclusion = perte d'accès direct sans gain de qualité démontré pour les autres pages. À réévaluer si Google les traite en contenu faible après exploration réelle. |
| D — erreur technique | 0 | — | Aucune page dans ce cas |

- Sitemap : **51 URL avant et après** (45 chapitres conservés, aucun retrait).
- Aucun `noindex` ajouté ; les pages utilitaires déjà en `noindex` (`/feedback`, `/parametres`, `/espace`, `/pov` sans ressource) sont inchangées et hors sitemap.
- Réévaluation prévue sur preuve : si GSC signale « Détectée, actuellement non indexée » durablement malgré exploration, ou un motif de faible qualité explicite, la décision pourra être revue page par page (enrichissement ou exclusion ciblée) — pas avant, sur la seule base d'une présomption.
