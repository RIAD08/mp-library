# CCP — ÉCHECS ET LIENS PROBLÉMATIQUES (AUDIT LECTURE SEULE)

## Références cassées / inadéquates (classe E : 5)
| Référence | Constat (revérifié 2026-12-09) | Impact utilisateur |
|---|---|---|
| 2000 — Mathématiques 1 | Page `ccinp-2000` HTTP 200 mais gabarit vide : 0 occurrence « CCP 2000 », aucune correction listée | Le bouton « Voir la correction » mène à une page sans la correction annoncée |
| 2000 — Mathématiques 2 | Idem (même page) | Idem |
| 2005 — Mathématiques 1 | Page `ccinp-2005` HTTP 200, gabarit vide (0 occurrence) | Idem |
| 2005 — Mathématiques 2 | Idem (même page) | Idem |
| 2001 — Mathématiques 1 | Page `ccinp-2001` HTTP 200 listant uniquement « Section MP. Mathématiques 2 » | Le lien M1 ne confirme pas la correction M1 annoncée |

Remplacements candidats vérifiés comme pages existantes (AlloSchool, titres conformes, HTTP 200) — **non appliqués** (décision propriétaire) : 2000 M1 `element/29866`, 2000 M2 `element/29868`, 2001 M1 `element/29869`, 2005 M1 `element/29886`, 2005 M2 `element/29888`. Téléchargement effectif des documents AlloSchool non testé (compte/abonnement éventuel).

## Faux échecs écartés
- 12 énoncés officiels en HEAD 404 (2014, 2015, 2017, 2018, 2019, 2025) : GET/Range confirme 206 application/pdf sur les 12 — refus de HEAD par le serveur CCINP, pas des liens morts.
- Aucun PDF hébergé corrompu : les 4 corrigés MP Library répondent HEAD 200 + Range 206 avec en-tête %PDF-.

## Boutons trompeurs
- Les 45 boutons « Voir la correction chez l'auteur » sont exacts (page externe) ; les 5 cas E ci-dessus sont les seuls où la destination ne contient pas la correction annoncée.
