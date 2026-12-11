# PHASE 2.58 — FINAL PRE-DEPLOYMENT REVIEW (indépendante, lecture du diff réel)

Date de revue : 2026-12-12. Périmètre : les changements Phase 2.58 non commités. Aucune dépendance ajoutée pendant la revue.

## 1. Verdict exécutif : **CONDITIONAL GO**

- **Techniquement : GO.** Aucun défaut bloquant (Critical/High = 0). Deux corrections locales sûres ont été appliquées pendant la revue (§6) et revalidées.
- **Procéduralement conditionnel à une seule chose : votre approbation explicite de commit + push + déploiement (P1, §8).** Sans elle, rien ne part en production — la politique robots d'entraînement (P2) reste inchangée et ne bloque pas ce déploiement, puisqu'elle préserve le statu quo actuel.

## 2. Intégrité Git (vérifié avant et après revue)

- Branche : `main`. HEAD local : `d8338d5fb2f6f9654cf518a435f1b19a5f4152ce` (« docs(phase 2.57): final report… »).
- **HEAD distant = HEAD local** (`git ls-remote origin main` → `d8338d5…`) : preuve qu'aucun push n'a eu lieu.
- Index : **vide** (`git diff --cached` = rien) — aucun commit n'a eu lieu.
- `git diff --check` : exit 0 (seuls avertissements CRLF informatifs sur 2 fichiers, préexistants au dépôt Windows).
- Modifiés suivis (4) : `app/robots.ts`, `app/chapitres/[slug]/page.tsx`, `app/ccp-enonces-corriges/page.tsx`, `components/SubjectPage.tsx` (167 insertions, 8 suppressions avant corrections de revue).
- Nouveaux non suivis (4) : `components/ChapterJsonLd.tsx`, `public/llms.txt`, `tests/seo-visibility.test.ts`, `PHASE_2_58_SEO_AI_VISIBILITY_REPORT.md` (+ le présent rapport).
- Aucune modification sans rapport avec la Phase 2.58 dans l'arbre suivi.

## 3. Revue fichier par fichier

### `app/robots.ts`
Groupe nommé étendu à OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Applebot, Googlebot, Bingbot, avec `Disallow: /api/` répété (correct : un groupe nommé remplace `*`). Artefact généré relu dans `.next/server/app/robots.txt.body` et règles effectives simulées par UA : les 8 nommés → `Allow: /` + `Disallow: /api/` ; GPTBot/ClaudeBot/Google-Extended/CCBot et tout UA inconnu → héritent de `*` (`Allow: /`, `Disallow: /api/`) — **politique d'entraînement inchangée (P2 non touché)**. Aucune règle contradictoire ; `Allow: /` redondant mais valide. Réserve mineure : ChatGPT-User peut ignorer robots.txt selon son opérateur — l'autorisation explicite reste le bon signal, sans effet de bord.

### `components/ChapterJsonLd.tsx` *(nouveau)*
`LearningResource` factuel : `name` (= H1 vérifié sur les 45 pages), `description` (= texte visible d'introduction, vérifié présent dans le contenu rendu), `url` canonique absolue, `encoding` PDF en URL **absolue** (Release GitHub pour les essentiels maths, chemin interne absolutisé pour la physique — vérifiés sur artefacts), `isPartOf`/`publisher` référençant les `@id` réels de `SiteJsonLd` (`…/#website`, `…/#organization` — comparaison de chaînes exacte sur le HTML généré). Aucune note, aucun auteur, aucune date inventés. Limite honnête : pas de `dateModified`/`author` (aucune donnée vérifiée au dossier) — le schéma reste valide, simplement minimal.

### `app/chapitres/[slug]/page.tsx`
- JSON-LD branché avec les vraies données du profil. `<dl>` → `<div>` : corrige un HTML invalide (`<section>` dans `<dl>`), rendu inchangé.
- Section « Organisation dans le catalogue » : partie physique (regroupement étiqueté « inférence de la plateforme ») ou bloc de numérotation maths (étiqueté « présentation uniquement ») — aucune revendication de programme officiel, cohérent avec `data/curriculum-map.ts`. Liens même-regroupement issus de `relatedIds` (adjacences de partie) ou du bloc maths.
- **Fragilité corrigée pendant la revue** (§6-C2) : la branche « bloc » ne dépendait que de `part === null` ; un chapitre de physique sans partie mappée aurait affiché un bloc maths erroné. Aucune des 45 pages actuelles n'était touchée (vérifié exhaustivement), correction préventive appliquée et revalidée à rendu identique.
- Section « Prérequis » inchangée (« Non disponible — aucun prérequis officiel vérifié… »), tests existants toujours satisfaits.

### `components/SubjectPage.tsx`
Section « Pages dédiées par chapitre » avant la bibliothèque de documents. Validation sur HTML généré : `/maths` = **18 ancres uniques, 0 doublon**, `/physique` = **27 ancres uniques, 0 doublon**, toutes les cibles correspondent à des pages statiques générées, libellés « NN Titre » descriptifs, `aria-labelledby` correct. Aucun autre lien de chapitre n'existait sur ces pages (grep de `chapterPath` : seuls cartographie/sitemap/prev-next) — donc aucun doublon introduit.

### `app/ccp-enonces-corriges/page.tsx`
JSON-LD `ItemList` parsé sur le build : **54 éléments, positions 1–54 séquentielles, toutes les URLs en `.pdf` absolues** (externes chez les auteurs pour 2000–2024 ; hébergées MP Library pour 2025–2026). Aucun item ne se prétend officiel ou vérifié : les noms sont neutres (« CCP MP <année> — Mathématiques <n> : corrigé ») et, **après correction de revue §6-C1**, chaque item porte une `description` conforme aux badges visibles (50× « secondaire non officiel — PDF direct chez <source> », 2025 M1 « brouillon non vérifié », 2025 M2 « non vérifié », 2026 ×2 « non officiel »). Le schéma `ItemList`+`LearningResource` est approprié ; limite assumée : il ne distingue pas visuellement les statuts dans le nom — la description par item y répond désormais.

### `public/llms.txt` *(nouveau)*
Inventaire parsé et comparé au `sitemap.xml` **généré par le build** : **ensembles strictement égaux (52 URLs, 0 doublon, 0 écart)**, hôte canonique partout. Descriptions = instantané des meta-descriptions de production du 2026-12-12 (contrôles par recoupement sur 3 pages : débuts de meta présents) ; statuts de provenance exacts (secondaires non officiels, brouillons 2025 « explicitement non vérifiés », aucun hébergement tiers). Limite (Low) : instantané figé — à régénérer si les métas changent ; le test verrouille l'ensemble d'URLs et les mentions de statut, pas les descriptions. **Aucune garantie d'indexation ou de citation IA n'est revendiquée**, ici ni dans le fichier.

### `tests/seo-visibility.test.ts` *(nouveau)*
5 tests cohérents avec le style du dépôt (données + sources). Limite (Medium, non bloquante) : les assertions JSON-LD sont sur le **code source**, pas sur la sortie parsée (l'alias `@/` empêche l'import de pages en test Node) — la validation parsée a été faite dans cette revue sur les artefacts du build ; un futur test d'artefacts serait préférable si l'outillage le permet.

## 4. Résultats des tests (après corrections de revue)

- `npm test` : **497/497 passent**, 0 échec, 0 ignoré (492 antérieurs + 5 nouveaux).
- `npm run lint` : exit 0, aucune sortie.
- `npm run build` : **exit 0**, 65/65 pages générées, aucun échec. (Une ligne `NativeCommandError` cosmétique de PowerShell apparaît dans le log redirigé ; le code de sortie du build est 0 — artefact d'outillage local, pas du build.)
- **Non validé (assumé)** : mobile 390/768/1440 (aucune émulation fidèle disponible), Core Web Vitals lab (non mesurés), indexation/impressions/clics/classements/citations IA (aucun accès Search Console/Bing dans cette session).

## 5. Constats classés

- **Critical : aucun. High : aucun.**
- **Medium**
  - M1 — *(corrigé §6-C1)* Les items JSON-LD CCP ne portaient pas le statut visible (secondaire/brouillon/officiel-attrs). Corrigé et revalidé.
  - M2 — Tests JSON-LD sur sources plutôt que sur sortie parsée. Mitigé par la validation d'artefacts de cette revue ; amélioration future possible, non bloquante.
- **Low**
  - L1 — `headline` duplique `name` dans `ChapterJsonLd` (propriété CreativeWork inoffensive).
  - L2 — `catalogueNeighbours` recalcule des recherches à chaque rendu (pages statiques : coût négligeable) ; `relatedIds ?? []` défensif.
  - L3 — Descriptions `llms.txt` = instantané du 2026-12-12 ; dérive possible si les métas changent (URLs, elles, sont verrouillées par test).
  - L4 — `Allow: /` redondant dans les deux groupes robots (valide, explicite) ; ChatGPT-User peut ignorer robots.txt côté opérateur.
  - L5 — `LearningResource` sans `dateModified`/`author` : minimal mais honnête (aucune donnée vérifiée inventée).

## 6. Corrections appliquées pendant cette revue (locales, sûres, revalidées)

- **C1 — `app/ccp-enonces-corriges/page.tsx`** : ajout d'une `description` par item de l'`ItemList`, dérivée des badges/statuts réels de la page (source tierce nommée pour 2000–2024 ; suffixe de badge pour les originaux 2025–2026). Avant : 54 items uniformes sans statut. Après (build re-parsé) : 50 « secondaire non officiel — PDF direct chez <source> », 1 « brouillon non vérifié », 1 « non vérifié », 2 « non officiel ». Tests : 497/497 avant et après.
- **C2 — `app/chapitres/[slug]/page.tsx`** : branche « bloc de numérotation » réservée aux mathématiques (`subject !== "maths"` → aucun voisin, texte générique sans mention de bloc). Avant/après : rendu des 45 pages **identique** (aucune page ne prenait cette branche à tort — vérifié exhaustivement sur les artefacts) ; tests 497/497, build exit 0 après correction.

Aucune autre correction requise avant déploiement.

## 7. Confirmations

- **Aucun commit, aucun push, aucun déploiement** pendant cette revue : HEAD distant = HEAD local = `d8338d5…`, index Git vide, production inchangée.
- Aucun accès à HABITUS/AI DEV BRIDGE/duplicate Vercel/DNS ; aucune dépendance installée ; aucun service payant ; P2 (robots d'entraînement) **non modifié**.

## 8. Décisions restantes du propriétaire (inchangées)

- **P1 (seule condition du GO)** : approuver le commit + push + déploiement des fichiers revus : `app/robots.ts`, `app/chapitres/[slug]/page.tsx`, `app/ccp-enonces-corriges/page.tsx`, `components/SubjectPage.tsx`, `components/ChapterJsonLd.tsx`, `public/llms.txt`, `tests/seo-visibility.test.ts` (+ les deux rapports Phase 2.58 si vous souhaitez les versionner). Récupération si besoin : revert du commit puis redéploiement.
- **P2** : politique des robots d'entraînement (statu quo autorisé implicitement, ou `Disallow` dédié — recommandation précédente : disallow) — commit séparé si décidé, indépendant de P1.
- **P3** : actions consoles (indexation GSC ciblée, Bing Webmaster/IndexNow) — par vous seul, aucun identifiant dans un rapport.
- **P4** : `lastmod` sitemap — recommandation : rester absent tant qu'aucune date réelle par page n'est maintenue.
