# CCP — PLAN DE TESTS E2E DE TYPE TESTSPRITE (LECTURE SEULE)

## État actuel
TestSprite n'est **ni installé ni configuré** dans le dépôt (absent de `package.json` et des dépendances de développement ; aucun fichier de configuration associé). Conformément à la mission, rien n'a été installé ni authentifié, et aucun crédit n'a été engagé.

## Plan proposé (à activer uniquement sur autorisation explicite du propriétaire)
Objectif : tests E2E navigateur non destructifs sur le catalogue CCP et les parcours de téléchargement.

1. **Prérequis propriétaire** : compte TestSprite (ou équivalent), clés d'API à fournir par l'environnement du propriétaire (jamais dans le dépôt), autorisation d'exécution contre la production en lecture seule.
2. **Scénarios (lecture seule)** :
   - pour chaque session 2000-2026 × M1/M2 : ouvrir `/ccp-enonces-corriges`, déplier la session, vérifier la présence des 4 documents et leurs badges ;
   - suivre chaque lien de correction : enregistrer statut HTTP, type de contenu, destination finale ; pour les PDF hébergés, vérifier l'en-tête %PDF- via Range (sans téléchargement complet) ;
   - vérifier le 308 `/concours`, le sitemap (52 URL) et l'absence de copie locale `annales/` dans les liens CCP.
3. **Garde-fous** : aucun formulaire soumis, aucune action d'écriture, aucune authentification tierce, volumes de requêtes limités aux pages du catalogue.
4. **Sortie attendue** : rapport par référence (54 lignes) comparable à `CCP_2000_2026_DOWNLOADABILITY_MATRIX.md` produit manuellement dans cet audit.

En l'absence d'installation, les vérifications équivalentes ont été effectuées par requêtes HTTP directes (HEAD/Range) documentées dans la matrice.
