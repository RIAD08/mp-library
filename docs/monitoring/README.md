# Monitoring & rapport quotidien — MP Library

Système de surveillance quotidienne de MP Library : collecte en **lecture seule**, rapport en français, envoi signé vers Google Apps Script, puis email à `hourmatriad07@gmail.com` via `MailApp`.

> **État actuel : implémenté, testé et fusionné sur `main` ; activation non terminée.**
> Le code est dans le merge `754fd2a` (PR #2). Au 21/11/2026, l'API GitHub indique **0 secret** et **0 variable** de dépôt : le cron est actif mais échoue avant l'envoi. Le rôle Neon n'est pas vérifié, le récepteur Apps Script et son déclencheur ne sont pas vérifiés, et aucune réception d'email réel ni run planifié ne sont confirmés. Voir [SETUP_AND_RECOVERY.md](./SETUP_AND_RECOVERY.md) pour l'activation.

---

## 1. Ce que le rapport couvre

| Section | Sources | Exemples de contrôles |
|---|---|---|
| 1. Résumé exécutif | Faits agrégés | Statut global, chiffres clés |
| 2. Disponibilité du site | HTTP direct | `/`, `/exercices`, `/maths`, `/feedback`, en-têtes de sécurité, 404, `/api/health` |
| 3. Pages et PDF | `sitemap.xml`, `public/documents` | Sitemap, échantillon de 3 PDF (HEAD puis GET `Range`) |
| 4. Vercel | API Vercel | Projet, dernier déploiement production, domaines, Firewall/Bot Protection |
| 5. GitHub | API GitHub | Dépôt, dernier commit, PR, issues, Dependabot, secret scanning, protection de branche, CI |
| 6. UptimeRobot | API UptimeRobot | Monitors, temps de réponse, incidents 24 h / 7 j |
| 7. Neon | SQL + API Neon | `SELECT 1`, tables attendues, agrégats feedback, état de branche, fenêtre PITR |
| 8. Feedback API | HTTP direct + SQL agrégé | `GET` 405, `OPTIONS`, cohérence des notifications email |
| 9. Performance et SEO | HTTP direct + TLS | Médiane de réponse, cache CDN, `robots.txt`, certificat TLS |
| 10–13 | Synthèse | Incidents, actions automatiques, actions humaines, 3 priorités |

**Aucune écriture** : pas de `POST /api/feedback`, pas de migration, pas de `INSERT/UPDATE/DELETE/DROP`, pas de déploiement.

---

## 2. Planification

- Workflow : `.github/workflows/daily-report.yml`
- Cron : `0 6,7,14 * * *` (UTC) : `06:00` et `07:00` pour un envoi à l'heure, `14:00` pour couvrir la fenêtre de déclenchement réellement observée sur GitHub.
- Garde d'exécution : le script n'envoie que si l'heure locale `Africa/Casablanca` est **supérieure ou égale à 07**. Le premier run de la journée envoie ; les suivants sont des doublons acquittés.
- Anti-doublon : une seule clé par date (`2026-11-19`), vérifiée définitivement côté Apps Script via `PropertiesService`.
- Un run manuel `workflow_dispatch` en mode `test` utilise une clé distincte : il ne consomme pas l'emplacement du rapport quotidien.

> **État au 23/11/2026 :** le workflow est actif sur `main`, mais les secrets et variables nécessaires sont absents (0/0). Les runs planifiés dans la fenêtre d'envoi échouent donc avant l'envoi (`report.delivery_not_configured`) tant que l'activation n'est pas terminée. Le cron ne doit pas être considéré comme une surveillance opérationnelle.

Le Maroc est en `UTC+0` permanent depuis le 20/09/2026. GitHub ne garantit pas l'heure exacte des crons : en production, deux runs planifiés ont démarré vers `14:26Z`. Le couple « fenêtre d'envoi + anti-doublon » garantit **au plus un email par jour**, le premier run à partir de 07:00 locales. Le détail et la procédure de vérification figurent dans [SETUP_AND_RECOVERY.md](./SETUP_AND_RECOVERY.md#4-planification-et-fuseau-horaire).

---

## 3. Architecture

```
GitHub Actions (cron)
  └─ node scripts/report/index.ts
       ├─ collecteurs lecture seule : site, GitHub, Vercel, UptimeRobot, Neon, feedback
       ├─ assemblage + rendu HTML/Markdown (français)
       ├─ signature HMAC-SHA256 (horodatage + nonce + digest)
       ├─ artefacts .report/ (ignorés par Git)
       └─ POST JSON signé ──▶ Google Apps Script ──▶ MailApp ──▶ Gmail
```

En cas d'échec du job, `.github/workflows/daily-report.yml` exécute `scripts/report/alert.ts` : un email d'alerte court, signé, avec une **clé distincte**, sans jamais masquer l'échec du job (`continue-on-error` uniquement sur l'alerte).

---

## 4. Statuts

| Statut | Signification |
|---|---|
| `OK` | Mesuré et conforme |
| `WARNING` | Anomalie confirmée mais non bloquante |
| `CRITICAL` | Incident confirmé (site indisponible, CI en échec, secret exposé…) |
| `UNKNOWN` | Information non concluante |
| `BLOCKED` | **Impossible de vérifier** (jeton absent, permissions, challenge Bot Protection) |

Règle d'agrégation : `CRITICAL > WARNING > BLOCKED > UNKNOWN > OK`.

**Une donnée absente n'est jamais présentée comme saine.** Une section requise (`site`, `vercel`, `github`, `uptimerobot`, `neon`, `feedback`) manquante ou bloquée empêche le statut global `OK`.

Chaque contrôle indique aussi la qualité de sa preuve : `vérifié`, `inférence` ou `indisponible`.

---

## 5. Fichiers

```
.github/workflows/daily-report.yml   cron, permissions lecture seule, artefacts, alerte
.github/workflows/ci.yml             lint + types + tests + build
.github/dependabot.yml               PR hebdomadaires, aucun auto-merge
scripts/report/
  index.ts        orchestrateur (garde horaire, envoi, codes de sortie)
  alert.ts        email d'alerte en cas d'échec
  config.ts       lecture d'environnement, valeurs par défaut, présence des sources
  types.ts        types partagés
  status.ts       agrégation et libellés
  http.ts         timeout, retries bornés, détection du challenge Vercel
  async.ts        concurrence bornée et timeout
  sign.ts         enveloppe HMAC (source de vérité du contrat)
  send.ts         livraison Apps Script (JSON `ok` = vérité)
  render.ts       rendu HTML + Markdown, échappement
  assemble.ts     synthèse, incidents, actions, priorités, limites
  log.ts          journaux JSON structurés + rédaction des secrets
  time.ts         heure locale, garde 07:00, clé d'idempotence
  collectors/     website, github, vercel, uptimerobot, neon, feedback
docs/monitoring/apps-script/Code.gs  récepteur Apps Script (HMAC, anti-rejeu, anti-doublon)
app/api/health/route.ts              endpoint de santé (déploiement non vérifié ; sonde 429 Bot Protection)
lib/health.ts                        évaluation testable de la sonde
tests/monitoring/                    tests dédiés
```

---

## 6. Utilisation locale

Prérequis : Node.js 24 (le projet exécute directement les fichiers `.ts`).

```bash
# Rapport complet sans envoi, affiché sur stdout et écrit dans .report/
node scripts/report/index.ts --dry-run

# Mode test (clé d'idempotence distincte) sans envoi
node scripts/report/index.ts --test --dry-run

# Envoi réel (nécessite REPORT_WEBHOOK_URL et REPORT_HMAC_SECRET)
node scripts/report/index.ts
```

Codes de sortie :

| Code | Signification |
|---|---|
| `0` | Rapport produit ; envoi réussi, doublon considéré comme succès, ou hors créneau planifié |
| `1` | Échec d'envoi ou exception |
| `2` | Livraison non configurée (`REPORT_WEBHOOK_URL` ou `REPORT_HMAC_SECRET` absent/trop court) |

Sans secret, le rapport est **quand même produit** et le statut reflète honnêtement les sources indisponibles.

---

## 7. Variables d'environnement

Seuls les **noms** sont documentés ici ; les valeurs ne doivent jamais être commitées ni affichées.

| Variable | Usage |
|---|---|
| `REPORT_TARGET_URL` | URL de production (défaut : `https://mp-library-riad08.vercel.app`) |
| `REPORT_GITHUB_REPO` / `GITHUB_REPOSITORY` | Dépôt surveillé |
| `GITHUB_TOKEN` | Fourni automatiquement par GitHub Actions |
| `VERCEL_TOKEN` | Jeton Vercel rôle Viewer |
| `VERCEL_PROJECT_ID`, `VERCEL_TEAM_SLUG`, `VERCEL_TEAM_ID` | Projet/équipe Vercel |
| `UPTIMEROBOT_API_KEY` | Clé API lecture seule |
| `NEON_READONLY_DATABASE_URL` | Rôle PostgreSQL **lecture seule** dédié |
| `NEON_API_KEY`, `NEON_PROJECT_ID` | API Neon (optionnel) |
| `REPORT_WEBHOOK_URL` | URL `/exec` du récepteur Apps Script |
| `REPORT_HMAC_SECRET` | Secret partagé, ≥ 32 caractères |
| `REPORT_TO_EMAIL` | Destinataire (défaut : `hourmatriad07@gmail.com`) |
| `REPORT_MODE`, `REPORT_DRY_RUN` | Mode et dry-run |
| `REPORT_ARTIFACT_DIR` | Répertoire des artefacts (défaut : `.report`) |

Le code de monitoring ne lit **jamais** `DATABASE_URL` (identifiant propriétaire de production). Un test de garde-fou le vérifie.

---

## 8. Sécurité

- Permissions GitHub Actions minimales : `actions/contents/issues/pull-requests/security-events: read`.
- Alertes Dependabot : peuvent rester `BLOCKED` avec le `GITHUB_TOKEN` d'Actions ; jamais comptées comme `0` ni présentées comme saines (voir `SETUP_AND_RECOVERY.md` §8).
- Dead-man : alerte aussi lorsque `REPORT_HMAC_SECRET` est absent ou trop court, sous la clé `deadman:<date>`, sans jamais écrire de marqueur `sent:daily:`.
- Jetons Vercel/UptimeRobot/Neon en lecture seule ; aucun mot de passe Gmail, aucun OAuth.
- Enveloppe HMAC-SHA256 : `v1`, horodatage, nonce, digest du contenu.
- Fenêtre temporelle : 5 minutes dans le passé, 1 minute dans le futur.
- Anti-rejeu par nonce (`CacheService`, 10 min) et anti-doublon permanent par clé de date.
- Limite de débit : 20 rapports/heure.
- Échappement HTML de toute donnée externe ; troncature des messages.
- Journaux JSON avec rédaction des URL de base de données, jetons, JWT et empreintes hexadécimales.
- Aucune donnée personnelle dans le rapport : uniquement des agrégats.

Détail des risques et des rotations : [SETUP_AND_RECOVERY.md](./SETUP_AND_RECOVERY.md).

---

## 9. Tests

```bash
npm test          # 356 tests (dernier compte connu)
npm run lint
npx tsc --noEmit
npm run build
```

Les tests de monitoring couvrent notamment : agrégation des statuts, timeouts/retries, challenge Bot Protection, HMAC valide/invalide/expiré, rejeu, doublon, échappement HTML, sources absentes, SQL strictement en lecture seule, récepteur Apps Script exécuté dans un sandbox `node:vm`, et garde-fous des workflows.

---

## 10. Limites connues

- **Bot Protection** challenge les runners : les sondes directes du site peuvent être `BLOCKED`. La disponibilité doit alors être confirmée par UptimeRobot ; désactiver Bot Protection n'est pas recommandé.
- Les **logs runtime** et le trafic Vercel ne sont pas exposés par l'API publique utilisée.
- L'API `secret scanning` dépend de l'offre GitHub ; en cas d'indisponibilité elle est signalée `BLOCKED` (informative).
- Les **notifications email des feedbacks** sont vérifiées par agrégats SQL, jamais par un envoi de test.
- Le rapport est un **instantané** : une panne entre deux exécutions peut ne pas être visible.
- La fenêtre **PITR Neon** (plan gratuit) est courte : prévoir un export de sauvegarde hors ligne.

---

## 11. Documentation liée

- [SETUP_AND_RECOVERY.md](./SETUP_AND_RECOVERY.md) — activation, secrets, rotation, reprise.
- [DAILY_REPORT_SAMPLE.md](./DAILY_REPORT_SAMPLE.md) — exemple réel de rapport.
- [MP_LIBRARY_AUDIT_REPORT.md](./MP_LIBRARY_AUDIT_REPORT.md) — audit initial et état d'implémentation.
