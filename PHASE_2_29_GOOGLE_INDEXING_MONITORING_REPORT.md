# PHASE 2.29 — SUIVI D'INDEXATION GOOGLE (propriété omega)

**Verdict 2.29 (rappel de la baseline fournie le 2026-12-07) : INDEXING RETRY BLOCKED BY QUOTA.**
Sitemap « Opération effectuée », 5 pages découvertes ; aucune URL explorée ni indexée au 2026-12-06.

> Note de forme : ce fichier n'existait pas dans le dépôt au moment du suivi du 2026-12-07 (recherche exhaustive `*2_29*` / `*INDEXING*` : aucun résultat). Il est créé à cette date avec la baseline ci-dessus et la section de suivi datée ci-dessous ; aucun contenu antérieur n'a été inventé.

---

## Suivi du 2026-12-07 — retry Search Console (quota dépassé dès la 1re demande)

### Cadre respecté
- Session Search Console reprise dans l'onglet existant, **toujours authentifiée** (compte « riad (hourmatriad07@gmail.com) » visible dans l'interface) et propriété confirmée : `https://mp-library-omega.vercel.app/` (combobox « Inspecter n'importe quelle URL de https://mp-library-omega.vercel.app/ »).
- **Aucune modification** de code, Vercel, DNS, domaines, redirections, robots ou paramètres effectuée dans le cadre de ce suivi.
- Aucune URL n'est déclarée indexée : Search Console ne rapporte aucune URL indexée (voir §2).

### 1. Sitemap (état relevé 2026-12-07)
| Élément | Valeur relevée |
|---|---|
| Sitemap | `https://mp-library-omega.vercel.app/sitemap.xml` |
| URL envoyées | 6 déc. 2026 |
| Dernière lecture | 6 déc. 2026 |
| État | **Opération effectuée** |
| Pages découvertes | 5 |
| Vidéos découvertes | 0 |

Preuve : `PHASE_2_29_FOLLOWUP_2026-12-07_SCREENSHOTS/01-sitemap-omega.jpg`.

### 2. Inspection des 5 URL prioritaires (lecture seule)

| # | URL | Statut indexation (texte exact GSC) | Découverte / source | Dernière exploration | Canonique utilisateur | Canonique Google |
|---|---|---|---|---|---|---|
| 1 | `/` (accueil) | « Cette URL n'a pas été indexée par Google » — « La page n'est pas indexée : Google ne reconnaît pas cette URL » | Sitemaps : « Aucun sitemap référent détecté » ; page d'origine : « Aucune page d'origine détectée » | Sans objet (jamais explorée) | Sans objet | Sans objet |
| 2 | `/maths` | « Cette URL n'a pas été indexée par Google » — « La page n'est pas indexée : **Détectée, actuellement non indexée** » | Sitemaps : `https://mp-library-omega.vercel.app/sitemap.xml` ; page d'origine : `https://mp-library-omega.vercel.app/exercices` (et le sitemap) | Sans objet (jamais explorée) | Sans objet | Sans objet |
| 3 | `/physique` | « Cette URL n'a pas été indexée par Google » — « Google ne reconnaît pas cette URL » | Aucun sitemap référent ; aucune page d'origine détectée | Sans objet | Sans objet | Sans objet |
| 4 | `/exercices` | « Cette URL n'a pas été indexée par Google » — « Google ne reconnaît pas cette URL » | Aucun sitemap référent ; aucune page d'origine détectée | Sans objet | Sans objet | Sans objet |
| 5 | `/ccp-enonces-corriges` | « Cette URL n'a pas été indexée par Google » — « Google ne reconnaît pas cette URL » | Aucun sitemap référent ; aucune page d'origine détectée | Sans objet | Sans objet | Sans objet |

Faits complémentaires relevés : « Exploration autorisée ? », « Récupération de page », « Indexation autorisée ? » = « Sans objet » pour les 5 URL (jamais explorées) ; le rapport d'indexation des pages affiche « Traitement des données en cours, veuillez réessayer dans un jour environ ».

Écart factuel à noter (sans interprétation) : le sitemap déclare 5 pages découvertes, mais l'inspection ne rattache un sitemap référent qu'à `/maths` ; les 4 autres URL prioritaires sont « non reconnues » par l'outil d'inspection.

### 3. Demandes d'indexation — arrêt immédiat sur quota (règle respectée)

- **Accueil (1re demande, ordre prioritaire respecté)** : bouton « Demander une indexation » cliqué une seule fois. Réponse exacte de Google :

  > **« Quota dépassé — Désolé, nous n'avons pas pu traiter cette demande, car vous avez dépassé votre quota quotidien. Veuillez réessayer de l'envoyer demain. »**

  Preuve : `PHASE_2_29_FOLLOWUP_2026-12-07_SCREENSHOTS/02-quota-depasse-accueil.jpg`.
- **Application immédiate de la règle d'arrêt** : aucune autre demande n'a été envoyée ce jour-là. `/maths`, `/physique`, `/exercices` et `/ccp-enonces-corriges` : **0 tentative** dans ce suivi (inspections en lecture seule uniquement).

### 4. Verdict du suivi 2026-12-07

**INDEXING RETRY BLOCKED BY QUOTA** (inchangé par rapport à la baseline 2.29).
Sitemap toujours « Opération effectuée » (5 pages découvertes, dernière lecture 6 déc. 2026) ; aucune des 5 URL prioritaires n'est explorée ni indexée selon Search Console ; la demande d'indexation de l'accueil a été refusée pour quota quotidien dépassé.

### 5. Suite recommandée
Reprendre quota-aware à partir du lendemain (2026-12-08) : une demande par jour dans l'ordre prioritaire (accueil d'abord), arrêt immédiat dès « Quota dépassé », sans retries multiples le même jour. Ne déclarer une URL indexée que lorsque Search Console l'affichera explicitement dans l'inspection.

### Preuves capturées
- `PHASE_2_29_FOLLOWUP_2026-12-07_SCREENSHOTS/01-sitemap-omega.jpg` — sitemap omega « Opération effectuée », 5 pages découvertes.
- `PHASE_2_29_FOLLOWUP_2026-12-07_SCREENSHOTS/02-quota-depasse-accueil.jpg` — réponse « Quota dépassé » sur la demande d'indexation de l'accueil.

---

## Suivi du 2026-12-08 — inspection lecture seule : PREMIÈRE URL INDEXÉE (`/ccp-enonces-corriges`)

### Cadre
Session Search Console authentifiée reprise sur la propriété confirmée `https://mp-library-omega.vercel.app/` (compte riad(hourmatriad07@gmail.com) visible). Lecture seule : **aucune demande d'indexation soumise, aucun paramètre modifié**.

### 1. Sitemap (état relevé)
| Élément | Valeur |
|---|---|
| Sitemap | `https://mp-library-omega.vercel.app/sitemap.xml` |
| URL envoyées | 6 déc. 2026 |
| Dernière lecture | **8 déc. 2026** (changée depuis le suivi du 07/12) |
| État | **Opération effectuée** |
| Pages découvertes | **6** (était 5 le 07/12) |
| Vidéos découvertes | 0 |

Le sitemap relu contient désormais les 6 URL canoniques live (ajout de `/cartographie` déployé en Phase 2.47).

### 2. Inspection des 5 URL prioritaires (+ `/cartographie` en 6e contrôle)

| URL | Statut exact GSC | Découverte | Dernière exploration | Canonique déclarée | Canonique sélectionnée |
|---|---|---|---|---|---|
| `/` | Non indexée — « Google ne reconnaît pas cette URL » | Aucun sitemap référent ; aucune page d'origine | Sans objet (jamais explorée) | Sans objet | Sans objet |
| `/maths` | Non indexée — « Détectée, actuellement non indexée » | Via `sitemap.xml` | Sans objet | Sans objet | Sans objet |
| `/physique` | Non indexée — « Google ne reconnaît pas cette URL » | Aucun sitemap référent ; aucune page d'origine | Sans objet | Sans objet | Sans objet |
| `/exercices` | Non indexée — « Détectée, actuellement non indexée » | Via `sitemap.xml` | Sans objet | Sans objet | Sans objet |
| **`/ccp-enonces-corriges`** | **Indexée** — « Cette URL est sur Google » / « La page est indexée » | Via `sitemap.xml` (page d'origine = sitemap) | **7 déc. 2026, 20:54:41** — Googlebot pour smartphone ; récupération réussie ; exploration autorisée : Oui ; indexation autorisée : Oui | `https://mp-library-omega.vercel.app/ccp-enonces-corriges` | URL inspectée (identique) |
| `/cartographie` (contrôle 2.49) | Non indexée — « Google ne reconnaît pas cette URL » | Aucun sitemap référent détecté au moment du contrôle | Sans objet | Sans objet | Sans objet |

Points relevés pour `/ccp-enonces-corriges` : mention « HTTPS — la page est diffusée via HTTPS » (valide) et « Fils d'Ariane — 1 élément valide détecté » (valide).

### 3. Diagnostic fondé uniquement sur l'évidence affichée
- **Fait établi** : Google a exploré et indexé `/ccp-enonces-corriges` le 7 décembre 2026 via le sitemap, avec canonique cohérente (déclarée = sélectionnée = inspectée). C'est la **première URL du site explicitement rapportée indexée** par Search Console.
- **Fait établi** : `/maths` et `/exercices` sont désormais « Détectée » via le sitemap (elles ne l'étaient pas toutes les deux le 07/12 où seule `/maths` l'était) mais toujours non explorées.
- **Fait établi** : `/`, `/physique` et `/cartographie` restent « non reconnues » par l'outil d'inspection alors même que le sitemap relu le 08/12 déclare 6 pages découvertes — écart factuel entre le compteur du sitemap et le rattachement par URL, sans interprétation supplémentaire.
- **Performances** (page Performances, mise à jour « il y a 3,5 heures ») : **0 clic, 0 impression**, CTR 0 %, position 0 — aucune requête ne génère encore d'impression ; aucune donnée de requête exploitable à ce stade.
- Aucune erreur de serveur, aucun problème de canonique et aucun blocage robots affichés pour l'URL indexée ; pour les URL non explorées, tous les champs d'exploration sont « Sans objet » (pas d'erreur détectée à rapporter).

### 4. Verdict du suivi 2026-12-08
**CHANGEMENT : 1 URL INDEXÉE** (`/ccp-enonces-corriges`, explorée le 07/12/2026). Les 5 autres restent non indexées (2 détectées via sitemap, 3 non reconnues par l'inspection). Aucune demande d'indexation n'a été soumise dans ce suivi (lecture seule) ; le quota quotidien constaté le 07/12 n'a pas été retesté.

### Preuves
- `PHASE_2_29_FOLLOWUP_2026-12-08_SCREENSHOTS/01-ccp-indexee.jpg` — inspection : « Cette URL est sur Google », « La page est indexée », dernière exploration 7 déc. 2026.
