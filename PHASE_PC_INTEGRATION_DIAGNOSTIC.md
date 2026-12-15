# PHASE PC — DIAGNOSTIC D'INTÉGRATION CCP PHYSIQUE PC (audit pré-implémentation, lecture seule)

Date : 2026-12-15. **Aucun fichier du dépôt n'a été modifié pendant ce diagnostic** (extractions temporaires uniquement hors dépôt). HEAD de départ et distant : `778b93784fe62b786f32b424c56a1bbbf5516096` (branche `main`, remote `RIAD08/mp-library`, Vercel `prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs`). Arbre suivi propre à l'arrivée.

## 0. BLOQUANT MAJEUR — les fichiers fournis ne sont pas de la filière PC

Les deux ZIP transmis contiennent des épreuves **MP**, pas PC (vérifié par quatre preuves concordantes) :

1. **Inventaires CSV internes** : sujets libellés « CCP/CCINP **MP** 2000 – Physique 1… », URLs sources `MP_PHYSIQUE_CCP_1_2000.enonce.pdf` (Doc‑Solus), `CCP_MP_2003_Physique_1_Enonce.pdf`, `CCINP_MP_2014_Physique_1_Enonce.pdf`.
2. **En-têtes internes des PDF** : « CCP Physique 1 **MP** 2000 » (2000) ; « SESSION 2015 MPPH008 EPREUVE SPECIFIQUE - **FILIERE MP** PHYSIQUE » ; « SESSION 2026 MP5P … **FILIÈRE MP** ».
3. **Contenu des corrigés** : « CCP ph 2015 », « CCINP ph 2024 » — corrigés MP (Lycée Joffre MP2, CPGE Maroc), cohérents avec les énoncés MP ci-dessus.
4. **Métadonnées ZIP** : `CCP_PHYSIQUE_MP_CORRIGES_ORIGINAUX.zip` et `CCP_PHYSIQUE_MP_PDF_ORIGINAUX.zip` — « MP » dans les deux noms de fichiers transmis.

**Conséquence** : intégrer ces fichiers dans une section « Physique PC » servirait des sujets MP sous un libellé PC — exactement le mélange que la mission interdit (« Ne mélange jamais les sujets Physique MP avec Physique PC »). L'intégration PC ne peut donc pas démarrer sur cette base. Voir l'§5 pour les options (fournir les bons fichiers PC, ou autoriser une récolte PC équivalente au modèle Maths — liens officiels CCINP + PDF tiers directs vérifiés sans hébergement).

## 1. Inventaire des fichiers fournis (état réel, pour mémoire)

- **Énoncés** (`CCP_PHYSIQUE_MP_PDF_ORIGINAUX.zip`, 38,7 Mo, 43 entrées) : **42 PDF**, 538 pages au total (d'après `inventaire.csv`), structure : 2000–2014 Physique 1 + Physique 2 (30 PDF), 2015–2026 une épreuve « Physique » (12 PDF). Sources : Doc‑Solus / B. Louchart / CCINP selon années ; statut déclaré dans l'inventaire : « PDF ouvert/parsable ; filière et intégralité non vérifiées visuellement ».
- **Corrigés** (`CCP_PHYSIQUE_MP_CORRIGES_ORIGINAUX.zip`, 2,44 Mo, 9 entrées) : **8 PDF** (2015 : 5 p. ; 2017 : 4 p. ; 2018 : 6 p. ; 2020 : 4 p. ; 2021 : 3 p. ; 2022 : 4 p. ; 2023 : 6 p. ; 2024 : 7 p.) + `inventaire_corriges.csv` : **34 épreuves sur 42 sans corrigé** (« CORRIGÉ INTROUVABLE »), les 8 présents « CORRIGÉ TROUVÉ MAIS NON VÉRIFIÉ » (sources pédagogiques tierces : Lycée Joffre MP2, APP Maroc).
- Les deux ZIP présents dans `Downloads` et dans `Desktop\CCP PC\` sont de même taille (2 444 808 o.) ; le second ZIP (PDF) n'existe que dans `Desktop\CCP PC\`.

## 2. Architecture actuelle de la partie Maths CCP (à reproduire, sans la modifier)

- **Données** : `data/ccp-sessions.ts` — `ccpSessions` (2000–2024 : énoncés officiels CCINP directs 2014+, archive officielle avant ; corrigés = PDF directs vérifiés chez leurs auteurs, `landingHref` + `sourceName`, aucune copie hébergée) ; 2025–2026 intégrés dans la page (corrigés originaux hébergés `public/documents/ccp/{2025,2026}/`).
- **Page** : `app/ccp-enonces-corriges/page.tsx` — sessions chronologiques dépliables, cartes par matière (badge, note de statut, boutons « Télécharger le PDF chez l'auteur » / « Page de l'auteur » pour l'externe, « Télécharger le PDF » + « Ouvrir » pour l'hébergé), descriptions transparentes, JSON‑LD `ItemList` des 54 corrigés, fil d'Ariane structuré.
- **Recherche** : `data/search-index.ts` — 100 entrées `type: "annale"` pointant les ancres `/ccp-enonces-corriges#ccp-<année>-<matière>-{enonce,corrige}` avec `downloadHref` PDF réel.
- **Navigation** : entrée unique « CCP énoncés et corrigés » ; `/concours` → 308 vers la page CCP.
- **Modèle de publication (Phase 2.57)** : aucun PDF tiers hébergé (droits : © auteurs/CCINP réservés) ; liens directs publics vérifiés (GET/Range 206 + signature %PDF‑ + en‑tête de session) ; originaux MP Library seuls hébergés.

## 3. Plan d'intégration PC proposé (en attente de fichiers PC ou d'autorisation de récolte)

| Élément | Proposition (miroir du modèle Maths, données indépendantes) |
|---|---|
| Route | `/ccp-physique-pc` (page dédiée, <details> par session, cartes par épreuve) |
| Données | `data/ccp-physique-pc-sessions.ts` (nouveau fichier, aucun partage avec `ccp-sessions.ts`) : par année, épreuves réellement organisées (Physique 1/2 anciennes années, Physique unique récentes — à établir session par session) |
| Énoncés | Liens officiels CCINP directs quand publiés (archive PC vérifiée accessible : sujets directs 2015–2026 + archive « 2003 à 2013 »), sinon page d'archive officielle — même convention que Maths |
| Corrigés | PDF directs publics vérifiés chez leurs auteurs (même protocole GET/Range + en-tête de session) ; landing page auteur en secondaire ; **aucun hébergement de copie tierce** ; corrections originales seulement si rien de fiable n'existe, étiquetées non vérifiées tant qu'une relecture humaine n'a pas eu lieu |
| Recherche | Entrées `annale` distinctes (préfixe `ccp-physique-pc-…`), filtres matière/filière indépendants |
| SEO | Métadonnées propres, canonical, JSON‑LD `ItemList` PC, entrée au sitemap (à décider : la page PC serait la 53ᵉ URL — arbitrage SEO) |
| Fichiers Maths intacts | `data/ccp-sessions.ts`, `app/ccp-enonces-corriges/page.tsx`, `public/documents/ccp/`, entrées de recherche Maths, navigation existante (ajout d'un lien, pas de refonte) |

## 4. Ressources PC disponibles et manquantes (points d'ancrage vérifiés le 2026-12-15)

- **Disponible publiquement** : archive officielle CCINP `annales-pc.html` (sujets Physique PC directs 2015–2026 + liens « Annales 2003 à 2013 ») ; archive Doc‑Solus avec motifs PC anciens répondant en PDF (testés : `PC_PHYSIQUE_CCP_1_2000` et `PC_PHYSIQUE_CCP_1_2010` → 206 application/pdf %PDF‑). Le modèle de récolte de la Phase 2.57 est donc reproductible pour PC.
- **Manquant à ce stade** : les fichiers PC eux‑mêmes (énoncés 2000–2026 et corrigés), l'inventaire session par session des épreuves réellement organisées (Physique 1/2 vs Physique unique, notamment 2014 et les années 2000), et le statut de chaque corrigé PC (externe vérifié / partiel / à rédiger). La recherche web générale étant indisponible dans cette session (HTTP 402), la récolte systématique devra passer par les motifs d'URL officiels/tiers testés un par un.

## 5. Décision requise avant toute implémentation

1. **Fournir les fichiers PC** (énoncés + corrigés PC 2000–2026), auquel cas l'intégration suit le plan §3 sur cette base ; ou
2. **Autoriser la récolte PC** équivalente au modèle Maths (liens officiels CCINP + PDF directs tiers vérifiés, sans hébergement de copies ; corrections originales seulement en dernier recours, étiquetées) ; ou
3. Réaffecter les fichiers MP fournis à leur juste filière (ils pourraient alimenter une future section « Physique MP » — hors périmètre de la présente mission, qui ne doit pas mélanger MP et PC).

En l'état : **aucune intégration PC n'a été effectuée** (aucun fichier du dépôt modifié), la partie Maths est intacte, aucun commit/push/déploiement n'a eu lieu pendant ce diagnostic.
