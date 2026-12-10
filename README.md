# Ambassadeurs UNUSUALL

Plateforme du programme Ambassadeurs UNUSUALL : les ambassadeurs choisissent les produits qu'ils représentent (Epicure pour l'instant ; Suite SOFIA et OMI à venir), découvrent leurs gains et avantages, et postulent.

Même canevas et même style que [unusuall.online](https://unusuall.online) : barre du haut, dock, fenêtre, pied de page et barre mobile.

## Pages

| Fichier | Contenu |
|---|---|
| `index.html` | Le programme : accroche, chiffres clés, 4 étapes, produits |
| `produits.html` | Les produits à représenter (Epicure ouvert, les autres bientôt) |
| `gains.html` | Règles de commission, tableau Epicure, simulateur |
| `avantages.html` | Avantages, 3 niveaux, charte |
| `postuler.html` | Formulaire de candidature et FAQ |

## Modifier le contenu

Les pages sont générées par `scripts/build-pages.mjs`, qui contient le cadre commun et le texte de chaque page. Après une modification :

```bash
node scripts/build-pages.mjs
```

- `src/site.css` : copie du style de unusuall.online (la recopier depuis le site si son style évolue).
- `src/ambassadeurs.css` : les éléments propres à la plateforme.
- `assets/css/app.css` : fichier final, généré par `node scripts/build-css.mjs` (règles inutilisées retirées, compressé). Ne pas le modifier à la main.
- `assets/js/app.js` : thème, horloge, dock, apparitions, simulateur et formulaire.
- Après une modification des pages ou de `src/`, relancer `node scripts/build-css.mjs` (le nettoyage dépend des classes utilisées dans les pages), puis augmenter `V` dans `scripts/build-pages.mjs` et régénérer les pages.

**Ajouter un produit** : dans `scripts/build-pages.mjs`, passer sa carte de « Bientôt » à « Ouvert » (pages Programme et Produits), ajouter son tableau dans Gains, et activer sa case dans le formulaire de Postuler.

## Formulaires et alertes

Les candidatures sont enregistrées dans Firestore (voir « Comptes »). Le Worker envoie ensuite, via Resend, une alerte à l'équipe (`contactunusuall@gmail.com`, modifiable avec la variable `TEAM_EMAIL`) et l'accusé de réception au candidat.

Les formulaires de unusuall.online (contact, studio, bêta OMI, liste SOFIA) passent par la route `/contact` : message enregistré dans Firestore (`contactMessages`), puis alerte à la même adresse ; « Répondre » écrit à l'expéditeur. Protections contre les robots : origine du site et envoi JSON exigés, champ piège, délai minimal, un envoi par minute et par adresse, 5 messages par jour et par visiteur, 30 messages par jour au total (le quota Resend est partagé avec les e-mails de compte). Aucun e-mail n'est envoyé à l'adresse saisie.

**Autres limites par visiteur** : « mot de passe oublié » 10 demandes par jour ; rafales limitées par Cloudflare (`[[ratelimits]]` dans `worker/wrangler.toml`) sur `/contact`, `/reset-password`, `/search` et `/directory`. `/search` et `/directory` gardent les fiches en mémoire 5 minutes : une validation ou une suspension peut mettre ce délai à apparaître. Les compteurs quotidiens sont dans `visitorQuota` et `contactQuota` (jour UTC ; les anciens documents peuvent être supprimés).

**Turnstile (facultatif, contre les robots répartis sur plusieurs adresses)** : créer un widget dans Cloudflare → Turnstile pour `unusuall.online`, l'ajouter d'abord aux 4 formulaires du site (et autoriser `https://challenges.cloudflare.com` dans la CSP de son `.htaccess`), puis seulement définir le secret : `npx wrangler secret put TURNSTILE_SECRET`. Tant que ce secret n'existe pas, le Worker n'exige rien.

## Relances

Un compte créé sans candidature reçoit une relance 7 jours après l'inscription, puis une dernière à 14 jours (tâche planifiée du Worker, déclarée dans `worker/wrangler.toml`). Jamais relancés : les administrateurs, les comptes désactivés, les adresses de `REMINDER_SKIP`, les personnes ayant déjà postulé et les comptes de plus de 30 jours jamais relancés.

**Demande d'arrêt** : dans la console Firebase → Firestore → collection `reminderLog`, document portant l'UID du compte (le créer s'il n'existe pas), ajouter le champ booléen `stop` = `true`.

## Mise en ligne (GitHub Pages)

1. Dans le dépôt GitHub : **Settings → Pages → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`.
2. **Custom domain** : `ambassadeurs.unusuall.online` (déjà dans le fichier `CNAME`).
3. Chez LWS, zone DNS de `unusuall.online` : ajouter un **CNAME** nommé `ambassadeurs` pointant vers `<compte-github>.github.io.`
4. Une fois le DNS actif, cocher **Enforce HTTPS**.

## Comptes (Firebase)

Projet Firebase : `unusuall-ambassadeurs` (formule gratuite Spark), base Firestore en `europe-west1`.

- `connexion.html` : connexion, création de compte (e-mail et mot de passe), mot de passe oublié.
- `espace.html` : candidature, puis statut ; une fois validé, code ambassadeur, clients, gains et versements.
- `assets/js/dashboard.js` : dans `admin.html`, rubriques « Aujourd’hui » (liste « À faire » : candidatures à traiter, attestations à envoyer, e-mails en échec, villes mal écrites ; chiffres cliquables ; dernières activités), « Statistiques » (parcours des inscrits, relances, clics par jour, activité sur 30 jours, heures d’envoi, délais, villes, profils), liste « Tous les comptes » (export CSV) et fiche d’une personne, ouverte depuis son nom (message WhatsApp ou e-mail préparé que l’admin envoie lui-même, actions, historique). Heures du Bénin. Les comptes et les clics viennent du Worker (actions `listAccounts` et `listClicks`, réservées aux administrateurs, sans aucune donnée de mot de passe) : après une modification de `worker/`, le publier avec `npx wrangler deploy` depuis ce dossier. Les clics sont comptés jour par jour dans la collection `clickDays`, depuis la publication de cette version.
- `admin.html` (non référencée) : valider ou refuser les candidatures, attribuer les codes, ajouter les clients, compter les mois payés, enregistrer les versements ; « Réglages » puis « E-mails envoyés » liste les envois notés par le Worker (collection `emailLog`, lue uniquement via le Worker).
- `assets/js/account.js` : tout le code des comptes. Firebase n'est chargé que sur ces trois pages.
- `firestore.rules` : règles de sécurité, à recopier dans la console (Firestore → Règles → Publier) après toute modification.
- `assets/js/formation.js` : les 5 modules affichés dans « Mon espace » aux ambassadeurs validés ; chacun s'ouvre en plein écran (quelques écrans à lire, puis 3 questions une par une). Un module est réussi avec 2 bonnes réponses sur 3 ; le meilleur score est gardé dans `ambassadors/{uid}.formation` et l'admin voit « x/5 » dans « Personnes » puis « Suivi des liens » et, dans « Formation », la liste de ceux qui ont terminé (e-mails à copier, export CSV). L'attestation annoncée par e-mail n'est pas envoyée par le site : l'équipe l'envoie. Le quiz est corrigé dans le navigateur : il ne vaut pas examen. Vidéo d'un module : renseigner son champ `video`.

Gains annoncés (site, règlement, e-mail de bienvenue) : la 1re année de chaque restaurant, soit 30 % du 1er mois puis 10 % de chaque mois payé jusqu'au 12e ; rien sur le 2e mois, offert au client à son inscription.

**Le calcul du serveur n'est pas limité à un an** : au-delà du 12e mois, il crée encore des commissions (30 % à chaque anniversaire — 13e, 25e mois… —, 10 % les autres mois). Choix du 8 décembre 2026 : seuls les textes ont changé.

Ces valeurs se changent dans `admin.html`, onglet « Réglages » (elles s'appliquent aux prochains paiements). La page Gains, le règlement et le simulateur ne suivent pas ce réglage : les modifier aussi.

**Donner l'accès administrateur** : créer un compte sur la plateforme, puis dans la console Firebase → Firestore → créer la collection `admins` avec un document dont l'identifiant est l'UID du compte (visible dans Authentication → Utilisateurs). Aucun champ n'est nécessaire.
