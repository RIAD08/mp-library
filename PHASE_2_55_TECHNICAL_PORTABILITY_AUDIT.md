# PHASE 2.55 — AUDIT DE PORTABILITÉ TECHNIQUE

## Ce qui permet déjà la portabilité
- **Code** : application Next.js standard, dépendances directes minimales (`next`, `react`, `react-dom`, `fuse.js`, `@neondatabase/serverless`), aucun SDK fournisseur verrouillant le cœur applicatif.
- **Données pédagogiques** : catalogues en TypeScript versionnés (`data/*.ts`), PDFs dans `public/` ou en Release GitHub (téléchargeables via API publique), manifestes SHA-256 hors dépôt pour les essentiels.
- **Base de données** : Neon limitée au feedback (SQL standard via `@neondatabase/serverless`) et à une probe de santé ; l'application reste fonctionnelle sans base (pages, recherche, espace local en `localStorage`).
- **Configuration** : variables d'environnement limitées et documentées par le code (`NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_MATHS_ESSENTIALS_BASE_URL`, `DATABASE_URL`, secrets webhook feedback) ; canonique centralisée dans `lib/seo.ts`.

## Étapes minimales pour migrer (sans les exécuter)
1. **Hébergeur** : `npm ci && npm run build` puis `npm run start` sur tout runtime Node ≥ 20 ; rediriger le domaine (ou changer `SITE_URL`) ; revérifier le middleware canonique.
2. **Base feedback** : exporter les tables Neon (dump SQL standard), restaurer sur tout PostgreSQL compatible, pointer `DATABASE_URL`.
3. **Assets essentiels** : re-télécharger les 18 assets depuis la Release (API publique) ou depuis les originaux locaux (hashes identiques vérifiés), déposer sur le nouvel hébergeur, définir `NEXT_PUBLIC_MATHS_ESSENTIALS_BASE_URL`.
4. **Rollback** : Vercel conserve les déploiements antérieurs ; en environnement cible, blue/green par déploiement précédent du même artefact.
5. **Sauvegarde** : dépôt Git complet + manifestes SHA-256 + originaux locaux = reconstruction intégrale possible sans aucun fournisseur tiers.

## Risques / points de vigilance
- Usage GitHub Releases pour les essentiels : pas de SLA (voir 2.43) — les originaux locaux font foi.
- `fuse.js` est une dépendance de recherche réelle (recherche chapitre côté client dans certains composants) : remplaçable par la recherche normalisée existante (`normalizeSearchText`) si nécessaire.
- Aucun secret n'est requis pour faire tourner le site hors feedback/analytics (dégradation propre documentée dans le code).
