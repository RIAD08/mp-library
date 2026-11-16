# Google Analytics 4 — MP Library

Ce document décrit l'intégration Analytics du site et les actions à effectuer
côté Google Analytics / Vercel. Il ne constitue pas un avis juridique.

## 1. Activation

L'intégration est pilotée par une seule variable d'environnement :

```
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

- Valeur attendue : l'identifiant de mesure GA4 (Data stream → « Measurement
  ID »), qui commence toujours par `G-`.
- Ne jamais utiliser un identifiant de conteneur Google Tag Manager (`GTM-…`) :
  il n'est pas reconnu comme identifiant de mesure et le code le refuse.
- La variable est **intégrée au build** (préfixe `NEXT_PUBLIC_`) : toute
  modification nécessite un nouveau déploiement.
- Si la variable est absente ou invalide, le site reste strictement inchangé :
  aucun script, aucune bannière, aucun événement.

## 2. Méthode d'installation

- `gtag.js` officiel, chargé via `next/script` (`strategy="afterInteractive"`),
  dans `components/GoogleAnalytics.tsx`.
- Aucun Google Tag Manager, aucun autre SDK Analytics, aucune dépendance
  supplémentaire.
- `send_page_view: false` : les pages vues sont envoyées manuellement, une seule
  fois par navigation, y compris lors des navigations côté client de l'App
  Router. Un garde au niveau module empêche tout doublon (React StrictMode,
  remontages, double exécution d'effet).

## 3. Consentement

- État par défaut : `denied` (`analytics_storage`, `ad_storage`,
  `ad_user_data`, `ad_personalization`), déclaré dans le `<head>` avant tout
  chargement de `gtag.js`.
- Le script `gtag.js` n'est **pas chargé du tout** avant un accord explicite :
  aucune requête vers Google n'a lieu, même sans cookie.
- Bannière accessible : « Accepter », « Refuser », « En savoir plus ».
  Le refus n'est jamais pré-sélectionné et le focus n'est pas placé sur un
  bouton de choix.
- Choix conservé dans `localStorage` (clé `mp-library-consent-v1`), modifiable
  via le bouton « Cookies » du pied de page, ou par la touche Échap lorsque le
  choix a déjà été exprimé.
- Retrait du consentement : envoi de `consent update: denied`, arrêt de la
  collecte via `window["ga-disable-<ID>"]`, suppression des cookies `_ga` et
  `_ga_*`.
- Aucune donnée du formulaire Feedback (nom, e-mail, message) n'est transmise à
  Google : le composant Analytics n'envoie que `page_location` et `page_title`.

## 4. Événements

| Événement | Origine | Signification |
|---|---|---|
| `page_view` | **Manuel** (une fois par navigation) | Page consultée. Envoyé après le consentement, jamais deux fois pour la même navigation. |
| `session_start` | **Automatique** (GA4) | Début d'une nouvelle session (nouvel utilisateur ou inactivité de 30 min). |
| `first_visit` | **Automatique** (GA4) | Première visite de ce navigateur sur le site. |
| `user_engagement` | **Automatique** (GA4) | Utilisateur actif : onglet visible, interaction ou séjour prolongé. |
| `file_download` | **Automatique** (mesure améliorée GA4) | Clic sur un lien de fichier (`.pdf`), si « File downloads » est activé sur le flux. Signale un clic, pas la fin du téléchargement. |

Sources de trafic : renseignées automatiquement par GA4 à partir de
`page_location` et du référent (aucun code spécifique).

Aucun événement personnalisé n'est ajouté. Aucun `file_download` manuel n'est
envoyé, afin d'éviter un double comptage avec la mesure améliorée.

## 5. Configuration Google Analytics

1. Propriété GA4 → **Admin → Data streams →** flux web du site.
2. Vérifier que l'URL correspond à `https://mp-library-riad08.vercel.app`.
3. **Enhanced measurement** : activer « Page views » (désactivé de fait par
   `send_page_view: false`, les pages vues manuelles restant comptées),
   « Scrolls », « Outbound clicks », « Site search » selon besoin, et surtout
   **« File downloads »** pour les PDF.
4. Récupérer le **Measurement ID** (`G-…`) et le placer dans
   `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
5. Vérification : **Admin → DebugView** (avec l'extension Google Analytics
   Debugger) ou rapport **Realtime**.

## 6. Vercel

- Projet concerné uniquement : `riad08/mp-library`.
- Variable `NEXT_PUBLIC_GA_MEASUREMENT_ID` à créer pour **Production** (et
  **Preview** si les préversions doivent être mesurées séparément).
- Un redéploiement est obligatoire après ajout ou modification.
- Ne jamais modifier le projet `mp-library-b1hq`.

## 7. Points juridiques à faire valider

- Le bandeau et le Consent Mode v2 couvrent techniquement le recueil du
  consentement et son retrait, mais **la conformité juridique n'a pas été
  vérifiée** : elle dépend du contenu exact des mentions, de la politique de
  confidentialité et du traitement des demandes d'exercice des droits.
- Visiteurs de l'Union européenne : consentement préalable requis pour les
  cookies non essentiels (directive ePrivacy / RGPD), information sur les
  transferts hors UE et base légale à documenter.
- Maroc (loi 09-08) : obligations d'information des personnes, de déclaration
  éventuelle auprès de la CNDP et d'encadrement des transferts de données hors
  du Maroc. Une validation par un professionnel est recommandée.
- Aucune donnée personnelle n'est volontairement envoyée à GA4 (pas de nom,
  d'e-mail, de message), mais GA4 traite des identifiants techniques et des
  données de navigation : elles restent des données à caractère personnel.
