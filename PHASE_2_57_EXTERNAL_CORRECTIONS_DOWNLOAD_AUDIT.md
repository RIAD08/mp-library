# PHASE 2.57 — AUDIT DES PDF EXTERNES DE CORRIGÉS CCP (MATHS-FRANCE)

Méthode (2026-12-09, sans contournement) : pour chaque page `maths-france.fr/math-spe/problemes/ccinp/ccinp-<année>`, extraction des ancres `[Corrigé]` avec leur titre de section (« CCINP <année>. Section MP. Mathématiques <1|2>. ») — le texte d'ancre seul est ambigu (plusieurs filières), le couple section+matière lève l'ambiguïté. Chaque PDF candidat a ensuite été testé en GET/Range `bytes=0-1023` (statut, Content-Type, signature `%PDF-`, taille totale via Content-Range), puis téléchargé temporairement hors dépôt pour contrôle de contenu (pdfinfo + en-tête de première page). Aucun de ces PDF n'est hébergé par MP Library.

## Résultats par année (section MP uniquement)

| Année | M1 corrigé (page→PDF) | M2 corrigé (page→PDF) |
|---|---|---|
| 2000 | — absent de la page — | — absent de la page — |
| 2001 | — absent de la page — | https://maths-france.fr/wp-content/uploads/CCP_2001_MP_M2_corrige.pdf |
| 2002 | — absent de la page — | https://maths-france.fr/wp-content/uploads/CCP_2002_MP_M2_corrige.pdf |
| 2003 | https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M2_corrige.pdf |
| 2004 | — absent de la page — | — absent de la page — |
| 2005 | — absent de la page — | — absent de la page — |
| 2006 | https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M2_corrige.pdf |
| 2007 | https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M2_corrige.pdf |
| 2008 | https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M2_corrige.pdf |
| 2009 | https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M2_corrige.pdf |
| 2010 | https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M2_corrige.pdf |
| 2011 | https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M2_corrige.pdf |
| 2012 | https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M2_corrige.pdf |
| 2013 | https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M2_corrige.pdf |
| 2014 | https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M2_corrige.pdf |
| 2015 | https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M2_corrige.pdf |
| 2016 | https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M2_corrige.pdf |
| 2017 | https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M2_corrige.pdf |
| 2018 | https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M2_corrige.pdf |
| 2019 | https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M2_corrige.pdf |
| 2020 | https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M2_corrige.pdf |
| 2021 | https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M2_corrige.pdf |
| 2022 | https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M2_corrige.pdf |
| 2023 | https://maths-france.fr/wp-content/uploads/CCP_2023_MxP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2023_MPc_M2_corrige.pdf |
| 2024 | https://maths-france.fr/wp-content/uploads/CCP_2024_uMP_M1_corrige.pdf | https://maths-france.fr/wp-content/uploads/CCP_2024_MP_MjPI_M2_corrige.pdf |

## Tests GET/Range (42/42)

- Statut **206**, `application/pdf`, signature `%PDF-` sur les **42 PDF** MP (2001-M2, 2002-M2, 2003, 2006–2024).
- Tailles : 100 062 à 147 166 octets. Aucune redirection vers une page de connexion, aucun abonnement requis pour ces fichiers publics `wp-content/uploads`.
- Contenu vérifié (téléchargement temporaire hors dépôt) : première page « SESSION <année> … FILIERE MP MATHEMATIQUES <1|2> » conforme à la section de la page pour les 42 fichiers, y compris 2019/2020 (liens Enoncé et Corrigé sur la même ligne de page) et 2023/2024 (noms de fichiers à préfixe inhabituel — `MxP_`, `MPc_`, `uMP_`, `MP_MjPI_` — tranchés par le titre de section et l'en-tête interne du PDF).

## Absences Maths-France (8 références)

2000 M1/M2 et 2005 M1/M2 : pages gabarit vide (0 PDF, 0 occurrence de session). 2001 M1 : seule la section MP Mathématiques 2 est publiée. 2002 M1 : énoncé seul. 2004 M1/M2 : énoncés seuls. Voir `PHASE_2_57_FIVE_BROKEN_LINKS_RESOLUTION.md` (périmètre étendu à 8).

## Permission de redistribution

Mentions légales Maths-France : « Toute reproduction, représentation, modification, publication, adaptation … est interdite, sauf autorisation écrite préalable » ; CGU : le client « ne peut en aucune manière réutiliser, céder ou exploiter pour son propre compte tout ou partie des éléments ou travaux du Site ». `robots.txt` autorise `User-agent: *` sans disallow. **Aucune autorisation d'hébergement n'existe au dossier → MP Library n'héberge aucune copie.** Le lien direct ajouté en Phase 2.57 est l'URL publique publiée par l'auteur lui-même sur sa page, servie par le serveur de l'auteur ; il ne contourne aucune restriction d'accès (le fichier est librement accessible à tout visiteur de la page) et s'accompagne du lien « Page de l'auteur ». Incertitude résiduelle assumée : les CGU interdisent la réutilisation du contenu ; un simple hyperlien de renvoi n'est pas une reproduction, mais si l'auteur manifeste une opposition, les liens directs seront retirés au profit des seules pages d'auteur.
