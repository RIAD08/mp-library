# Activation, rotation et reprise

Ce document décrit **tout ce qui reste à faire** pour rendre le rapport quotidien opérationnel, puis comment le maintenir et le réparer.

> **Le système n'est pas opérationnel tant que les critères du §11 ne sont pas tous validés.**
> **État au 21/11/2026 :** le code est fusionné sur `main` (PR #2, merge `754fd2a`) et le cron est actif. Il manque encore les secrets GitHub, un rôle Neon vérifié, le récepteur Apps Script et son déclencheur, un email réellement reçu et un run planifié confirmé. Le cron actif échoue proprement tant que ces éléments ne sont pas configurés.

---

## 1. Prérequis et approbations

Actions nécessitant votre accord explicite :

- [x] pousser la branche et ouvrir une PR — fait le 20/11/2026 ;
- [ ] créer les secrets GitHub listés au §8 ;
- [ ] déployer le récepteur Google Apps Script ;
- [x] fusionner sur `main` — fait le 20/11/2026 (merge `754fd2a`) ; **un push sur `main` déclenche un déploiement Vercel de production** ;
- [x] activer le cron — actif sur `main`, mais non configuré ;
- [ ] (optionnel) vérifier le déploiement de `/api/health`.

Actions **interdites** sans nouvelle instruction explicite :

- déployer manuellement sur Vercel, modifier les variables/domaines/DNS de production ;
- écrire en base (migration, `INSERT`, `UPDATE`, `DELETE`, `DROP`) ;
- envoyer un `POST /api/feedback` de test ;
- utiliser l'identifiant propriétaire de production pour la surveillance ;
- `git reset --hard`, `git clean`, `git push --force`, `npm audit fix --force` ;
- désactiver Bot Protection pour faire passer les sondes.

---

## 2. Checklist d'activation (dans l'ordre)

1. [ ] Créer le rôle PostgreSQL **lecture seule** sur Neon (§3).
2. [ ] Créer un jeton Vercel **Viewer** (§4).
3. [ ] Créer une clé API UptimeRobot **read-only** (§5).
4. [ ] Générer le secret HMAC (§6).
5. [ ] Déployer le récepteur Apps Script et renseigner ses propriétés (§7).
6. [ ] Ajouter les secrets GitHub (§8).
7. [x] Pousser la branche et vérifier la CI (§9) — fait le 20/11/2026 ; runs PR `44756267802` et `main` `44756500929` verts.
8. [ ] Exécuter le préflight local `npm run report:preflight -- --live` et obtenir « PRÊT » (§9.0).
9. [ ] Lancer un rapport **mode test** et vérifier la réception (§9.1).
10. [x] Fusionner et activer le cron (§10) — fait le 20/11/2026 ; **la vérification du premier rapport planifié reste ouverte**.
11. [ ] (Optionnel) vérifier le déploiement de `/api/health` après approbation (§12).

---

## 3. Neon — rôle lecture seule

À exécuter **une seule fois**, depuis la console Neon, avec un rôle administrateur. Ne jamais réutiliser `DATABASE_URL` (rôle propriétaire) dans le monitoring.

```sql
-- Adaptez le nom de la base et le mot de passe.
CREATE ROLE mp_library_monitor LOGIN PASSWORD '<mot-de-passe-fort-et-unique>';
GRANT CONNECT ON DATABASE <nom_de_la_base> TO mp_library_monitor;
GRANT USAGE ON SCHEMA public TO mp_library_monitor;
GRANT SELECT ON TABLE public.feedback, public.feedback_attempt TO mp_library_monitor;
```

Vérifications :

```sql
-- Avec le rôle de surveillance : doit réussir.
SELECT 1 AS ok;
SELECT count(*) FROM public.feedback;

-- Doit échouer (aucun privilège d'écriture).
DELETE FROM public.feedback WHERE false;
```

Chaîne de connexion à placer dans `NEON_READONLY_DATABASE_URL` :

```
postgresql://mp_library_monitor:<mot-de-passe>@<hôte-neon>/<base>?sslmode=require
```

Le collecteur n'exécute que des `SELECT` constantes, refuse les commentaires, les instructions multiples et tout mot-clé d'écriture (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `SET`, `INTO`…). Un test le vérifie.

Avant toute autre requête, le collecteur exécute une **requête d'identité** (`current_user`, `rolsuper`, `rolcreatedb/rolcreaterole`, propriété de `feedback` et `feedback_attempt`, privilèges `INSERT`/`UPDATE`/`DELETE` sur ces deux tables) :

- rôle superutilisateur → **BLOCKED** ;
- rôle propriétaire de `feedback` ou de `feedback_attempt` → **BLOCKED** ;
- privilège `INSERT`, `UPDATE` ou `DELETE` sur l'une des deux tables → **BLOCKED** ;
- propriété ou privilège illisible, ou table absente → **BLOCKED** (fail-closed) ;
- privilèges `CREATEDB`/`CREATEROLE` → **WARNING** (la vérification se poursuit) ;
- identité illisible ou connexion refusée → **BLOCKED**, aucune requête supplémentaire.

Le rapport décrit exactement les deux tables et les trois privilèges contrôlés ; il n'affirme rien au-delà de ce qui a été lu.

Cette vérification ne lit jamais `DATABASE_URL`, n'utilise aucun identifiant propriétaire et n'écrit rien. Elle prouve le **rôle**, pas seulement la forme des requêtes.

> Le monitoring ne crée aucune table et ne modifie aucun schéma. Si le schéma évolue, accordez `SELECT` sur les nouvelles tables nécessaires.

---

## 4. Vercel — jeton Viewer

1. Vercel → **Account Settings → Tokens → Create**.
2. Portée : équipe `riad08` uniquement, rôle le plus restrictif disponible (**Viewer**).
3. Copier le jeton **une seule fois** dans le secret GitHub `VERCEL_TOKEN`.

Le collecteur lit : projet, dernier déploiement de production, domaines, configuration Firewall/Bot Protection. Il ne déploie rien et ne modifie aucun réglage.

Identifiants par défaut (déjà dans le code) :

- projet : `prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs` (`mp-library`) ;
- équipe : `riad08` ;
- le projet `mp-library-b1hq` n'est **jamais** interrogé.

---

## 5. UptimeRobot — clé lecture seule

1. UptimeRobot → **My Settings → API Settings**.
2. Créer une clé **Read-Only**.
3. La placer dans `UPTIMEROBOT_API_KEY`.

Recommandations de couverture :

- un monitor HTTPS sur `https://mp-library-riad08.vercel.app/` ;
- un monitor sur `/api/health` **après** son déploiement ;
- intervalle 5 min, alertes email activées.

Le rapport lit les monitors, les temps de réponse et les incidents des 24 h / 7 j. Avec Bot Protection, c'est **UptimeRobot qui fait foi** pour la disponibilité externe ; les sondes directes du runner peuvent être `BLOCKED`.

---

## 6. Secret HMAC partagé

Générer une valeur aléatoire de 64 caractères hexadécimaux :

```bash
openssl rand -hex 32
```

- la stocker dans **GitHub → Settings → Secrets → `REPORT_HMAC_SECRET`** ;
- la stocker à l'identique dans **Apps Script → Project Settings → Script properties → `REPORT_HMAC_SECRET`** ;
- ne jamais la commit, ni l'afficher dans un terminal partagé.

Le client et le récepteur interprètent ce secret comme une chaîne UTF-8 : une valeur hex de 64 caractères est une clé de 64 octets des deux côtés.

---

## 7. Récepteur Google Apps Script

### 7.1 Création

1. Ouvrir <https://script.google.com> → **New project**.
2. Nommer le projet `MP Library — Daily Report`.
3. Remplacer le contenu de `Code.gs` par [`apps-script/Code.gs`](./apps-script/Code.gs).
4. **Project Settings → Script properties** :
   - `REPORT_HMAC_SECRET` = la valeur du §6 (≥ 32 caractères) ;
   - `REPORT_TO_EMAIL` = `hourmatriad07@gmail.com` (facultatif, c'est la valeur par défaut).
5. **Deploy → New deployment → Web app** :
   - *Execute as* : **Me** ;
   - *Who has access* : **Anyone** (obligatoire pour un POST anonyme depuis GitHub Actions) ;
   - autoriser l'accès au compte Google lorsqu'il est demandé.
6. Copier l'URL se terminant par `/exec` → secret GitHub `REPORT_WEBHOOK_URL`.

### 7.2 Sécurité du récepteur

- HMAC-SHA256 sur `"v1" <US> timestamp <US> nonce <US> sha256(...)`.
- Fenêtre : 5 minutes dans le passé, 1 minute dans le futur.
- Anti-rejeu : nonce mis en cache 10 minutes.
- Anti-doublon : propriété permanente `sent:<clé>` ; les clés sont typées `daily:<AAAA-MM-JJ>` et `test:<AAAA-MM-JJ>:<run>`. Un second envoi pour la même clé répond `{ok:true, duplicate:true}` **sans** second email.
- Une clé `daily:` n'est acceptée que si sa date est **celle du jour** en `Africa/Casablanca` ; une clé périmée ou forgée est refusée (`stale_dedupe_key`) et ne peut donc pas consommer un créneau futur.
- Limite : 20 rapports/heure.
- Apps Script répond **toujours HTTP 200** : le client lit le champ JSON `ok`, jamais le code HTTP.
- Aucun mot de passe Gmail, aucun OAuth : `MailApp.sendEmail`.

### 7.3 Comportement attendu

| Situation | Réponse JSON | Email |
|---|---|---|
| Enveloppe valide | `{"ok":true,"delivered":true}` | 1 |
| Même clé, nouvel envoi | `{"ok":true,"duplicate":true}` | 0 |
| Clé `daily:` du jour | acceptée | 1 |
| Clé `daily:` périmée ou forgée | `{"ok":false,"error":"stale_dedupe_key"}` | 0 |
| Clé hors format | `{"ok":false,"error":"bad_dedupe_key"}` | 0 |
| Signature invalide | `{"ok":false,"error":"bad_signature"}` | 0 |
| Horodatage hors fenêtre | `{"ok":false,"error":"expired"}` | 0 |
| Même nonce rejoué | `{"ok":false,"error":"replay"}` | 0 |
| Secret absent | `{"ok":false,"error":"not_configured"}` | 0 |

> **Rejeu sur nouvelle tentative :** si le premier POST a été traité mais que sa réponse s'est perdue, la nouvelle tentative renvoie `replay`. Le client considère alors l'envoi comme livré (`duplicate: true`) : le nonce n'est stocké qu'après un `MailApp` réussi.

### 7.4 Journalisation

- **Apps Script → Executions** : voir chaque exécution et ses erreurs.
- Le code ne journalise jamais le contenu du rapport ni le secret, seulement la clé de date.

### 7.5 Détection du rapport manquant (dead-man switch)

Un rapport quotidien peut manquer sans qu'aucune alerte GitHub ne se déclenche (cron désactivé, secrets supprimés, workflow désactivé). Le récepteur expose donc `checkDailyReport()` :

1. dans l'éditeur Apps Script, exécuter **une fois** `checkDailyReport` pour autoriser `MailApp` si nécessaire ;
2. **Triggers** (icône horloge) → **Add Trigger** :
   - fonction : `checkDailyReport` ;
   - source : **Time-driven** ;
   - type : **Day timer** ;
   - heure : **09:00–10:00** (ou plus tard), fuseau du projet sur `Africa/Casablanca` ;
3. comportement :
   - avant 09:00 locale, aucune action ;
   - si `REPORT_HMAC_SECRET` est absent ou fait moins de 32 caractères, **une alerte de configuration** est envoyée avec `MailApp` (aucun secret requis), puis la propriété `deadman:<aujourd'hui>` est posée. Aucun `sent:daily:` n'est écrit : une alerte de configuration ne vaut jamais rapport livré ;
   - si `sent:daily:<aujourd'hui>` existe, aucune action ;
   - sinon, **un seul** email d'alerte par jour, puis propriété `deadman:<aujourd'hui>`.
   - la propriété `deadman:<date>` n'est écrite **qu'après** un `MailApp` réussi ; un échec d'envoi est retenté au déclenchement suivant.
   - l'alerte de configuration et l'alerte de rapport manquant partagent la clé `deadman:<date>` : au plus une alerte de surveillance par jour.

Limites assumées :

- Apps Script ne peut pas prouver qu'un workflow GitHub **aurait dû** s'exécuter ; il constate seulement l'absence de rapport signé.
- Le déclencheur dépend des quotas Google (largement suffisants : un appel/jour) et doit être recréé si le projet Apps Script est remplacé.
- Un rapport rejeté par HMAC ne stocke pas `sent:daily:` : l'alerte se déclenche, ce qui est le comportement voulu.
- Une alerte de configuration prouve que `MailApp` fonctionne et que le secret est absent ou trop court ; elle ne prouve pas que GitHub peut joindre le webhook.
- Aucun service externe payant ni dépendance supplémentaire n'est utilisé.

---

## 8. Secrets et variables GitHub

> **État vérifié le 21/11/2026 :** l'API GitHub indique **0 secret** et **0 variable** de dépôt. Aucun nom de secret n'est donc configuré ; les valeurs ne sont jamais affichées.

**Settings → Secrets and variables → Actions → Secrets :**

| Secret | Obligatoire | Origine |
|---|---|---|
| `VERCEL_TOKEN` | oui | §4 |
| `UPTIMEROBOT_API_KEY` | oui | §5 |
| `NEON_READONLY_DATABASE_URL` | oui | §3 |
| `NEON_API_KEY` | recommandé | console Neon, lecture seule |
| `REPORT_WEBHOOK_URL` | oui | §7 (URL `/exec`) |
| `REPORT_HMAC_SECRET` | oui | §6 |
| `REPORT_ADMIN_TOKEN` | facultatif | jeton fine-grained avec **Administration: read**, uniquement pour la protection de branche et les rulesets |

`GITHUB_TOKEN` est fourni automatiquement par GitHub Actions ; il n'y a pas de secret à créer. Les permissions du workflow (`actions`, `contents`, `issues`, `pull-requests`, `security-events` en lecture) sont déjà déclarées.

> **Pourquoi `REPORT_ADMIN_TOKEN` est séparé :** `administration` n'est **pas** une permission accordable à `GITHUB_TOKEN` (elle n'existe pas dans la liste des clés `permissions:`). Sans ce jeton, la protection de branche et les rulesets sont rapportés `UNKNOWN`/`BLOCKED` — jamais « absents ». Ne jamais ajouter `administration: read` au workflow : la clé est invalide et le rendrait non démarrable.

> **Limite connue — alertes Dependabot :** même avec `security-events: read`, l'API `/repos/{owner}/{repo}/dependabot/alerts` peut répondre `403` (`Resource not accessible by integration`) lorsqu'elle est appelée avec le `GITHUB_TOKEN` d'Actions. Dans ce cas le rapport affiche **`BLOCKED`** et « alertes Dependabot indisponibles » ; il ne les compte **jamais** comme `0` ni comme saines. Aucun jeton ni permission supplémentaire n'est ajouté par défaut. Si la couverture Dependabot est exigée, utiliser un jeton fine-grained dédié avec **Dependabot alerts: read** (hors périmètre de ce workflow) et documenter ce choix.

**Variables (facultatives, valeurs par défaut dans le code) :**

| Variable | Défaut |
|---|---|
| `REPORT_TARGET_URL` | `https://mp-library-riad08.vercel.app` |
| `REPORT_TO_EMAIL` | `hourmatriad07@gmail.com` |
| `VERCEL_PROJECT_ID` | `prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs` |
| `VERCEL_TEAM_SLUG` | `riad08` |
| `VERCEL_TEAM_ID` | vide (résolu via l'API) |
| `NEON_PROJECT_ID` | vide (résolu par nom) |

Exemple de saisie sans exposer la valeur (remplacer `<...>` dans un terminal privé) :

```bash
gh secret set VERCEL_TOKEN --repo RIAD08/mp-library
gh secret set UPTIMEROBOT_API_KEY --repo RIAD08/mp-library
gh secret set NEON_READONLY_DATABASE_URL --repo RIAD08/mp-library
gh secret set NEON_API_KEY --repo RIAD08/mp-library
gh secret set REPORT_WEBHOOK_URL --repo RIAD08/mp-library
gh secret set REPORT_HMAC_SECRET --repo RIAD08/mp-library
# Facultatif : protection de branche / rulesets uniquement
gh secret set REPORT_ADMIN_TOKEN --repo RIAD08/mp-library
```

`gh` demande la valeur en interactif : elle n'apparaît pas dans l'historique du shell.

---

## 9. Validation avant activation

### 9.0 Préflight local (aucun envoi, aucun secret affiché)

Avant de lancer le moindre rapport, valider la configuration avec le préflight :

```bash
# Depuis un terminal privé, avec les valeurs exportées dans l'environnement.
npm run report:preflight            # contrôles hors ligne : présence et forme
npm run report:preflight -- --live  # + sonde Neon en SELECT seul (rôle vérifié)
npm run report:preflight -- --json  # sortie machine, sans aucun secret
```

Le préflight :

- ne lit que la **présence** et la **forme** des variables, jamais leur valeur ;
- vérifie que la chaîne Neon utilise un rôle dédié (refuse `postgres` et tout rôle `*_owner`), qu'un mot de passe est présent et que `sslmode=require` est explicite ;
- vérifie que le webhook est en HTTPS et se termine par `/exec` (refuse `/dev`) ;
- exige un secret HMAC d'au moins 32 caractères et teste un aller-retour signature/vérification ;
- avec `--live`, exécute la même requête d'identité que le rapport et bloque si le rôle n'est pas prouvé strictement en lecture seule.

Codes de sortie : `0` prêt (les avertissements sont acceptés), `2` non prêt, `1` erreur interne. Aucune valeur sensible n'est écrite dans la sortie.

> Le préflight local ne remplace pas le run `test` : il ne prouve pas que le récepteur Apps Script accepte la signature, ni que l'email arrive. Il élimine les erreurs de configuration avant de consommer un run.

### 9.1 Run de test

1. Le code de monitoring est déjà fusionné sur `main` (PR #2). Toute modification ultérieure passe par une branche dédiée et une PR.
2. Vérifier que **CI** passe : lint, `tsc`, la suite de tests, build.
3. **Actions → Rapport quotidien MP Library → Run workflow** :
   - mode : **test** ;
   - le job doit réussir et produire l'artefact `daily-report-<run_id>`.
4. Ouvrir l'artefact `.report/` et vérifier :
   - le rapport est en français et contient les 13 parties ;
   - le statut est cohérent (les sources non configurées sont `BLOCKED`, jamais `OK`) ;
   - aucun secret n'apparaît dans les logs.
5. Vérifier la réception de l'email de test (sujet se terminant par le statut réel).
6. Vérifier dans **Apps Script → Executions** que l'exécution est en succès.

Un run `test` utilise une clé d'idempotence distincte : il **ne consomme pas** l'emplacement du rapport quotidien.

---

## 10. Fusion, cron et premier rapport planifié

> **État au 23/11/2026 :** PR #2 fusionnée dans `754fd2a`, CI et statut de déploiement Vercel verts, cron actif. Le premier rapport planifié et l'email réel ne sont **pas** confirmés ; les secrets sont absents (0/0). Deux runs planifiés ont démarré vers `14:26Z`, hors créneau d'envoi : la garde a été corrigée pour envoyer dès 07:00 locales, et un créneau `14:00Z` couvre la fenêtre observée.

1. [x] Fusionner la PR sur `main` (déclenche un déploiement Vercel de production) — fait le 20/11/2026.
2. [x] Vérifier le déploiement Vercel puis le site — statut de déploiement vert ; les sondes directes restent `429` Bot Protection.
3. [x] Le cron `0 6,7,14 * * *` est actif dès que le workflow est sur `main` — actif, mais non configuré.
4. [ ] Le lendemain, vérifier :
   - un seul email (pas de doublon) ;
   - sujet `[MP LIBRARY] Rapport quotidien — AAAA-MM-JJ — STATUT` ;
   - statut cohérent avec les sources configurées ;
   - `Actions` : un run a envoyé, les suivants sont des doublons ou ignorés avant 07:00 locales.
5. Vérifier que l'artefact du run planifié est présent.

### Dead-man switch (rapport manquant)

1. Créer le déclencheur quotidien `checkDailyReport` (§7.5) après le premier email réussi.
2. Le lendemain, vérifier qu'aucune alerte « Aucun rapport quotidien » n'arrive lorsque le rapport a bien été reçu.
3. Test négatif contrôlé (facultatif, en connaissance de cause) : supprimer `sent:daily:<date>` **après** le créneau et exécuter `checkDailyReport` manuellement ; une alerte unique doit arriver. La propriété `deadman:<date>` empêche les répétitions.
4. Test négatif de configuration (facultatif) : après 09:00 locale, retirer temporairement `REPORT_HMAC_SECRET`, exécuter `checkDailyReport` ; une alerte « Configuration HMAC incomplète » doit arriver, sans marqueur `sent:daily:`. Restaurer ensuite le secret **et** supprimer `deadman:<date>` pour permettre les tests suivants.
5. Une alerte reçue alors que le workflow semblait vert signale un problème de livraison (HMAC, webhook, quota), pas nécessairement un cron arrêté.

### Planification et fuseau horaire

- Le cron GitHub est en **UTC** : `06:00`, `07:00` et `14:00`.
- Le script n'envoie que si `localParts(...).hour >= 7` en `Africa/Casablanca` ; le premier run de la journée envoie, les suivants sont acquittés comme doublons par Apps Script.
- Le Maroc est en `UTC+0` permanent depuis le 20/09/2026, donc `07:00Z` correspond à 07:00 locale.
- GitHub ne garantit pas l'heure exacte d'un cron : en production, deux runs planifiés ont démarré vers `14:26Z`, soit plus de sept heures après l'heure demandée. Le créneau `14:00Z` et la fenêtre d'envoi évitent un rapport jamais envoyé.
- GitHub peut désactiver les crons d'un dépôt inactif depuis 60 jours : un commit de maintenance ou un `workflow_dispatch` périodique évite ce cas.
- Vérification manuelle du fuseau :

```bash
TZ=Africa/Casablanca date
node -e "console.log(new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Casablanca',dateStyle:'full',timeStyle:'long'}).format(new Date()))"
```

> Le rapport n'est pas « rattrapé » pour une date passée : chaque exécution est un instantané du jour courant.

### Identité de surveillance et Bot Protection

- Toutes les requêtes portent `User-Agent: mp-library-monitor/1.0 (+https://github.com/RIAD08/mp-library)`.
- Aucune usurpation de navigateur (Chrome/Safari) : les sondes ne cherchent pas à tromper Bot Protection.
- Un challenge (`429` + `x-vercel-mitigated: challenge`) est rapporté **BLOCKED**, jamais `OK` ni `CRITICAL`.
- Aucun cookie ou jeton de challenge n'est lu, stocké ou rejoué.
- Une règle Firewall dédiée (allow-rule) ou UptimeRobot peut rétablir une mesure fiable **sans** désactiver ni affaiblir la protection.
- Un certificat TLS expiré est **CRITICAL** avec conseil de renouvellement ; une vérification impossible reste `WARNING` (non prouvée).

---

## 11. Critères d'acceptation

Le système est **opérationnel** seulement si :

1. [ ] un run manuel produit un rapport complet, en français, **sans secret dans les logs** ;
2. [ ] un **email réel** arrive dans `hourmatriad07@gmail.com` avec le bon sujet ;
3. [ ] le **run planifié du lendemain** s'exécute et produit un second email, sans doublon ;
4. [ ] un échec volontaire (jeton temporairement invalide) produit un **job en échec visible** et une **alerte**, jamais un rapport vide présenté comme `OK`.

Tant que ces quatre points ne sont pas validés, le système doit être considéré comme **non opérationnel**.

> **Au 21/11/2026, aucun des quatre critères n'est validé.** Le code est fusionné et les CI sont vertes, mais aucun email réel ni run planifié ne sont confirmés, et les secrets sont absents.

---

## 12. Endpoint `/api/health` (optionnel, approbation requise)

Le code est **fusionné sur `main`**, mais son déploiement et son comportement ne sont **pas vérifiés** (sonde directe `429` Bot Protection) :

- `GET /api/health` exécute `SELECT 1` avec `DATABASE_URL` (identifiant applicatif, pas le rôle de monitoring) ;
- répond `200 {"status":"ok"}` ou `503 {"status":"unavailable"}` ;
- en-têtes `Cache-Control: no-store` et `X-Content-Type-Options: nosniff` ;
- aucun SQL, message de pilote ou identifiant dans la réponse ;
- timeout de 4 s ;
- rendu dynamique via `await connection()` (compatible Cache Components) : aucun accès base au build.

Pour le vérifier : approuver explicitement une sonde contrôlée ou une règle d'accès adaptée, puis ajouter un monitor UptimeRobot sur `/api/health` et relancer un rapport `test`. Aucun contournement de Bot Protection n'a été effectué.

> Ne jamais ajouter `DATABASE_URL` aux secrets de CI : le build n'en a pas besoin et la CI ne doit pas toucher la production.

---

## 13. Dépannage

| Symptôme | Cause probable | Action |
|---|---|---|
| Job réussi, aucun email | run hors créneau (garde horaire) ou doublon | consulter `.report/*-sent.json` et les logs `report.skip` / `report.duplicate` |
| Job en échec, code `2` | `REPORT_WEBHOOK_URL` ou `REPORT_HMAC_SECRET` absent/trop court | recréer les secrets (§6, §7) |
| Job en échec, code `1` | envoi refusé ou réseau | lire `error`, `status`, `attempts` dans les logs et `.report/*-send-error.json` |
| `bad_signature` | secrets différents entre GitHub et Apps Script | recopier la même valeur des deux côtés |
| `stale_dedupe_key` | enveloppe `daily:` avec une date ≠ aujourd'hui (Afrique/Casablanca) | vérifier l'horloge/le mode ; ne jamais forger la clé |
| `bad_dedupe_key` | clé hors format `daily:<date>` / `test:<date>:<run>` | mettre à jour le client et le récepteur ensemble |
| `expired` | horloge décalée de plus de 5 min | vérifier l'heure du runner et d'Apps Script |
| `replay` | rejeu réel ou reprise après réponse perdue | une reprise est traitée comme livrée ; sinon vérifier l'origine |
| `rate_limited` | plus de 20 rapports/heure | attendre l'heure suivante |
| `not_configured` | propriété Apps Script absente | renseigner `REPORT_HMAC_SECRET` |
| Protection de branche `BLOCKED` | `GITHUB_TOKEN` ne peut pas lire l'administration | ajouter `REPORT_ADMIN_TOKEN` (Administration: read) ; l'absence n'est jamais affirmée sans preuve |
| Site `BLOCKED` / `429` | Bot Protection challenge le runner | comportement attendu ; se fier à UptimeRobot, ne pas désactiver la protection |
| GitHub `403` / `BLOCKED` Dependabot | limitation connue du `GITHUB_TOKEN` d'Actions (même avec `security-events: read`) | le rapport indique `BLOCKED` et « alertes Dependabot indisponibles », jamais `0` ; un jeton dédié « Dependabot alerts: read » est requis pour la couverture |
| Vercel `403` | jeton sans portée équipe | recréer un jeton Viewer sur `riad08` |
| Neon `BLOCKED` rôle | superutilisateur, propriétaire des tables ou identité illisible | utiliser un rôle dédié `SELECT` (§3) ; aucune requête n'est exécutée si l'identité n'est pas vérifiée |
| Neon `BLOCKED` credentials | rôle/password invalide | recréer le rôle lecture seule (§3) |
| Certificat TLS `CRITICAL` « expiré » | certificat arrivé à échéance | renouveler le certificat avant toute autre analyse |
| `npm run build` échoue sans `DATABASE_URL` | accès base au build | vérifier que `/api/health` appelle `connection()` avant toute requête |
| CI rouge sur les tests | régression | corriger avant fusion ; ne jamais désactiver un test |

---

## 14. Reprise après incident

### Rapport manqué

1. **Actions → Rapport quotidien → Run workflow → mode `daily`** : produit le rapport du jour.
2. Si l'email n'arrive pas, consulter les logs et Apps Script → Executions.
3. Ne pas réessayer en boucle : chaque nouvel envoi réutilise la même clé de date et sera un doublon (sans second email).

### Job échoué

- **Re-run failed jobs** est sûr : la clé d'idempotence empêche un second email.
- Si l'échec vient d'un secret, le corriger puis relancer.

### Forcer un nouvel envoi le même jour (exceptionnel)

1. Apps Script → Script properties → supprimer `sent:daily:<AAAA-MM-JJ>`.
2. Relancer le workflow.
3. Cette opération **peut envoyer un doublon** : à faire uniquement avec accord explicite.
4. Supprimer aussi `deadman:<AAAA-MM-JJ>` si une alerte de surveillance (rapport manquant ou configuration HMAC) a déjà été envoyée ce jour-là.

### Révoquer un secret compromis

1. Révoquer le jeton chez le fournisseur (Vercel, UptimeRobot, Neon).
2. Créer un remplaçant avec les mêmes droits minimaux.
3. Mettre à jour le secret GitHub (et Apps Script pour le HMAC).
4. Lancer un rapport `test` pour valider.
5. Vérifier qu'aucun ancien jeton ne fonctionne.

### Perte du récepteur Apps Script

1. Recréer un projet avec `Code.gs`.
2. Renseigner les propriétés, déployer une nouvelle Web App.
3. Mettre à jour `REPORT_WEBHOOK_URL`.
4. Lancer un rapport `test`.

### Sauvegarde et restauration Neon

- La fenêtre **PITR** du plan gratuit est courte (environ 6 h) : exporter régulièrement un `pg_dump` hors ligne, chiffré.
- Ne jamais lancer de commande destructive (`DROP`, `TRUNCATE`, `DELETE` massif) sans sauvegarde vérifiée.
- Une restauration se fait depuis la console Neon ; le monitoring n'a aucun droit d'écriture.

### Désactiver le système

- **Actions → workflow → Disable** (immédiat), ou retirer le bloc `schedule` par PR.
- Ne jamais utiliser `git reset --hard`, `git clean` ou `git push --force`.

---

## 15. Rotation des secrets

| Secret | Fréquence conseillée | Remarque |
|---|---|---|
| `VERCEL_TOKEN` | 90 jours | recréer un jeton Viewer, révoquer l'ancien |
| `UPTIMEROBOT_API_KEY` | 90 jours | clé read-only |
| `NEON_API_KEY` | 90 jours | lecture seule |
| Mot de passe `mp_library_monitor` | 90 jours | `ALTER ROLE ... PASSWORD` puis mise à jour du secret |
| `REPORT_HMAC_SECRET` | 180 jours ou en cas de doute | mettre à jour **GitHub et Apps Script** en même temps |
| `REPORT_ADMIN_TOKEN` | 90 jours si utilisé | jeton fine-grained `Administration: read` uniquement |

Procédure commune :

1. créer le nouveau secret sans supprimer l'ancien ;
2. mettre à jour les deux côtés si nécessaire (HMAC) ;
3. lancer un rapport `test` ;
4. révoquer l'ancien ;
5. noter la date de rotation.

Une rotation HMAC mal synchronisée provoque `bad_signature` : c'est visible, sans perte de données.

---

## 16. Coûts et limites

| Service | Limite | Impact |
|---|---|---|
| GitHub Actions (dépôt privé) | 2 000 min/mois | ~1–2 min/jour, < 5 % |
| Cron GitHub | retards possibles, désactivation après 60 j d'inactivité | double cron + garde ; maintenir le dépôt actif |
| Apps Script | 6 min/exécution, quotas journaliers | largement suffisant ; le déclencheur dead-man consomme un appel/jour |
| Gmail `MailApp` | ~100 destinataires/jour | 1 email/jour |
| Vercel / UptimeRobot / Neon API | quotas lecture élevés | négligeable |
| Coût total | **0 €** | aucun abonnement ajouté |

---

## 17. Ce qu'il ne faut jamais faire

- Utiliser `DATABASE_URL` (rôle propriétaire) pour la surveillance.
- Utiliser un rôle superutilisateur ou propriétaire des tables pour la surveillance.
- Envoyer un `POST /api/feedback` de test ou écrire dans `feedback`.
- Désactiver Bot Protection pour faire passer les sondes.
- Usurper un navigateur (`User-Agent` Chrome/Safari) ou tenter de résoudre un challenge.
- Ajouter `administration: read` aux permissions du workflow (clé invalide pour `GITHUB_TOKEN`).
- Mettre un secret dans le dépôt, un log, une capture ou ce document.
- Déployer, modifier les variables de production, les domaines ou le DNS sans approbation.
- Fusionner automatiquement une PR Dependabot.
- Appliquer `npm audit fix --force` (il rétrograde `eslint-config-next`).
- Utiliser `git reset --hard`, `git clean` ou `git push --force`.
