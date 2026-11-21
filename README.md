# CPGE Library

Bibliothèque scientifique libre et gratuite pour les étudiants marocains en CPGE (filières MP et MP*).

## Fonctionnalités principales
- **Physique** : 27 cours complets du programme officiel à consulter ou télécharger au format PDF.
- **Mathématiques** : Deux catégories — Analyse et Algèbre — avec des résumés réels au format PDF.
- **POV** : Section indépendante prête à accueillir des contenus complémentaires, avec un état vide honnête en attendant les premières ressources.
- **Thème 3 états** : Clair, Sombre et Automatique (suit la préférence système).
- **Design & Accessibilité** : Rendu rapide, typographie soignée et contraste conforme aux normes d'étude prolongée.

## Lancer le site en local

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Surveillance et rapport quotidien

Le dépôt contient un système de rapport quotidien (GitHub Actions → Apps Script → email), documenté dans :

- [`docs/monitoring/SETUP_AND_RECOVERY.md`](docs/monitoring/SETUP_AND_RECOVERY.md) — activation, secrets, reprise ;
- [`docs/monitoring/MP_LIBRARY_AUDIT_REPORT.md`](docs/monitoring/MP_LIBRARY_AUDIT_REPORT.md) — audit ;
- [`docs/monitoring/DAILY_REPORT_SAMPLE.md`](docs/monitoring/DAILY_REPORT_SAMPLE.md) — exemple réel de sortie.

> Le système est **fusionné sur `main`** (PR #2, merge `754fd2a`), mais il n'est **pas encore opérationnel** : les secrets GitHub, le rôle Neon vérifié, le déploiement Apps Script, le déclencheur dead-man et la réception d'un email réel restent à effectuer ou à vérifier. Le cron est actif, mais un run non configuré échoue proprement. Les sources non configurées sont rapportées `BLOCKED`, jamais `OK`.
