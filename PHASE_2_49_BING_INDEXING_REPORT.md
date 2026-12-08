# PHASE 2.49 — BING WEBMASTER TOOLS & INDEXNOW : STATUT ET INSTRUCTIONS PROPRIÉTAIRE

## Constat (Step 3)
- Ouverture de `bing.com/toolbox/webmaster` dans le navigateur du poste le 2026-12-09 : page publique avec bouton **« Sign In »** — **aucune session Bing authentifiée**, aucun site vérifié accessible. Aucun compte créé, aucune action effectuée (règle mission : pas d'action de compte sans autorisation explicite séparée).
- `Bingbot` est déjà explicitement autorisé dans `robots.txt` de production (Allow: /), et le sitemap canonique est publié à `https://mp-library-omega.vercel.app/sitemap.xml`.

## Instructions exactes pour le propriétaire (10 minutes)
1. Aller sur https://www.bing.com/toolbox/webmaster et se connecter avec un compte Microsoft.
2. « Add a site » → saisir `https://mp-library-omega.vercel.app`.
   - Astuce : dans le formulaire d'ajout, Bing propose **« Import from Google Search Console »** si le même compte Google est connecté — le plus rapide (propriété déjà vérifiée côté Google).
3. Vérification de propriété (choisir une méthode) :
   - **Recommandée ici** : DNS TXT — *non utilisée* car la mission interdit de modifier DNS sans décision dédiée ; si vous l'acceptez plus tard, ajouter l'enregistrement TXT fourni par Bing chez votre registrar.
   - **Alternative sans DNS** : fichier de vérification Bing à la racine du site ou balise meta — nécessite un commit de code (fichier `public/BingSiteAuth.xml` ou meta dans le layout) ; je peux l'implémenter sur simple demande avec la valeur fournie par Bing.
4. Une fois le site vérifié : **Sitemaps** → soumettre `https://mp-library-omega.vercel.app/sitemap.xml` (51 URL après la Phase 2.49).
5. **IndexNow** (optionnel mais recommandé) : générer une clé dans Bing Webmaster Tools (section IndexNow), placer un fichier `<clé>.txt` à la racine publique contenant la clé ; ensuite seulement, un endpoint de soumission peut être activé en toute légitimité. **Aucune clé n'a été fabriquée ni activée dans cette phase.**

## État après ces actions (à compléter par le propriétaire)
- Statut de vérification Bing : non vérifié à ce jour.
- Indexation Bing : non revendiquée (aucune soumission effectuée ; Bingbot autorisé par robots dès qu'un site est déclaré).
