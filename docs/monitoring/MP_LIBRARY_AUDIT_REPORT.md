# MP Library — Audit de monitoring & rapport quotidien

**Date de l'audit :** 18 novembre 2026, ~12:15–12:35 UTC (13:15–13:35, Africa/Casablanca)
**Auditeur :** agent DevSecOps (session OpenCode)
**Périmètre :** GitHub, Vercel, Neon PostgreSQL, UptimeRobot, Gmail, site de production et API
**Mode :** **lecture seule** — aucune modification, aucun déploiement, aucun email envoyé

> ✅ **Statut global : plateforme saine, monitoring partiel.**
> Le site est disponible, le déploiement de production est `Ready`, Bot Protection est active.
> ⚠️ **Depuis le 19/11/2026, Bot Protection challenge les requêtes automatisées** : les sondes HTTP directes du runner reçoivent `429` et sont classées `BLOCKED` (voir §3.6 et §8.7).
> 🟠 **Le monitoring est fusionné sur `main` (PR #2, merge `754fd2a`) mais n'est PAS encore opérationnel.** Au 21/11/2026, l'API GitHub indique 0 secret et 0 variable, le rôle Neon n'est pas vérifié, le récepteur Apps Script et son déclencheur ne sont pas vérifiés, et aucune réception d'email réel ni run planifié ne sont confirmés. Le cron est actif, mais échoue faute de configuration (voir §0, §8.6 et §8.7).

---

## 0. Mise à jour post-fusion (21/11/2026)

Le tableau du §1 reste l'instantané de l'audit initial du 18/11/2026. Cette section décrit l'état après la fusion de la PR #2.

| Domaine | État vérifié | Niveau |
|---|---|---|
| Code monitoring | Fusionné sur `main` dans `754fd2ae668f1e7cd7c065551693a8211efb8ff8` (PR #2) | 🟢 Livré |
| CI du merge | PR `44756267802` et push `main` `44756500929` : succès | 🟢 Vert |
| Déploiement Vercel | Statut de commit pour `754fd2a` : `success` | 🟢 Déployé |
| Workflow quotidien | Actif sur `main`, cron `0 6,7 * * *` | 🟠 Actif mais non configuré |
| Secrets / variables GitHub | **0 secret / 0 variable** (API GitHub, noms uniquement) | 🔴 Bloqué |
| Rôle Neon lecture seule | Non vérifié dans ce cycle | ⛔ Bloqué |
| Récepteur Apps Script | Déploiement, propriété HMAC et déclencheur non vérifiés | ⛔ Bloqué |
| Email réel | Aucune réception confirmée | ⛔ Bloqué |
| Run planifié | Aucun premier rapport planifié confirmé | ⛔ Bloqué |
| Endpoint `/api/health` | Code fusionné ; comportement non vérifié (`429` Bot Protection) | ⚪ Inconnu |
| Tests locaux | 356 tests au dernier run connu (à reconfirmer dans ce cycle) | 🟢 Vert |

**Conséquence :** la publication du code est faite, mais l'activation opérationnelle ne l'est pas. Le workflow actif ne peut pas envoyer de rapport tant que les secrets et le récepteur ne sont pas configurés.

---

## 1. Synthèse

> **Lecture :** le tableau ci-dessous est l'état initial du 18/11/2026, conservé comme historique. Voir §0 pour l'état après fusion.

| Domaine | État | Niveau |
|---|---|---|
| Site de production | 200 sur toutes les pages testées, TTFB 72–267 ms | 🟢 Bon |
| API `/api/feedback` | `405` sur GET (attendu), `204` sur OPTIONS, pas de challenge | 🟢 Bon |
| Vercel — déploiement | Production `Ready`, `main` @ `610b50a` | 🟢 Bon |
| Vercel — Firewall | Actif, **Bot Protection : Challenge**, 0 règle custom | 🟢 Bon |
| Vercel — secrets | 18 variables, **Production uniquement** | 🟠 À nettoyer |
| GitHub — dépôt | Accessible en **git** (branche `main` = `610b50a`) | 🟢 Bon |
| GitHub — API / sécurité | **Inaccessible** (aucune session, aucun token) | 🔴 Bloqué |
| Absence de CI | Aucun workflow GitHub Actions, aucune protection de branche vérifiable | 🟠 Moyen |
| Neon — base | Store `neon-byzantine-globe` `Available`, écriture prouvée aujourd'hui | 🟢 Bon |
| Neon — requête SQL | **Bloquée** (mur de connexion Neon + vérification TOTP Vercel) | 🔴 Bloqué |
| UptimeRobot | **Inaccessible** (session expirée) | 🔴 Bloqué |
| Gmail | **Aucun accès API** ; envoi via Apps Script non vérifié | 🔴 Bloqué |
| Rapport quotidien | Code, tests et workflows écrits ; **activation et email réel en attente** | 🟠 Implémenté, non activé |
| Endpoint `/api/health` | Code et tests prêts ; **non déployé** (approbation requise) | ⚪ Prêt |

---

## 2. Résultats des tests d'intégration

| # | Test | Attendu | Résultat réel | Verdict | Preuve / raison |
|---|---|---|---|---|---|
| G1 | `git ls-remote --heads origin` | Liste des branches distantes | `dependabot/npm_and_yarn/multi-f0fdbaf0b1`, `feat/exercices`, `main` (`610b50a`) | ✅ **Pass** | Identifiants Git présents dans le Windows Credential Manager |
| G2 | Ouvrir `github.com/RIAD08/mp-library` dans le navigateur | Dépôt visible si authentifié | **404 « Page not found »**, menu « Sign in » | ❌ **Fail** | Dépôt privé + **aucune session GitHub** dans le navigateur |
| G3 | API GitHub (`api.github.com`) | `200` + métadonnées | `404 Not Found` | ❌ **Fail** | Aucun token ; l'API anonyme ne voit pas un dépôt privé |
| G4 | Alerts Dependabot | Liste d'alertes | Non consultable | ⛔ **Blocked** | Nécessite `security_events` (token) ou une session GitHub |
| G5 | Actions / workflows | Statut des runs | Aucun workflow n'a jamais existé | ⚠️ **N/A** | `git log --diff-filter=A` : aucun fichier `.github/` dans les 21 commits |
| G6 | Protection de branche | Règles sur `main` | Non consultable | ⛔ **Blocked** | API/admin GitHub requis |
| G7 | Issues / PR ouvertes | Compteurs | Non consultable | ⛔ **Blocked** | API GitHub requise. Indice : une branche Dependabot existe → au moins 1 PR probable |
| V1 | Session Vercel | Accès au dashboard | ✅ Connectée (`riad08`) | ✅ **Pass** | `mp-library – Overview` chargé |
| V2 | Projet de production | `mp-library` | `mp-library`, ID `prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs` | ✅ **Pass** | Breadcrumb + Project ID (lu en session précédente sur ce même projet) |
| V3 | Dernier déploiement | `Ready`, branche `main` | `Ready`, `610b50a`, ~11 h, source `main` | ✅ **Pass** | Carte « Production Deployment » |
| V4 | Domaines | Domaines valides | `mp-library-riad08.vercel.app`, `mp-library-omega.vercel.app` | ✅ **Pass** | `Settings → Domains` |
| V5 | Firewall | Actif | Actif, mitigations système actives, 0 règle custom | ✅ **Pass** | `Firewall → Overview` |
| V6 | Bot Protection | `Challenge` | **`Challenge`** | ✅ **Pass** | Relu sur `Firewall → Rules` après publication du 18/11 |
| V7 | Variables d'environnement | Noms + environnements | 18 noms, **toutes Production**, 0 Preview, 0 Development | ✅ **Pass** | `Settings → Environment Variables` (valeurs jamais lues) |
| V8 | Runtime Logs | Erreurs récentes | Page vide (SPA non rendue) | ⛔ **Blocked** | `/logs` n'affiche que la barre latérale |
| V9 | Liste des déploiements | Historique | Liste vide (SPA non rendue) | ⛔ **Blocked** | `/deployments` ne rend pas |
| N1 | Store Neon connecté | `Available` | `neon-byzantine-globe`, plan Free, `Available` | ✅ **Pass** | `Storage` du projet (lecture antérieure) |
| N2 | `SELECT 1` (SQL) | `1` | Non exécuté | ⛔ **Blocked** | (a) `console.neon.tech` → mur de connexion ; (b) navigateur de données Vercel → **vérification TOTP 6 chiffres** |
| N3 | Écriture réelle en production | Ligne insérée | `feedback_attempt` id 15 à `2026-11-18 08:50:18Z` | ✅ **Pass** (indirect) | Preuve d'un aller-retour DB complet (DELETE + 2 SELECT + INSERT) |
| N4 | PITR / sauvegardes | Fenêtre de restauration | 6 h (plan Free) | ✅ **Pass** (documenté) | Plan Neon Free ; aucun dump exporté |
| U1 | Dashboard UptimeRobot | 3 monitors `Up` | Redirigé vers `/login` | ⛔ **Blocked** | Session UptimeRobot expirée |
| U2 | État des monitors | 3 `Up` | Non relu aujourd'hui | ⛔ **Blocked** | Dernière lecture connue : 3 Up / 0 Down / 5 min (mission précédente) |
| W1 | `GET /` | `200` | `200`, 267 ms, 51 401 o, `HIT` | ✅ **Pass** | — |
| W2 | `GET /exercices` | `200` | `200`, 78 ms, 177 541 o, `HIT` | ✅ **Pass** | — |
| W3 | `GET /maths` | `200` | `200`, 74 ms, 74 154 o, `HIT` | ✅ **Pass** | — |
| W4 | `GET /sitemap.xml` | `200` | `200`, 72 ms, 379 o | ✅ **Pass** | — |
| W5 | `GET /api/feedback` | `405` | `405`, ~1 003 ms (cold start `iad1`), 0 o | ✅ **Pass** | En-têtes : aucun `Access-Control-Allow-Origin` (bon signe) |
| W6 | `OPTIONS /api/feedback` | `204` | `204`, 200 ms | ✅ **Pass** | Preflight sans ACAO → POST cross-origin bloqué par le navigateur |
| W7 | `POST /api/feedback` | Non testé (écriture) | **Non exécuté** | ⏭️ **Non testé** | Interdit : écrirait une ligne réelle |
| W8 | `/feedback` (page du formulaire) | `200` | `200`, 235 ms, 39 951 o | ✅ **Pass** | — |
| W9 | Page inexistante | `404` | `404`, 341 ms, 29 267 o | ✅ **Pass** | 404 personnalisée |
| W10 | En-têtes de sécurité | HSTS + CSP + nosniff | Tous présents (`max-age=63072000; includeSubDomains; preload`) | ✅ **Pass** | Relevé HTTP du 18/11 |
| M1 | Accès Gmail (API/OAuth) | Envoi depuis un compte | Aucun accès | ⛔ **Blocked** | Aucun token OAuth, aucune App Password, aucune intégration |
| M2 | Livraison d'email du feedback | `email_status = 'sent'` | Non vérifiable (DB bloquée) | ⛔ **Blocked** | Voir N2 |
| M3 | Réception du « Test Notification » UptimeRobot | Email reçu | Non confirmée par l'utilisateur | ⛔ **Blocked** | Boîte `hourmatriad07@gmail.com` non inspectable |

---

## 3. Détail par service

### 3.1 GitHub

| Élément | Valeur vérifiée |
|---|---|
| Dépôt | `RIAD08/mp-library` (privé — 404 en anonyme) |
| Branche par défaut | `main` |
| HEAD `main` | `610b50a` — `feat(exercises): integrate catalogue and publish verified PDFs` (18/11/2026) |
| Branches distantes | `main`, `feat/exercices`, **`dependabot/npm_and_yarn/multi-f0fdbaf0b1`** |
| Branches locales | `main`, `feat/exercices`, `feat/analyse-courses` |
| Commits | 21 |
| Tag | aucun |
| État local | propre sauf `?? error'` (fichier non suivi préexistant, **préservé**) |
| Workflows Actions | **aucun, jamais** (0 fichier `.github/` dans tout l'historique) |
| Dependabot | **activé** — branche générée par Dependabot, preview Vercel associée (`6/7`) |
| Alertes Dependabot | ⛔ non consultables (pas de token) |
| Secret scanning / push protection | ⛔ non vérifiable ; **payant sur dépôt privé** |
| `.gitignore` | `.env*`, `.vercel`, `*.pem`, `*.tsbuildinfo` ✅ |
| Secrets dans l'historique | **aucun** (vérifié sur tous les commits/branches) ✅ |

**Dépendances (`npm audit`, 18/11) :**

| Portée | Vulnérabilités |
|---|---|
| **Production** | **0** ✅ |
| Développement | **15** (9 high, 6 moderate) — `picomatch`, `micromatch`, `tinyglobby`, `fdir`, `minimatch`, `@typescript-eslint/*`, `eslint-config-next` |
| Nature | ReDoS / DoS dans la chaîne **lint/build** uniquement — non embarquée dans le bundle déployé |
| Correctif npm proposé | ⚠️ **faux correctif** : rétrograder `eslint-config-next` 16.4.5 → 14.2.35. **Ne pas l'appliquer.** |

**Aucun accès API GitHub** : ni CLI `gh`, ni token, ni session navigateur. C'est la principale lacune de cet audit.

### 3.2 Vercel

| Élément | Valeur |
|---|---|
| Projet | `mp-library` — ID `prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs` |
| Équipe / plan | `riad08` / **Hobby** |
| Production | `Ready`, commit `610b50a`, URL `mp-library-18tf5w0wp-riad08.vercel.app` |
| Domaines | `mp-library-riad08.vercel.app` (+ `mp-library-omega.vercel.app`) |
| Firewall | **Actif**, mitigations système actives |
| **Bot Protection** | **Challenge** (activée le 18/11) |
| AI Bots | AI Crawlers : `Log` · AI Assistants : `Log` (inchangés) |
| Custom Rules / IP Blocking / Bypass | **0 / 0 / 0** |
| Alertes Firewall | aucune |
| Variables | **18**, toutes en **Production** ; Preview 0, Development 0 |
| Runtime Logs | ⛔ page non rendue |
| `mp-library-b1hq` | **non inspecté, non modifié** ✅ |

**Variables (noms seulement) :** `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `FEEDBACK_WEBHOOK_SECRET`, `FEEDBACK_WEBHOOK_URL`, `POSTGRES_USER`, `POSTGRES_DATABASE`, `POSTGRES_PASSWORD`, `DATABASE_URL_UNPOOLED`, `NEON_PROJECT_ID`, `PGHOST_UNPOOLED`, `DATABASE_URL`, `POSTGRES_URL_NO_SSL`, `POSTGRES_PRISMA_URL`, `PGUSER`, `VITE_NEON_AUTH_URL`, `POSTGRES_HOST`, `PGPASSWORD`, `POSTGRES_URL`, `PGHOST`.

> 13 de ces variables ne sont **jamais lues** par le code (injectées par l'intégration Neon). Seules `DATABASE_URL`, `FEEDBACK_WEBHOOK_*` et `NEXT_PUBLIC_GA_MEASUREMENT_ID` sont utilisées.

### 3.3 Neon PostgreSQL

| Élément | Valeur |
|---|---|
| Store | `neon-byzantine-globe` (Neon, **Free**), `store_OdqfC51GwUkTkR4t` |
| Projet connecté | `mp-library`, environnement Production (seul store du projet) |
| Statut | `Available` |
| Tables | `public.feedback`, `public.feedback_attempt` |
| Accès SQL direct | ⛔ **bloqué** — console Neon derrière un mur de connexion **et** navigateur de données Vercel protégé par **TOTP** |
| Dernière preuve de vie | écriture du **2026-11-18 08:50:18Z** (id 15) |
| PITR | 6 h (plan Free) |
| 2FA Vercel | **activée** (la vérification TOTP l'a révélé) ✅ |

**Conclusion :** la base est joignable depuis la production (écriture prouvée), mais **aucune vérification SQL indépendante n'a pu être exécutée**. Aucune requête d'écriture n'a été tentée.

### 3.4 UptimeRobot

| Élément | Valeur |
|---|---|
| Session | ⛔ **expirée** (`/login?rt=false`) |
| Dernier état connu | `MP Library - Exercices` (804716253), `MP Library - Maths` (804716257), `mp-library-riad08.vercel.app` (804716114) — **3 Up / 0 Down**, 5 min, alertes email Up+Down |
| API | non testée (aucune clé) |

**Lacunes de monitoring identifiées :**

1. Les 3 monitors testent des **pages statiques** → une panne Neon ou de `/api/feedback` **ne serait pas détectée**.
2. Une seule région par monitor (North America constatée).
3. Intervalle minimal 5 min (plan gratuit).
4. **Aucun monitor sur l'API** ni sur un endpoint de santé applicatif.
5. Depuis l'activation de Bot Protection (18/11), le statut des monitors **n'a pas été revérifié** (session inaccessible).

### 3.5 Gmail

| Élément | État |
|---|---|
| OAuth / App Password / SMTP | **aucun** |
| Intégration existante | indirecte : une **Google Apps Script Web App** (`docs/feedback-email/Code.gs`) envoie les feedbacks par `MailApp` depuis `hourmatriad07@gmail.com` |
| Vérification de livraison | ⛔ impossible (boîte non inspectable, DB non interrogeable) |
| Documentation | `docs/feedback-email/README.md` **partiellement obsolète** : il affirme qu'aucune variable Vercel n'a été ajoutée, alors que `FEEDBACK_WEBHOOK_URL` et `FEEDBACK_WEBHOOK_SECRET` **existent** en Production |

> ⚠️ **Ne pas confondre** « même adresse Gmail » et « accès accordé ». Aucun service n'a d'accès Gmail délégué à OpenCode.

### 3.6 Site et API (mesures du 18/11, 12:20–12:30 UTC)

| Route | Statut | Temps | Taille | Cache |
|---|---|---|---|---|
| `/` | 200 | 267 ms | 51 401 o | HIT |
| `/exercices` | 200 | 78 ms | 177 541 o | HIT |
| `/maths` | 200 | 74 ms | 74 154 o | HIT |
| `/feedback` | 200 | 235 ms | 39 951 o | HIT |
| `/sitemap.xml` | 200 | 72 ms | 379 o | HIT |
| `/api/feedback` (GET) | 405 | 1 003 ms | 0 o | MISS |
| `/api/feedback` (OPTIONS) | 204 | 200 ms | 0 o | MISS |
| `/page-inexistante-test` | 404 | 341 ms | 29 267 o | — |

**Observations :**

- Les pages statiques sortent du cache CDN (`cdg1`) en **< 100 ms** : excellent.
- `/api/feedback` en GET coûte **~1 s** : démarrage à froid de la fonction (`iad1`, US-East) — non représentatif d'un POST déjà chaud.
- Aucune erreur 5xx observée sur l'ensemble des tests.
- Aucun POST n'a été envoyé : **aucune donnée utilisateur créée**.

> 🔄 **Mesures du 19/11/2026 (nouvelle réalité)** — Bot Protection étant passée en mode *Challenge*, toutes les requêtes du runner (pages, PDF, `/api/feedback`, `/sitemap.xml`, `/robots.txt`) reçoivent désormais `HTTP 429` avec `x-vercel-mitigated: challenge`, y compris avec un User-Agent Chrome. Les sondes directes sont donc classées **`BLOCKED`** et non `CRITICAL` : l'indisponibilité n'est pas prouvée. La disponibilité externe doit être confirmée par UptimeRobot (dont le statut reste à ré-établir, §3.4). Une règle Firewall dédiée ou un bypass de supervision devra être décidé ; désactiver Bot Protection n'est pas recommandé.

---

## 4. Incidents et sévérité

| Sévérité | Incident | Détail |
|---|---|---|
| 🔴 **Critique** | Aucun | — |
| 🟠 **Élevé** | Aucun incident de production | — |
| 🟡 **Moyen** | **Aucun accès GitHub API** | Impossible de lire les alertes Dependabot, les PR, la protection de branche. La sécurité des dépendances repose sur une vérification manuelle |
| 🟡 **Moyen** | **Aucune CI** | 0 workflow : ni tests, ni `npm audit`, ni lint automatique sur les 21 commits |
| 🟡 **Moyen** | **Aucune surveillance de la base ni de l'API** | UptimeRobot ne couvre que des pages statiques |
| 🟡 **Moyen** | **PITR 6 h + aucun dump** | Perte de données au-delà de 6 h irrécupérable |
| 🟡 **Moyen** | **Livraison email non vérifiée** | Ni le feedback ni les alertes UptimeRobot n'ont été confirmés reçus |
| 🟢 **Faible** | 15 vulnérabilités dev | Chaîne lint/build, 0 en production, faux correctif npm |
| 🟢 **Faible** | 13 variables inutiles | Surface d'exposition élargie |
| 🟢 **Faible** | Documentation obsolète | `docs/feedback-email/README.md` |
| 🟢 **Faible** | Challenge sur `/api/feedback` | Un navigateur jugé « bot » recevrait une page de challenge au lieu d'un JSON |

---

## 5. Faits vérifiés vs informations indisponibles

**Vérifiés directement (preuve à l'appui) :** projet Vercel et son ID, déploiement `Ready` sur `610b50a`, domaines, Firewall actif, Bot Protection `Challenge`, 0 règle custom, 18 variables Production, statuts HTTP et temps de réponse du site, en-têtes de sécurité, `npm audit` local, historique Git complet, absence de secrets dans Git, présence d'une branche Dependabot, statut `Available` du store Neon, écriture DB du 18/11 08:50, page 404, `/feedback` 200.

**Indisponibles (non vérifiés, ne pas considérer comme validés) :** alertes Dependabot, PR et issues, protection de branche, secret scanning, logs runtime Vercel, historique des déploiements, statut temps réel des 3 monitors UptimeRobot, `SELECT 1` sur Neon, contenu exact de `feedback`/`feedback_attempt` (volontairement non affiché), livraison réelle des emails, réception du test UptimeRobot.

---

## 6. Actions requises (avant toute automatisation)

| # | Action | Qui | Bloque quoi |
|---|---|---|---|
| A1 | Se connecter à **GitHub** dans le navigateur (ou fournir un token fine-grained **lecture seule**) | utilisateur | Audit sécurité GitHub, alertes Dependabot, PR |
| A2 | Se connecter à **UptimeRobot** (ou créer une clé API **read-only**) | utilisateur | État des monitors, temps de réponse, incidents |
| A3 | Choisir la voie d'accès **Neon** : API key lecture seule, ou fournir le code TOTP au moment du test | utilisateur | `SELECT 1`, volumétrie, PITR |
| A4 | Confirmer la réception d'un email de test (UptimeRobot ou Apps Script) | utilisateur | Validation du canal email |
| A5 | Décider du canal d'envoi du rapport quotidien (§8) | utilisateur | Toute l'automatisation |
| A6 | Nettoyer les 13 variables Vercel inutiles (optionnel) | après accord | Réduction de surface |

---

## 7. Trois priorités

1. **Ouvrir un accès lecture seule à GitHub** (session ou token) — sans cela, aucun rapport quotidien ne peut inclure l'état de sécurité des dépendances, qui est le principal angle mort.
2. **Créer un vrai endpoint de santé** (`/api/health` : `SELECT 1`) et le brancher sur UptimeRobot — aujourd'hui, une panne de la base est invisible.
3. **Valider le canal email de bout en bout** avant de construire le rapport : sans preuve de réception, l'automatisation serait une fausse sécurité.

---

## 8. Automatisation du rapport quotidien — IMPLÉMENTÉE, ACTIVATION EN ATTENTE

> ✅ Le code, les tests et les workflows sont fusionnés sur `main` (voir §0 et §8.7).
> ⚠️ **Au 21/11/2026 : 0 secret et 0 variable GitHub, récepteur Apps Script et déclencheur non vérifiés, cron actif mais non configuré, aucun email réel reçu.**
> Le système reste **non opérationnel** jusqu'à la validation des critères du §8.6.

### 8.1 Architecture recommandée — « GitHub Actions + Apps Script »

```
GitHub Actions (cron 07:00 Africa/Casablanca)
  ├─ script Node ESM (aucune dépendance externe, fetch natif)
  ├─ lecture seule : GitHub API · Vercel API · UptimeRobot API · Neon API
  ├─ génération du rapport Markdown + HTML
  ├─ POST signé HMAC vers une Google Apps Script Web App dédiée
  └─ Apps Script → MailApp.sendEmail() → hourmatriad07@gmail.com
```

**Pourquoi ce choix :**

- **Aucun mot de passe Gmail ni token OAuth** stocké : l'envoi se fait depuis Apps Script, avec l'autorisation Google déjà en place pour le notifier de feedback.
- Le workflow est **versionné** dans le dépôt → auditable et révisable par PR.
- Tous les jetons sont **lecture seule** et stockés dans *GitHub Actions secrets* (chiffrés).
- Coût **0 €** sur les free tiers actuels.

**Variante B (plus simple, moins auditable) :** un déclencheur horaire directement dans Apps Script (`ScriptApp.newTrigger`), sans GitHub Actions. Aucun secret GitHub, mais code hors dépôt et pas de revue de code.
**Variante C (déconseillée) :** Vercel Cron + route API — impose un déploiement, élargit la surface d'attaque (endpoint à protéger) et les crons Hobby sont limités à des fréquences quotidiennes.

### 8.2 Identifiants et permissions requis

| Secret | Type | Portée minimale | Où |
|---|---|---|---|
| `GH_REPORT_TOKEN` / `GITHUB_TOKEN` | PAT *fine-grained* ou jeton de workflow | `Actions: read`, `Contents: read`, `Issues: read`, `Pull requests: read`, `Dependabot alerts: read`, `Security events: read`, `Metadata: read` — **1 dépôt** | GitHub Actions secrets (ou jeton fourni) |
| `REPORT_ADMIN_TOKEN` | PAT *fine-grained* | `Administration: read` — **1 dépôt** ; uniquement protection de branche/rulesets | GitHub Actions secrets (**facultatif**) |
| `VERCEL_TOKEN` | Token de compte | rôle **Viewer** sur l'équipe `riad08` | GitHub Actions secrets |
| `UPTIMEROBOT_API_KEY` | Clé API | **read-only** | GitHub Actions secrets |
| `NEON_READONLY_DATABASE_URL` | Chaîne PostgreSQL | rôle dédié `SELECT` uniquement | GitHub Actions secrets |
| `NEON_API_KEY` | Clé API | lecture seule, projet unique | GitHub Actions secrets |
| `REPORT_WEBHOOK_URL` | URL | Web App Apps Script `/exec` | GitHub Actions secrets |
| `REPORT_HMAC_SECRET` | 32 octets hex | partagé Apps Script ↔ workflow | GH secret + Script Properties |

> `administration` n'est **pas** une clé `permissions:` valide pour `GITHUB_TOKEN` ; l'ajouter rendrait le workflow invalide. Sans `REPORT_ADMIN_TOKEN`, la protection de branche et les rulesets sont `UNKNOWN`/`BLOCKED`, jamais déclarés absents.

Aucun de ces secrets ne doit apparaître dans le dépôt, dans les logs ou dans le rapport.

### 8.3 Coûts et limites des offres gratuites

| Service | Limite | Impact |
|---|---|---|
| GitHub Actions (dépôt privé) | 2 000 min/mois | ~1–2 min/jour ⇒ **< 5 %** du quota |
| GitHub Actions (cron) | peut être retardé de quelques minutes ; **désactivé après 60 j sans activité du dépôt** | prévoir un commit de maintenance ou une alerte |
| Apps Script | 6 min/execution, ~90 min/jour, 20 000 `UrlFetch`/jour | largement suffisant |
| Gmail (`MailApp`) | ~100 destinataires/jour | 1 email/jour ⇒ aucun risque |
| APIs Vercel / UptimeRobot / Neon | quotas lecture très élevés | aucun risque |
| Coût total | **0 €** | aucun abonnement |

### 8.4 Risques de sécurité et parades

| Risque | Parade |
|---|---|
| Fuite d'un token via les logs | ne jamais `console.log` d'en-tête d'autorisation ; masquage systématique |
| Token trop permissif | PAT fine-grained sur 1 dépôt ; Vercel Viewer ; UptimeRobot read-only |
| Injection via contenu externe (messages de commit, noms de monitors) | échappement HTML + troncature avant rendu dans l'email |
| Faux rapport (endpoint détourné) | HMAC-SHA256 + fenêtre temporelle, comme le notifier existant |
| Secret dans Git | `.gitignore` déjà correct ; `gitleaks` recommandé en pre-commit |
| Échec silencieux du cron | le workflow doit échouer bruyamment (exit code ≠ 0) + alerte email en cas d'erreur |
| Rotation | documenter une rotation trimestrielle des 4 jetons |

### 8.5 Fichiers et services qui seraient modifiés

| Élément | Nature |
|---|---|
| `.github/workflows/daily-report.yml` | **nouveau** |
| `scripts/report/collect.mjs`, `render.mjs`, `send.mjs` | **nouveaux** |
| `.github/dependabot.yml` | **nouveau** (recommandé, indépendant) |
| `docs/monitoring/README.md` | **nouveau** (mode d'emploi) |
| Apps Script | **nouveau projet** dédié (ou branche `action: "daily_report"` ajoutée au script existant) |
| `package.json` | **aucune** dépendance ajoutée (fetch natif Node 20+) |
| Code applicatif Next.js | **aucune modification** |
| Vercel (variables, domaines, plan) | **aucune modification** |
| Neon (schéma, données) | **aucune modification** |
| Déploiement | **aucun** |

### 8.6 Critères de réussite (avant de déclarer le système opérationnel)

1. Un run manuel du workflow produit un rapport complet **sans secret dans les logs**.
2. L'email arrive réellement dans `hourmatriad07@gmail.com` (capture d'écran / accusé).
3. Le run planifié du lendemain s'exécute et le rapport contient des chiffres cohérents.
4. Un échec volontaire (token invalide) déclenche bien une alerte et **pas** un rapport vide présenté comme « tout va bien ».

Tant que 1–4 ne sont pas validés, **le système de rapport quotidien doit être considéré comme inexistant**.

### 8.7 État d'implémentation au 21/11/2026

**Fichiers livrés sur `main` (PR #2, merge `754fd2a`) :**

| Fichier | Rôle |
|---|---|
| `.github/workflows/daily-report.yml` | Cron `0 6,7 * * *`, garde horaire locale, concurrence, timeout 15 min, permissions lecture seule (`actions`, `contents`, `issues`, `pull-requests`, `security-events`), secrets limités aux étapes concernées, artefact `.report/`, alerte en cas d'échec |
| `.github/workflows/ci.yml` | `lint`, `tsc --noEmit`, `npm test`, `npm run build` sur `main` et les PR |
| `.github/dependabot.yml` | PR hebdomadaires groupées, **aucun auto-merge**, pas de montée majeure de Next/React imposée |
| `scripts/report/index.ts` | Orchestrateur : collecte, assemblage, rendu, signature HMAC, envoi, artefacts, codes de sortie |
| `scripts/report/alert.ts` | Email d'alerte signé, clé d'idempotence distincte, jamais bloquant pour le job |
| `scripts/report/collectors/*.ts` | Site/PDF/perf (TLS expiré = CRITICAL, UA transparent), GitHub (CI liée à `ci.yml`, verdicts stricts), Vercel, UptimeRobot, Neon (rôle vérifié), Feedback |
| `scripts/report/{status,render,assemble,sign,send,http,time,config,log,async,types}.ts` | Agrégation, rendu français HTML+Markdown, signature, livraison, timeouts/retries, lecture HTTP bornée, garde horaire, rédaction des logs |
| `docs/monitoring/apps-script/Code.gs` | Récepteur Apps Script : HMAC, fenêtre ±5 min, anti-rejeu, clés `daily:`/`test:` validées, anti-doublon, dead-man `checkDailyReport`, rate-limit, `MailApp` |
| `app/api/health/route.ts` + `lib/health.ts` | `SELECT 1` en lecture seule, 200/503, `Cache-Control: no-store`, rendu dynamique via `connection()` — **comportement non vérifié** (`429` Bot Protection) |
| `tests/monitoring/*.test.ts` | **356 tests** au dernier run local connu, dont les tests dédiés à la surveillance (signature, rejeu, doublon, dead-man, verdicts CI, permissions, isolement des secrets, lecture bornée, TLS expiré, rôle Neon, rédaction, Bot Protection, SQL en lecture seule, échappement) |
| `docs/monitoring/{README.md,SETUP_AND_RECOVERY.md,DAILY_REPORT_SAMPLE.md}` | Mode d'emploi, activation/rotation/reprise, exemple réel de rapport |

**Résultats de validation locale (20/11/2026) :**

- `npm test` : **356 tests, 356 succès, 0 échec**.
- `npm run lint` : succès, 0 avertissement.
- `tsc --noEmit` : succès.
- `npm run build` : succès ; `/api/health` est bien une route dynamique (`ƒ`), aucun accès base au build.
- `node scripts/report/index.ts --dry-run` : rapport complet produit, statut **`BLOCKED`** honnête (jetons absents + challenge Bot Protection), artefacts `.report/` générés et ignorés par Git.

**Résultats CI et déploiement (20/11/2026) :**

- PR #2, run `44756267802` sur `23a4759` : **succès**.
- `main`, run `44756500929` sur `754fd2a` : **succès**.
- Statut Vercel attaché à `754fd2a` : **`success`**.
- Les sondes HTTP directes du site restent `429` (Bot Protection) ; cela ne prouve pas une indisponibilité.

**Ce qui reste bloqué / non fait au 21/11/2026 :**

1. **Secrets et variables GitHub : 0 / 0** (vérifié par API, noms uniquement). Le workflow actif ne peut pas envoyer de rapport.
2. Création et vérification du rôle PostgreSQL **lecture seule** `mp_library_monitor` sur Neon (le rôle propriétaire n'est jamais utilisé).
3. Déploiement du récepteur Apps Script, report de son URL `/exec`, propriété `REPORT_HMAC_SECRET` identique à GitHub, puis création du déclencheur quotidien `checkDailyReport` en `Africa/Casablanca`.
4. Run manuel en mode `test` et **réception réelle** de l'email.
5. Premier **run planifié** confirmé, sans doublon.
6. Vérification du endpoint `/api/health` et décision sur une règle d'accès ou UptimeRobot, sans désactiver Bot Protection.

**Garde-fou de statut :** une source absente n'est jamais présentée comme saine. Les statuts `OK / WARNING / CRITICAL / UNKNOWN / BLOCKED` distinguent respectivement le vérifié, l'anomalie confirmée, l'incident, l'incertitude et l'impossibilité de vérifier. Le statut global suit `CRITICAL > WARNING > BLOCKED > UNKNOWN > OK`.

### 8.8 Corrections après revue indépendante (F1–F11)

| # | Correction | État |
|---|---|---|
| F1 | `actions: read` ajouté ; `administration: read` n'existe pas pour `GITHUB_TOKEN` → jeton optionnel `REPORT_ADMIN_TOKEN` ; 403/404+rulesets illisibles → `BLOCKED`/`UNKNOWN`, jamais « absence » ; garde-fous étendus | Corrigé |
| F2 | verdict CI strict : `startup_failure` → CRITICAL, `neutral`/`skipped` → WARNING, queued/in-progress/null/inconnu → UNKNOWN, jamais OK ; testé pour chaque état | Corrigé |
| F3 | la CI interrogée est le workflow `ci.yml` uniquement ; un succès d'un autre workflow ne peut pas masquer un échec | Corrigé |
| F4 | aucun secret dans l'`env` du job ; secrets limités aux étapes ; `npm ci` n'en voit aucun ; alerte = webhook + HMAC (+ URL de run via variables système) | Corrigé |
| F5 | lecture HTTP bornée par `Content-Length` et par octets réellement lus, flux annulé au-delà de la limite | Corrigé |
| F6 | certificat expiré (`CERT_HAS_EXPIRED`) → CRITICAL avec conseil de renouvellement ; vérification impossible → WARNING | Corrigé |
| F7 | clés `daily:<date>` / `test:<date>:<run>` ; une clé `daily:` périmée est refusée (`stale_dedupe_key`) ; les reprises légitimes restent idempotentes | Corrigé |
| F8 | rédaction `ghp_`/`gho_`/`ghu_`/`ghs_`/`ghr_`/`github_pat_`, `Bearer`, JWT, hex ; tests unitaires | Corrigé |
| F9 | UA transparent `mp-library-monitor/1.0` ; aucune usurpation navigateur ; aucun contournement ; challenges rapportés BLOCKED | Corrigé |
| F10 | requête d'identité avant tout SQL (superuser/propriétaire → BLOCKED, privilèges de création → WARNING, identité illisible → BLOCKED) sans `DATABASE_URL` ni écriture | Corrigé |
| F11 | déclencheur Apps Script `checkDailyReport` + marqueur `deadman:<date>` ; limites documentées (§7.5 de `SETUP_AND_RECOVERY.md`) | Corrigé (déclencheur à créer) |
| — | limites de charge alignées client/récepteur sur les mêmes comptes de caractères (280 000 HTML / 60 000 texte) | Corrigé |

> Les collecteurs authentifiés externes (GitHub, Vercel, UptimeRobot, Neon) ne sont **pas validés de bout en bout** : aucun secret réel n'a été créé et aucun appel authentifié n'a été exécuté. Seuls les chemins non authentifiés, les tests locaux et les dry-runs ont été vérifiés.

### 8.9 Corrections de la revue de monitoring (PR #2)

| # | Correction | État |
|---|---|---|
| F-N4 | Vérification du propriétaire et des privilèges `INSERT`/`UPDATE`/`DELETE` sur `public.feedback` **et** `public.feedback_attempt` ; échec fermé si une valeur est illisible ; libellé exact des deux tables | Corrigé, testé, fusionné |
| F-A13 | Alerte de configuration `MailApp` si `REPORT_HMAC_SECRET` est absent ou trop court ; clé `deadman:<date>` ; aucun marqueur `sent:daily:` ; réessai après échec d'envoi | Corrigé, testé, fusionné |
| F-G3 | Dependabot reste `BLOCKED` avec des faits `null` lorsque l'API est illisible ; jamais `0` ni `OK` ; limitation `GITHUB_TOKEN` documentée | Corrigé, testé, fusionné |

---

## 9. Ce qui a été fait / n'a pas été fait

**Fait :** lecture du dépôt local et de l'historique Git complet, `npm audit`, requêtes HTTP de lecture sur 8 routes, lecture du dashboard Vercel (projet, domaine, variables, firewall, bot protection), lecture du store Neon, tentative d'accès aux 3 autres consoles, rédaction de ce rapport.
**Fait le 19/11/2026 :** implémentation complète du monitoring et du rapport quotidien (workflows, collecteurs, rendu, signature/HMAC, récepteur Apps Script, endpoint `/api/health`), `lint`, `tsc`, `build` et dry-run réel validés. Aucun secret créé, aucun déploiement, aucun email envoyé.
**Fait le 20/11/2026 :** correction des constats F1–F11 et des constats de monitoring F-N4/F-A13/F-G3, **356 tests** au vert, `lint`, `tsc`, `build` et dry-run `BLOCKED` honnête. PR #2 fusionnée dans `754fd2a` ; CI PR et `main` vertes ; statut de déploiement Vercel vert. Aucun secret créé, aucun email réel.

**Fait le 21/11/2026 :** audit en lecture seule de l'état GitHub (0 secret, 0 variable), du merge et du workflow ; création d'une branche d'exécution dédiée ; réconciliation documentaire pour distinguer publication du code et activation opérationnelle. Aucun secret lu ou affiché, aucun déploiement, aucun email.

**Non fait (volontairement) :** aucune écriture en base, aucun POST sur `/api/feedback`, aucun email, aucun déploiement manuel, aucune modification de variable ou de permission, aucun contournement de Bot Protection, aucun merge de la branche d'exécution.

**Fichiers livrés :** `docs/monitoring/MP_LIBRARY_AUDIT_REPORT.md` (ce document), `docs/monitoring/apps-script/Code.gs`, `scripts/report/**`, `tests/monitoring/**`, `.github/workflows/{daily-report,ci}.yml`, `.github/dependabot.yml`, `app/api/health/route.ts`, `lib/health.ts` — **fusionnés dans `754fd2a`**. Les mises à jour documentaires et les fichiers `.mece/` de ce cycle restent sur la branche d'exécution, non fusionnés.
