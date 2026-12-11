# PHASE 2.57 — RÉSOLUTION DES LIENS DÉFECTUEUX (8 RÉFÉRENCES)

Périmètre : les 5 références classées E par l'audit de téléchargement (2000 M1/M2, 2001 M1, 2005 M1/M2) **plus** 3 absences découvertes par l'audit approfondi de la Phase 2.57 (2002 M1, 2004 M1/M2), que l'audit précédent, fondé sur le seul statut HTTP 200 de la page, classait à tort « C ».

## Constat Maths-France (revérifié le 2026-12-09)
- 2000 : page `ccinp-2000` sans aucun PDF ni mention de session (gabarit vide).
- 2005 : idem (`ccinp-2005`).
- 2001 : section MP publiée = Mathématiques 2 uniquement.
- 2002 : MP Mathématiques 1 = énoncé seul, pas de corrigé.
- 2004 : MP Mathématiques 1 et 2 = énoncés seuls, pas de corrigés.

## Remplacement retenu : AlloSchool (source autorisée par défaut, aucun hébergement)

Vérifications pour chaque candidat : page `element/<id>` HTTP 200 avec titre exact « CCP Maths <1|2> MP <année> Corrigé » ; PDF direct lié depuis la page, testé en GET/Range anonyme (206, `application/pdf`, `%PDF-`) ; contenu contrôlé par téléchargement temporaire hors dépôt (en-tête session/matière + nombre de pages concordant avec les volumes locaux archivés).

| Référence | Page AlloSchool | PDF direct (testé) | Taille / pages | En-tête interne (1re page) |
|---|---|---|---|---|
| 2000 M1 | https://www.alloschool.com/element/29866 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2000-corrige.pdf (Range 206, %PDF-) | 56076 o. / 4 p. | ENSI-MP Mathématiques 1 — François Saint Pierre |
| 2000 M2 | https://www.alloschool.com/element/29868 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2000-corrige.pdf (Range 206, %PDF-) | 117562 o. / 5 p. | C.C.P. MP Math 2 2000 |
| 2001 M1 | https://www.alloschool.com/element/29869 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2001-corrige.pdf (Range 206, %PDF-) | 83572 o. / 3 p. | CCP 2001 MP Mathématiques 1 — corrigé de JL Lamard |
| 2002 M1 | https://www.alloschool.com/element/29874 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2002-corrige.pdf (Range 206, %PDF-) | 76543 o. / 5 p. | Corrigé Maths 1 ENSI 2002 MP |
| 2004 M1 | https://www.alloschool.com/element/29882 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2004-corrige.pdf (Range 206, %PDF-) | 182703 o. / 7 p. | CCP épreuve de Mathématiques 1 MP 2004 |
| 2004 M2 | https://www.alloschool.com/element/29884 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2004-corrige.pdf (Range 206, %PDF-) | 134555 o. / 8 p. | CCP 2004 corrigé Mathématiques 2 MP |
| 2005 M1 | https://www.alloschool.com/element/29886 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2005-corrige.pdf (Range 206, %PDF-) | 98119 o. / 3 p. | CCP 2005 Mathématiques 1 — corrigé proposé par R. Palisse (en-tête « MPI » de l'époque) |
| 2005 M2 | https://www.alloschool.com/element/29888 | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2005-corrige.pdf (Range 206, %PDF-) | 98812 o. / 5 p. | CCP 2005 Mathématiques 2 MP |

## Décision appliquée
Pour ces 8 références, le bouton principal « Télécharger le PDF chez l'auteur » pointe le PDF AlloSchool ci-dessus et le lien secondaire « Page de l'auteur » pointe la page `element/<id>`. Badge : « CORRIGÉ SECONDAIRE — PDF CHEZ ALLOSCHOOL ». Aucune copie hébergée (les corrections sont dues à des auteurs tiers identifiables dans les PDF — Saint Pierre, Lamard, Palisse… — et la chaîne de permission AlloSchool n'est pas documentée au dossier : renvoi seul, suppression immédiate sur demande fondée de l'ayant droit).

## Alternatives écartées
- `sujetsetcorriges.fr` et Scribd (2002 M1) : agrégateurs sans provenance vérifiable, téléchargement/login non testés — non retenus alors qu'AlloSchool fournit un PDF public direct vérifié.
- Doc Solus (2004 M2) : texte OCR en ligne plutôt que PDF propre ; AlloSchool préféré (même session, pages concordantes).
- Ne rien mettre : écarté, les 8 PDF AlloSchool sont réels, accessibles sans compte et identifiés sans ambiguïté.
