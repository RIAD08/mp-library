# PHASE 2.57 — IMPLÉMENTATION DES TÉLÉCHARGEMENTS DIRECTS

## Modèle retenu (aucun hébergement tiers)
- **42 corrigés Maths-France** : `href` = PDF direct public de l'auteur (`wp-content/uploads/..._corrige.pdf`), `landingHref` = page `ccinp-<année>`, `sourceName = "Maths-France"`.
- **8 corrigés AlloSchool** : `href` = PDF direct public (`assets/documents/course-236/...-corrige.pdf`), `landingHref` = page `element/<id>`, `sourceName = "AlloSchool"`.
- **4 corrigés originaux MP Library** (2025–2026, inchangés) : PDF hébergés du site, badges 2025 « BROUILLON NON VÉRIFIÉ » / « NON VÉRIFIÉ » préservés.
- **Énoncés inchangés** : liens officiels CCINP (directs 2014+, archive avant) — aucune régression.

## Changements de code
1. `data/ccp-sessions.ts` : les 50 `corrige.href` 2000–2024 deviennent les PDF directs vérifiés ; ajout des champs optionnels `landingHref` et `sourceName` au type `CcpSessionDocument` ; commentaire d'en-tête mis à jour (Phase 2.57). Les métadonnées `pages` sont conservées telles quelles (pour 2023/2024, elles reflètent le volume agrégé multi-filières ; les PDF auteur font 6–8 p. — écart documenté, l'identité est prouvée par l'en-tête interne).
2. `app/ccp-enonces-corriges/page.tsx` : `Doc` gagne `landingHref`/`sourceName` ; la carte corrigé externe affiche le bouton principal « Télécharger le PDF chez l'auteur » (PDF direct, nouvel onglet) et le lien secondaire « Page de l'auteur » ; badge « CORRIGÉ SECONDAIRE — PDF CHEZ <SOURCE> » ; note explicite « MP Library n'héberge aucune copie » ; paragraphes d'introduction/transparence/limites mis à jour.
3. `data/search-index.ts` : la description des corrigés CCP mentionne « PDF direct chez <source> » ; le `downloadHref` de recherche pointe désormais le vrai PDF (comportement inchangé sinon).
4. `tests/ccp-navigation.test.ts` + `tests/global-search.test.ts` : assertions adaptées au nouveau modèle (50 PDF directs : 42 MF + 8 AlloSchool, `landingHref` distinct, hôtes autorisés, bouton/libellés, badges 2025 préservés).

## Comportement de téléchargement
Liens externes en `target="_blank" rel="noopener noreferrer"`, sans attribut `download` (ignoré en cross-origin). Le navigateur ouvre/enregistre le PDF selon son Content-Type (`application/pdf`) — c'est le comportement natif d'un lien PDF direct, identique à celui des énoncés officiels déjà en place. Aucune copie n'est servie par MP Library ou Vercel pour ces 50 fichiers : le trafic et le fichier restent chez l'auteur.

## URLs directes implémentées et testées (GET/Range 206, %PDF-)

### Maths-France (42)
| Année | Matière | Source | URL PDF | Range | Taille (o.) | Pages |
|---|---|---|---|---:|---:|---:|
| 2001 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2001_MP_M2_corrige.pdf | 206 | 115101 | 7 |
| 2002 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2002_MP_M2_corrige.pdf | 206 | 104934 | 7 |
| 2003 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M1_corrige.pdf | 206 | 110391 | 8 |
| 2003 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M2_corrige.pdf | 206 | 130177 | 9 |
| 2006 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M1_corrige.pdf | 206 | 147166 | 10 |
| 2006 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M2_corrige.pdf | 206 | 110597 | 6 |
| 2007 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M1_corrige.pdf | 206 | 134224 | 9 |
| 2007 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M2_corrige.pdf | 206 | 131514 | 8 |
| 2008 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M1_corrige.pdf | 206 | 129466 | 9 |
| 2008 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M2_corrige.pdf | 206 | 105357 | 6 |
| 2009 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M1_corrige.pdf | 206 | 111020 | 6 |
| 2009 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M2_corrige.pdf | 206 | 108755 | 6 |
| 2010 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M1_corrige.pdf | 206 | 128425 | 7 |
| 2010 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M2_corrige.pdf | 206 | 100062 | 5 |
| 2011 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M1_corrige.pdf | 206 | 125037 | 7 |
| 2011 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M2_corrige.pdf | 206 | 110780 | 6 |
| 2012 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M1_corrige.pdf | 206 | 100974 | 6 |
| 2012 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M2_corrige.pdf | 206 | 119516 | 7 |
| 2013 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M1_corrige.pdf | 206 | 134720 | 8 |
| 2013 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M2_corrige.pdf | 206 | 104981 | 5 |
| 2014 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M1_corrige.pdf | 206 | 118525 | 7 |
| 2014 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M2_corrige.pdf | 206 | 112550 | 7 |
| 2015 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M1_corrige.pdf | 206 | 116596 | 8 |
| 2015 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M2_corrige.pdf | 206 | 114136 | 6 |
| 2016 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M1_corrige.pdf | 206 | 118249 | 8 |
| 2016 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M2_corrige.pdf | 206 | 118008 | 7 |
| 2017 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M1_corrige.pdf | 206 | 102230 | 7 |
| 2017 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M2_corrige.pdf | 206 | 114285 | 6 |
| 2018 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M1_corrige.pdf | 206 | 129530 | 7 |
| 2018 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M2_corrige.pdf | 206 | 119806 | 8 |
| 2019 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M1_corrige.pdf | 206 | 116551 | 8 |
| 2019 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M2_corrige.pdf | 206 | 120327 | 6 |
| 2020 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M1_corrige.pdf | 206 | 143312 | 10 |
| 2020 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M2_corrige.pdf | 206 | 108849 | 7 |
| 2021 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M1_corrige.pdf | 206 | 128109 | 7 |
| 2021 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M2_corrige.pdf | 206 | 114044 | 6 |
| 2022 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M1_corrige.pdf | 206 | 130906 | 7 |
| 2022 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M2_corrige.pdf | 206 | 117091 | 6 |
| 2023 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2023_MxP_M1_corrige.pdf | 206 | 120022 | 6 |
| 2023 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2023_MPc_M2_corrige.pdf | 206 | 108635 | 6 |
| 2024 | M1 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2024_uMP_M1_corrige.pdf | 206 | 111099 | 8 |
| 2024 | M2 | Maths-France | https://maths-france.fr/wp-content/uploads/CCP_2024_MP_MjPI_M2_corrige.pdf | 206 | 119073 | 7 |

### AlloSchool (8)
| Année | Matière | Source | URL PDF | Range | Taille (o.) | Pages |
|---|---|---|---|---:|---:|---:|
| 2000 | M1 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2000-corrige.pdf | 206 | 56076 | 4 |
| 2000 | M2 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2000-corrige.pdf | 206 | 117562 | 5 |
| 2001 | M1 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2001-corrige.pdf | 206 | 83572 | 3 |
| 2002 | M1 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2002-corrige.pdf | 206 | 76543 | 5 |
| 2004 | M1 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2004-corrige.pdf | 206 | 182703 | 7 |
| 2004 | M2 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2004-corrige.pdf | 206 | 134555 | 8 |
| 2005 | M1 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2005-corrige.pdf | 206 | 98119 | 3 |
| 2005 | M2 | AlloSchool | https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2005-corrige.pdf | 206 | 98812 | 5 |

### MP Library hébergés (4, inchangés)
| Année | Matière | URL | Taille (o.) | Pages | Statut |
|---|---|---|---:|---:|---|
| 2025 | M1 | /documents/ccp/2025/m1/CCP_2025_M1_Corrige_Complet.pdf | 904539 | 9 | BROUILLON NON VÉRIFIÉ (préservé) |
| 2025 | M2 | /documents/ccp/2025/m2/CCP_2025_M2_Corrige_Complet.pdf | 1261748 | 14 | NON VÉRIFIÉ (préservé) |
| 2026 | M1 | /documents/ccp/2026/m1/CCP_2026_M1_Corrige_Complet.pdf | 302400 | 11 | Original MP Library — non officiel |
| 2026 | M2 | /documents/ccp/2026/m2/CCP_2026_M2_Corrige_Complet.pdf | 906984 | 8 | Original MP Library — non officiel |
