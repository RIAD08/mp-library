# Exemple réel de rapport quotidien

Ce fichier reproduit **tel quel** le rapport produit par :

`ash
node scripts/report/index.ts --dry-run
`

le **20 novembre 2026 à 10:03 Africa/Casablanca**, sur un poste **sans aucun secret de monitoring** et avec Bot Protection actif.

> **Pourquoi le statut est BLOCKED et non OK :** aucune source authentifiée n'était disponible (GitHub, Vercel, UptimeRobot, Neon) et Bot Protection a challengé toutes les sondes HTTP directes ("9). Le rapport refuse de présenter une source non vérifiée comme saine : c'est le comportement attendu.

> **Périmètre réellement validé :** chemins non authentifiés, tests locaux et dry-runs. Les collecteurs authentifiés externes **ne sont pas validés de bout en bout** : aucun secret réel n'a été créé et aucun appel authentifié n'a été exécuté. Une fois les secrets configurés et le récepteur Apps Script déployé, les sections correspondantes passeront en OK, WARNING ou CRITICAL selon les mesures réelles.

> Les artefacts .report/*.md, *.html et *.json sont générés localement et par GitHub Actions, puis **ignorés par Git**.

---

# MP Library — Rapport quotidien — 2026-11-20

**Statut global : BLOCKED**

- Date locale : 2026-11-20 10:03 (Africa/Casablanca)
- Généré le : 2026-11-20T10:03:05.237Z
- Durée de la collecte : 1,7 s
- Cible : https://mp-library-riad08.vercel.app
- Mode : quotidien

## 1. Résumé exécutif

- Site : vérification HTTP directe bloquée par Bot Protection (challenge 429).
- Vercel : état de production indisponible.
- GitHub : état non vérifié (jeton absent ou insuffisant).
- UptimeRobot : état des monitors indisponible.
- Neon : test SQL lecture seule non exécuté ou en échec.
- Feedback : statut des notifications indisponible.

Statut global : **BLOCKED** (BLOQUÉ).

## 2. Disponibilité du site

- **[BLOCKED]** Accueil — Bot Protection (Vercel) a renvoyé un challenge (HTTP 429). Vérification directe impossible depuis ce runner; la disponibilité reste couverte par UptimeRobot. (http=429, ms=612, octets=21127) _(indisponible)_
- **[BLOCKED]** Exercices — Bot Protection (Vercel) a renvoyé un challenge (HTTP 429). Vérification directe impossible depuis ce runner; la disponibilité reste couverte par UptimeRobot. (http=429, ms=420, octets=21127) _(indisponible)_
- **[BLOCKED]** Maths — Bot Protection (Vercel) a renvoyé un challenge (HTTP 429). Vérification directe impossible depuis ce runner; la disponibilité reste couverte par UptimeRobot. (http=429, ms=376, octets=21127) _(indisponible)_
- **[BLOCKED]** Formulaire de feedback — Bot Protection (Vercel) a renvoyé un challenge (HTTP 429). Vérification directe impossible depuis ce runner; la disponibilité reste couverte par UptimeRobot. (http=429, ms=78, octets=21127) _(indisponible)_
- **[BLOCKED]** En-têtes de sécurité — En-têtes non vérifiés (challenge Bot Protection sur la page d'accueil). _(indisponible)_
- **[BLOCKED]** Page inexistante — Challenge Bot Protection sur la sonde 404. _(indisponible)_
- **[BLOCKED]** Endpoint /api/health — Challenge Bot Protection (HTTP 429) sur /api/health. _(indisponible)_

## 3. Pages et fichiers PDF

- **[BLOCKED]** Sitemap — Sitemap inaccessible (challenge Bot Protection). _(indisponible)_
- **[BLOCKED]** PDF algebre-lineaire-hyperplans-differences-finies-ccinp.pdf — Challenge Bot Protection : disponibilité du PDF non vérifiée. (http=429, octets=100) _(indisponible)_
- **[BLOCKED]** PDF RESUME_Suites_et_series_de_fonctions.pdf — Challenge Bot Protection : disponibilité du PDF non vérifiée. (http=429, octets=100) _(indisponible)_
- **[BLOCKED]** PDF 27_Thermodynamique_statistique.pdf — Challenge Bot Protection : disponibilité du PDF non vérifiée. (http=429, octets=100) _(indisponible)_

## 4. Vercel / Firewall / Bot Protection

- **[BLOCKED]** Accès à l'API Vercel — Aucun jeton Vercel fourni (VERCEL_TOKEN absent). Déploiement, domaines, Firewall et Bot Protection non vérifiables par API. _(indisponible)_

## 5. GitHub / Dependabot / CI

- **[BLOCKED]** Accès à l'API GitHub — Aucun jeton GitHub fourni (GITHUB_TOKEN absent). Alertes Dependabot, PR, issues, protection de branche et CI non vérifiables. _(indisponible)_

## 6. UptimeRobot

- **[BLOCKED]** Accès à l'API UptimeRobot — Aucune clé API UptimeRobot fournie (UPTIMEROBOT_API_KEY absent). Statut des monitors et incidents non vérifiables. _(indisponible)_

## 7. Neon Database

- **[BLOCKED]** SELECT 1 (lecture seule) — Aucun identifiant lecture seule fourni (NEON_READONLY_DATABASE_URL). Le rôle propriétaire de production n'est jamais utilisé pour la surveillance. _(indisponible)_
- **[UNKNOWN]** Disponibilité et PITR (API Neon) — Aucune clé API Neon fournie : disponibilité du projet et fenêtre PITR non vérifiables par API. Le test SQL reste la source principale. _(indisponible)_

## 8. Feedback API

- **[BLOCKED]** API feedback — GET (lecture seule) — Challenge Bot Protection sur GET /api/feedback. _(indisponible)_
- **[BLOCKED]** API feedback — OPTIONS (preflight) — Challenge Bot Protection sur OPTIONS /api/feedback. _(indisponible)_
- **[UNKNOWN]** Validation, rate-limit et anti-spam — Aucun POST de test n'est envoyé : vérifier la validation, le rate-limit et le honeypot exigerait d'écrire de vraies lignes. Ces comportements restent couverts par les tests automatisés du dépôt. _(indisponible)_
- **[BLOCKED]** Notifications email des feedbacks — Statut d'envoi des notifications non vérifiable : aucune lecture SQL en lecture seule n'a abouti (voir section Neon). _(indisponible)_
- **[UNKNOWN]** Réception Google Apps Script — Apps Script n'expose pas d'état de livraison interrogeable. Les échecs d'envoi restent visibles dans les exécutions du script et dans le run GitHub Actions. _(indisponible)_

## 9. Performance et SEO

- **[OK]** Temps de réponse médian — 398 ms de médiane sur 4 page(s) mesurée(s). (median_ms=398) _(vérifié)_
- **[OK]** Cache CDN — 0/4 page(s) servie(s) depuis le cache CDN (x-vercel-cache). (hits=0) _(vérifié)_
- **[BLOCKED]** robots.txt — robots.txt inaccessible (challenge Bot Protection). _(indisponible)_
- **[OK]** Certificat TLS — Certificat valide 70 jour(s) (émetteur : Google Trust Services). (jours_restants=70) _(vérifié)_

## 10. Incidents détectés

- Aucun incident détecté.

## 11. Actions effectuées automatiquement

- Contrôles HTTP en lecture seule sur 4 page(s) et 3 PDF échantillonné(s).
- Aucun POST /api/feedback, aucun email de test, aucun déploiement, aucune modification de production.
- Rapport rendu en français puis signé HMAC-SHA256 avant envoi via Google Apps Script.

## 12. Actions nécessitant une intervention humaine

- Fournir un jeton GitHub en lecture (GITHUB_TOKEN avec actions/contents/pull-requests/issues/security-events: read) pour vérifier la CI, Dependabot, les PR et les issues. La protection de branche exige en plus REPORT_ADMIN_TOKEN (jeton fine-grained « Administration: read »), impossible à accorder à GITHUB_TOKEN.
- Ajouter un jeton Vercel Viewer (VERCEL_TOKEN) pour vérifier le déploiement, les domaines et le Firewall.
- Ajouter une clé API UptimeRobot en lecture seule (UPTIMEROBOT_API_KEY).
- Créer un rôle PostgreSQL dédié en lecture seule sur Neon et fournir son URL dans NEON_READONLY_DATABASE_URL (ne jamais utiliser le rôle propriétaire).
- Bot Protection challenge les requêtes automatisées : décider d'une règle Firewall dédiée (allow-rule) ou s'appuyer sur UptimeRobot, sans désactiver ni affaiblir la protection. Les challenges restent rapportés BLOCKED, jamais contournés.

## 13. Trois prochaines priorités

1. Fournir un jeton GitHub en lecture (GITHUB_TOKEN avec actions/contents/pull-requests/issues/security-events: read) pour vérifier la CI, Dependabot, les PR et les issues. La protection de branche exige en plus REPORT_ADMIN_TOKEN (jeton fine-grained « Administration: read »), impossible à accorder à GITHUB_TOKEN.
2. Ajouter un jeton Vercel Viewer (VERCEL_TOKEN) pour vérifier le déploiement, les domaines et le Firewall.
3. Ajouter une clé API UptimeRobot en lecture seule (UPTIMEROBOT_API_KEY).

### Limites et sources indisponibles

- Neon Database — Disponibilité et PITR (API Neon) : Aucune clé API Neon fournie : disponibilité du projet et fenêtre PITR non vérifiables par API. Le test SQL reste la source principale.
- Feedback API — Validation, rate-limit et anti-spam : Aucun POST de test n'est envoyé : vérifier la validation, le rate-limit et le honeypot exigerait d'écrire de vraies lignes. Ces comportements restent couverts par les tests automatisés du dépôt.
- Feedback API — Réception Google Apps Script : Apps Script n'expose pas d'état de livraison interrogeable. Les échecs d'envoi restent visibles dans les exécutions du script et dans le run GitHub Actions.
- Les contrôles directs du site ont été bloqués par Bot Protection : statut HTTP, en-têtes, TLS et PDF peuvent être partiellement indisponibles.
- Aucun POST /api/feedback n'est effectué : validation, rate-limit et anti-spam ne sont pas testés en production par ce rapport.
- Les logs runtime et le trafic Vercel ne sont pas exposés par l'API publique utilisée.
- Les valeurs proviennent d'API externes au moment de l'exécution ; une panne survenue entre deux rapports peut ne pas être visible.

---

_Rapport généré automatiquement le 2026-11-20T10:03:05.237Z (10:03 Africa/Casablanca), durée 1,7 s. Aucune donnée personnelle n'est incluse._
