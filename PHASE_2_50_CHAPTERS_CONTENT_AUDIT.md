# PHASE 2.50 — AUDIT DE CONTENU DES 45 PAGES CHAPITRES

Méthode : récupération des 45 URL `/chapitres/...` depuis le sitemap de production, puis requête HTTP sur chacune (statut, title, meta description, canonical, H1, présence du JSON-LD BreadcrumbList) et comptage des ressources réelles du catalogue (résumés/exercices associés tels qu'affichés). Aucun téléchargement complet de PDF.

## Résultat global
- **45/45 pages en HTTP 200**, canonique auto-référente correcte sur les 45, H1 unique présent, JSON-LD BreadcrumbList présent.
- Classes (A = essentiel + résumé(s) + exercice(s) ; B = essentiel + résumé(s) ou exercice(s) ; C = essentiel seul ; D = erreur technique) : **A=7, B=14, C=24, D=0**.
- Aucune erreur technique (D) ; le risque principal identifié est la quasi-duplication des descriptions des pages C de physique (même formulation, seul le titre diffère) — corrigé en Phase 2.50 (partie du catalogue explicite + reformulation, voir rapport pédagogique).

## Matrice (slug, classe, HTTP, ressources du catalogue)
| # | Slug | Classe | HTTP | Résumés | Exercices | Canonique OK |
|---:|---|:---:|---:|---:|---:|:---:|
| 1 | `maths-01-groupes-anneaux-arithmetique-algebres` | B | 200 | 1 | 0 | oui |
| 2 | `maths-02-reduction-des-endomorphismes` | A | 200 | 1 | 2 | oui |
| 3 | `maths-03-fonctions-convexes` | C | 200 | 0 | 0 | oui |
| 4 | `maths-04-espaces-vectoriels-normes` | B | 200 | 1 | 0 | oui |
| 5 | `maths-05-limites-continuite` | C | 200 | 0 | 0 | oui |
| 6 | `maths-06-compacite-connexite-dimension-finie` | C | 200 | 0 | 0 | oui |
| 7 | `maths-07-fonctions-vectorielles-de-la-variable-reelle` | C | 200 | 0 | 0 | oui |
| 8 | `maths-08-series-numeriques-et-vectorielles` | C | 200 | 0 | 0 | oui |
| 9 | `maths-09-familles-sommables` | C | 200 | 0 | 0 | oui |
| 10 | `maths-10-suites-et-series-de-fonctions` | A | 200 | 1 | 1 | oui |
| 11 | `maths-11-series-entieres` | A | 200 | 1 | 1 | oui |
| 12 | `maths-12-integration-sur-un-intervalle-quelconque` | B | 200 | 2 | 0 | oui |
| 13 | `maths-13-convergence-dominee-et-applications` | C | 200 | 0 | 0 | oui |
| 14 | `maths-14-espaces-prehilbertiens-et-euclidiens` | B | 200 | 2 | 0 | oui |
| 15 | `maths-15-espaces-probabilises` | B | 200 | 1 | 0 | oui |
| 16 | `maths-16-variables-aleatoires-discretes` | B | 200 | 1 | 0 | oui |
| 17 | `maths-17-equations-differentielles-lineaires` | A | 200 | 1 | 1 | oui |
| 18 | `maths-18-calcul-differentiel` | C | 200 | 0 | 0 | oui |
| 19 | `physique-01-changements-de-referentiels` | B | 200 | 3 | 0 | oui |
| 20 | `physique-02-dynamique-en-referentiel-non-galileen` | B | 200 | 0 | 1 | oui |
| 21 | `physique-03-frottement-solide` | A | 200 | 1 | 1 | oui |
| 22 | `physique-04-signaux-periodiques-et-filtrage` | B | 200 | 0 | 1 | oui |
| 23 | `physique-05-electronique-numerique` | B | 200 | 1 | 0 | oui |
| 24 | `physique-06-modele-scalaire-des-ondes-lumineuses` | A | 200 | 1 | 1 | oui |
| 25 | `physique-07-interferences-a-2-ondes` | C | 200 | 0 | 0 | oui |
| 26 | `physique-08-trous-d-young` | B | 200 | 1 | 0 | oui |
| 27 | `physique-09-interferometre-de-michelson` | B | 200 | 1 | 0 | oui |
| 28 | `physique-10-interferences-a-n-ondes` | A | 200 | 1 | 1 | oui |
| 29 | `physique-11-champ-electrostatique` | B | 200 | 1 | 0 | oui |
| 30 | `physique-12-exemples-de-champs-electrostatiques` | C | 200 | 0 | 0 | oui |
| 31 | `physique-13-dipole-electrostatique` | B | 200 | 1 | 0 | oui |
| 32 | `physique-14-champ-magnetostatique` | C | 200 | 0 | 0 | oui |
| 33 | `physique-15-dipole-magnetique` | C | 200 | 0 | 0 | oui |
| 34 | `physique-16-equations-de-maxwell` | C | 200 | 0 | 0 | oui |
| 35 | `physique-17-energie-du-champ-electromagnetique` | C | 200 | 0 | 0 | oui |
| 36 | `physique-18-ondes-electromagnetiques-dans-le-vide` | C | 200 | 0 | 0 | oui |
| 37 | `physique-19-dispersion-des-ondes-electromagnetiques-dans-un-plasma` | C | 200 | 0 | 0 | oui |
| 38 | `physique-20-reflexion-des-ondes-electromagnetiques-sur-un-conducteur` | C | 200 | 0 | 0 | oui |
| 39 | `physique-21-rayonnement-dipolaire` | C | 200 | 0 | 0 | oui |
| 40 | `physique-22-systemes-ouverts-en-regime-stationnaire` | C | 200 | 0 | 0 | oui |
| 41 | `physique-23-transferts-thermiques` | C | 200 | 0 | 0 | oui |
| 42 | `physique-24-introduction-a-la-mecanique-quantique` | C | 200 | 0 | 0 | oui |
| 43 | `physique-25-particule-quantique-libre` | C | 200 | 0 | 0 | oui |
| 44 | `physique-26-particule-quantique-dans-un-potentiel` | C | 200 | 0 | 0 | oui |
| 45 | `physique-27-thermodynamique-statistique` | C | 200 | 0 | 0 | oui |

## Lecture de la matrice
- Les pages A (7) concentrent la valeur complète vérifiable (ex. réduction des endomorphismes : résumé confirmé + 2 exercices, déjà observé en production).
- Les pages C (24) restent utiles comme points d'entrée directs vers le cours essentiel du chapitre, avec contexte matière/partie ; leur description a été différenciée par la partie du catalogue (physique) ou le nombre de pages (maths).
- Aucun document attribué à un mauvais chapitre n'a été relevé : les associations résumés/exercices proviennent des tables vérifiées des phases antérieures (`chapter-profiles.ts`), inchangées ici.
