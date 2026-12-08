/* UNUSUALL Ambassadeurs — formation : 5 modules dans « Mon espace ».
   Chargé par account.js pour les ambassadeurs validés. Chaque module s'ouvre en
   plein écran : quelques écrans à lire, puis 3 questions une par une.
   Vidéo d'un module : renseigner son champ « video » avec le lien YouTube.
   Résultats : meilleur score par module (0 à 3) dans ambassadors/{uid}.formation.
   Le quiz est corrigé dans le navigateur : c'est un outil de formation, pas un examen.
   Classes CSS écrites en entier : le nettoyage du CSS ne garde que ce qu'il lit. */

export const PASS = 2; // bonnes réponses sur 3 pour réussir un module

/* ───────── Petits blocs visuels ───────── */
const ICONS = {
  cup: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v3M10 2v3M14 2v3"/>',
  pin: '<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.4 7.9 8 9 4.6-1.1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11L21 7H6.5"/>',
  book: '<path d="M5 4h13v16H7a2 2 0 0 1-2-2z"/><path d="M5 17a2 2 0 0 1 2-2h11M9 8h5"/>',
  bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  scale: '<path d="M12 4v16M5 7h14M8 20h8"/><path d="m5 7-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3 6"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  alert: '<path d="M12 4 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5v.01"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 6 3.5-6 3.5z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* Étapes numérotées, reliées par un trait. « debut » : numéro déjà atteint à l'écran précédent. */
const flow = (items, debut = 0) => `<ol class="amb-flow" style="counter-reset: etape ${debut}">${items.map(([titre, texte, bulle]) => `
  <li><div><b>${titre}</b>${texte ? `<span>${texte}</span>` : ''}${bulle ? `<q class="amb-bubble">${bulle}</q>` : ''}</div></li>`).join('')}</ol>`;
/* Cartes avec pictogramme. */
const cards = (items) => `<ul class="amb-cards">${items.map(([ico, titre, texte]) => `
  <li><i>${svg(ico)}</i><div><b>${titre}</b>${texte ? `<span>${texte}</span>` : ''}</div></li>`).join('')}</ul>`;
const marks = (items, bon = true) => `<ul class="${bon ? 'amb-marks' : 'amb-marks amb-marks--no'}">${items.map((t) => `<li>${svg(bon ? 'check' : 'cross')}<span>${t}</span></li>`).join('')}</ul>`;
const flips = (items) => `<p class="amb-hint">Le gérant peut vous dire les phrases ci-dessous. Touchez une phrase pour lire la réponse à donner.</p>
  ${items.map(([q, r]) => `<details class="amb-flip"><summary>${q}</summary><p>${r}</p></details>`).join('')}`;
const lead = (texte) => `<p class="amb-big">${texte}</p>`;
const note = (texte) => `<p class="amb-note">${texte}</p>`;

/* Les montants (27 900 FCFA, 30 %) ne se coupent pas en fin de ligne. */
const insecable = (texte) => texte.replace(/(\d) (?=\d{3}|%|FCFA)/g, `$1${String.fromCharCode(160)}`);

/* ───────── Les 5 modules ─────────
   Écrire des phrases complètes et simples, et expliquer chaque mot nouveau. */
export const MODULES = [
  {
    id: 'm1', title: 'Comprendre Epicure', minutes: 15, icon: 'cup', video: '',
    goal: 'Savoir expliquer ce que fait Epicure et combien il coûte.',
    screens: [
      ['Les mots à connaître', `
        ${lead('Lisez d’abord ces mots. Vous les retrouverez dans toute la formation.')}
        ${cards([
          ['users', 'Le gérant', 'La personne qui dirige le restaurant. C’est parfois le propriétaire lui-même.'],
          ['cup', 'Votre client', 'Un restaurant qui s’inscrit sur Epicure grâce à vous.'],
          ['bill', 'L’abonnement', 'L’argent que le restaurant paie pour avoir le droit d’utiliser Epicure.'],
          ['box', 'La formule', 'Le type d’abonnement choisi. Il y en a trois : Standard, Premium et Ultra.'],
          ['award', 'La commission', 'L’argent que UNUSUALL vous verse quand votre client paie son abonnement.']
        ])}`],
      ['Les outils pour inscrire un restaurant', `
        ${lead('Vous avez trois moyens personnels. Ils sont tous en haut de la page « Mon espace ».')}
        ${cards([
          ['link', 'Votre lien', 'Une adresse internet qui n’appartient qu’à vous. Vous pouvez l’envoyer par WhatsApp.'],
          ['phone', 'Votre QR code', 'Un dessin carré. Quand le gérant le vise avec l’appareil photo de son téléphone, votre lien s’ouvre.'],
          ['book', 'Votre code ambassadeur', 'Une suite de lettres et de chiffres qui n’appartient qu’à vous.']
        ])}
        ${note('Un restaurant qui s’inscrit avec l’un de ces trois moyens est enregistré à votre nom.')}`],
      ['À quoi sert Epicure ?', `
        ${lead('Epicure est un logiciel qui aide les restaurants, les maquis, les bars et les fast-foods à gérer leur activité.')}
        <p class="amb-hint">Il répond à trois questions que se pose le gérant :</p>
        ${cards([
          ['bill', '« Combien me coûte chaque plat ? »', 'Epicure additionne le prix des ingrédients du plat.'],
          ['box', '« Que me reste-t-il en stock ? »', 'Le stock, ce sont les produits gardés en réserve : riz, poulet, huile, boissons…'],
          ['chart', '« Où part mon argent ? »', 'Epicure montre les produits qui ont disparu et ce qu’ils valaient.']
        ])}`],
      ['Comment on utilise Epicure', flow([
        ['Le restaurant note ses achats', 'Il écrit ce qu’il a acheté et à quel prix. Epicure sait alors ce qu’il y a en stock et ce que cela vaut.'],
        ['Il crée ses recettes', 'Pour chaque plat, il indique les ingrédients et les quantités. Epicure calcule ce que le plat coûte et propose un prix de vente.'],
        ['Il vend', 'Il touche le plat commandé sur l’écran. Epicure prépare la facture et retire lui-même les ingrédients du stock.'],
        ['Il compte ce qui reste', 'De temps en temps, il compte les produits réellement présents. Epicure montre ce qui manque et combien cela coûte.']
      ])],
      ['Les outils : le travail de chaque jour', cards([
        ['cart', 'La caisse', 'Elle sert à enregistrer les ventes et à faire les factures.'],
        ['box', 'Le stock', 'La liste des produits en réserve. Une alerte prévient quand un produit va manquer.'],
        ['book', 'Les fiches recettes', 'Elles donnent le coût de chaque plat et la marge. La marge est la différence entre le prix de vente et le coût du plat.'],
        ['scale', 'L’inventaire', 'Il sert à compter les produits présents et à signaler les produits périmés ou perdus.']
      ])],
      ['Les outils : pour surveiller', cards([
        ['chart', 'Le tableau de bord', 'Un écran qui résume les ventes, l’argent encaissé et les plus grosses pertes.'],
        ['alert', 'Le radar des écarts', 'Il compare ce qui devrait rester avec ce qui reste vraiment, et donne la valeur de ce qui manque.'],
        ['truck', 'Les fournisseurs', 'Les contacts des personnes qui vendent les produits au restaurant, avec leurs délais de livraison.'],
        ['users', 'Les accès de l’équipe', 'Chaque membre de l’équipe a son mot de passe et ne voit que ce qui concerne son travail. Epicure garde la trace de qui a fait quoi.']
      ])],
      ['Les trois formules', `
        ${lead('Les trois formules contiennent tous les outils de gestion. Elles changent selon le nombre d’utilisateurs et les services en plus.')}
        <p class="amb-hint">Un utilisateur est une personne qui se sert d’Epicure avec son propre mot de passe.</p>
        <ul class="amb-prices">
          <li><b>Standard</b><strong>27 900 FCFA</strong><span>par mois. 5 utilisateurs au maximum.</span></li>
          <li class="is-hot"><b>Premium</b><strong>45 900 FCFA</strong><span>par mois. 10 utilisateurs au maximum. L’Espace Client est inclus.</span></li>
          <li><b>Ultra</b><strong>79 900 FCFA</strong><span>par mois. Nombre d’utilisateurs sans limite. L’Espace Client est inclus, avec une aide prioritaire : l’équipe répond à ce client en premier.</span></li>
        </ul>`],
      ['Comment le restaurant paie', marks([
        'Un nouveau client paie le 1er mois. Le 2e mois est offert, il ne paie rien. À partir du 3e mois, il paie de nouveau.',
        'Il n’y a pas d’essai gratuit avant le premier paiement.',
        'Il n’y a pas d’engagement : le restaurant n’est pas obligé de rester un nombre minimum de mois.',
        'Il peut payer chaque mois. S’il paie trois mois en une fois, il a 5 % de réduction. S’il paie un an en une fois, il a 10 % de réduction.',
        'Il paie par Mobile Money ou par carte bancaire, avec le service de paiement FedaPay.',
        'Il peut changer de formule à tout moment.',
        'Il faut un abonnement pour chaque restaurant. Une personne qui a deux restaurants prend deux abonnements.'
      ])],
      ['L’Espace Client', `
        ${lead('C’est la vitrine du restaurant sur internet, à l’intérieur d’Epicure. Elle existe seulement avec les formules Premium et Ultra.')}
        ${cards([
          ['globe', 'Ce que les gens voient', 'Les photos, la description, les horaires, le menu avec les prix, la position sur la carte et le numéro WhatsApp.'],
          ['cart', 'Ce que les gens peuvent faire', 'Commander à manger sur place ou se faire livrer.']
        ])}`],
      ['Appareils et internet', `
        ${cards([
          ['phone', 'Les appareils', 'Epicure fonctionne sur téléphone, tablette et ordinateur, en français ou en anglais.'],
          ['wifi', 'Pour se connecter', 'Il faut internet pour entrer dans son compte, car le mot de passe et l’abonnement sont vérifiés en ligne.'],
          ['check', 'Après la connexion', 'Une fois dans son compte, on peut continuer à travailler même si internet coupe.']
        ])}
        ${note('Il faut internet pour que les informations soient partagées entre les appareils, et pour recevoir des commandes en ligne.')}`]
    ],
    quiz: [
      { q: 'Un serveur enregistre la vente d’un plat dans Epicure. Que se passe-t-il pour le stock ?', options: ['Le gérant doit retirer les ingrédients à la main', 'Epicure retire lui-même les ingrédients du stock', 'Le stock ne change qu’à la fin du mois'], answer: 1 },
      { q: 'Un restaurant veut l’Espace Client. Quelle est la formule la moins chère qui le contient ?', options: ['La formule Standard', 'La formule Premium', 'La formule Ultra'], answer: 1 },
      { q: 'Dans quel cas faut-il obligatoirement avoir internet ?', options: ['Pour entrer dans son compte avec son mot de passe', 'Pour enregistrer une vente quand on est déjà dans son compte', 'Pour regarder le stock quand on est déjà dans son compte'], answer: 0 }
    ]
  },
  {
    id: 'm2', title: 'Trouver les bons restaurants', minutes: 10, icon: 'pin', video: '',
    goal: 'Savoir qui aller voir, à quel moment et quoi vérifier.',
    screens: [
      ['Quels restaurants choisir ?', `
        ${lead('Commencez par les restaurants que vous connaissez. Epicure est surtout utile si le gérant a des problèmes de stock ou d’argent.')}
        <p class="amb-hint">Voici les signes à repérer. Un seul signe suffit pour aller parler au gérant.</p>
        ${marks([
          'Le restaurant vend beaucoup de plats ou de boissons : il a donc beaucoup de produits à surveiller.',
          'Il y a plusieurs employés et le gérant n’est pas toujours sur place.',
          'Des produits manquent souvent. Par exemple, on vous répond : « il n’y a plus de poulet ».',
          'Les comptes sont écrits dans un cahier, ou ne sont pas écrits du tout.',
          'Une personne peut décider de prendre un abonnement et sait se servir d’un téléphone.'
        ])}`],
      ['Où, quand et à qui parler', cards([
        ['pin', 'Où chercher ?', 'Dans votre quartier, dans les endroits où vous mangez, et grâce aux contacts de votre famille et de vos amis.'],
        ['clock', 'Quand passer ?', 'Quand il y a peu de clients, par exemple au milieu de la matinée ou de l’après-midi. Évitez l’heure des repas.'],
        ['users', 'À qui parler ?', 'Au propriétaire ou au gérant. Si vous voyez seulement un serveur, demandez-lui quand le gérant sera là.']
      ])],
      ['À vérifier avant de commencer', `
        ${lead('Posez cette question dès le début : « Utilisez-vous déjà Epicure ? »')}
        ${marks([
          'Un restaurant inscrit sur Epicure avant votre visite ne peut pas être enregistré à votre nom.',
          'Si un autre ambassadeur a enregistré ce restaurant avant vous, il reste son client.',
          'Si vous inscrivez votre propre restaurant, l’inscription est vérifiée et peut ne vous donner aucune commission.'
        ], false)}
        ${cards([['book', 'Prenez des notes', 'Après chaque visite, écrivez le nom du restaurant, le nom de la personne rencontrée, son problème principal et la date où vous allez revenir.']])}`],
      ['Quelle formule proposer ?', `
        ${lead('Demandez au gérant combien de personnes vont se servir d’Epicure, et s’il veut une vitrine sur internet.')}
        <ul class="amb-match">
          <li><span>5 personnes au maximum, et pas besoin de vitrine sur internet</span><b>Standard</b></li>
          <li><span>De 6 à 10 personnes, ou une vitrine sur internet avec 10 personnes au maximum</span><b>Premium</b></li>
          <li><span>Plus de 10 personnes, ou besoin d’une aide prioritaire</span><b>Ultra</b></li>
        </ul>
        ${note('Proposez la formule qui correspond au besoin du restaurant, et non la plus chère.')}`]
    ],
    quiz: [
      { q: 'Quel est le meilleur moment pour votre première visite ?', options: ['À midi, quand la salle est pleine', 'Quand il y a peu de clients dans la salle', 'N’importe quand, cela ne change rien'], answer: 1 },
      { q: 'Le gérant vous dit que son restaurant utilise déjà Epicure. Que faites-vous ?', options: ['Vous lui demandez de s’inscrire une deuxième fois avec votre lien', 'Vous créez un deuxième compte pour son restaurant', 'Vous le remerciez : ce restaurant ne peut pas être enregistré à votre nom'], answer: 2 },
      { q: 'Dans un maquis, 4 personnes vont utiliser Epicure. Le gérant ne veut pas de vitrine sur internet. Quelle formule proposez-vous ?', options: ['La formule Standard', 'La formule Premium', 'La formule Ultra'], answer: 0 }
    ]
  },
  {
    id: 'm3', title: 'Présenter Epicure à un gérant', minutes: 20, icon: 'phone', video: '',
    goal: 'Savoir mener une visite, du bonjour jusqu’à l’inscription.',
    screens: [
      ['Avant d’entrer dans le restaurant', `
        ${lead('Préparez votre téléphone avant la visite.')}
        ${cards([
          ['globe', 'La page officielle d’Epicure', 'Ouvrez <a href="https://unusuall.online/epicure.html" target="_blank" rel="noopener">unusuall.online/epicure.html</a>. Vous la montrerez au gérant.'],
          ['link', 'Votre lien et votre QR code', 'Ils sont en haut de la page « Mon espace ».'],
          ['play', 'La vidéo de démonstration', 'Elle n’est pas encore disponible. En attendant, utilisez la page officielle.']
        ])}
        ${note('Vous n’avez pas de compte Epicure pour faire une démonstration. Ne promettez pas d’en faire une vous-même.')}`],
      ['La visite : saluer et écouter', `
        ${lead('La visite dure environ 10 minutes. Faites d’abord parler le gérant.')}
        ${flow([
          ['Présentez-vous', 'Dites par exemple :', 'Bonjour, je suis ambassadeur UNUSUALL. Je ne suis pas salarié de l’entreprise. Je fais connaître Epicure, un logiciel de gestion pour les restaurants.'],
          ['Posez des questions', 'Posez une question à la fois et écoutez la réponse jusqu’au bout.', 'Savez-vous combien vous coûte le plat que vous vendez le plus ? Vous arrive-t-il de manquer d’un produit ? Comment suivez-vous votre stock ?']
        ])}`],
      ['La visite : montrer et proposer', flow([
        ['Montrez Epicure', 'Sur la page officielle, montrez les quatre étapes : noter les achats, créer les recettes, vendre, compter. Prenez comme exemple un plat de son menu.'],
        ['Annoncez le prix', 'Donnez le prix de la formule adaptée. Précisez que le 2e mois est offert et qu’il n’y a pas d’engagement.'],
        ['Proposez l’inscription', 'Dites par exemple :', 'Voulez-vous que nous créions votre compte ensemble maintenant ?']
      ], 2)],
      ['L’inscription, étape par étape', `
        ${flow([
          ['Il utilise votre lien', 'Le gérant s’inscrit avec votre lien, votre QR code ou votre code ambassadeur. Sans l’un des trois, le restaurant n’est pas à votre nom et vous ne touchez rien.'],
          ['Il écrit lui-même ses informations', 'Il choisit son mot de passe lui-même. Ne lui demandez jamais ce mot de passe.'],
          ['Il paie dans Epicure', 'Il paie directement dans Epicure. Vous ne recevez jamais son argent, même pour lui rendre service.']
        ])}`],
      ['S’il n’est pas prêt', `
        ${lead('C’est normal. Un gérant ne décide pas toujours le premier jour.')}
        ${cards([
          ['chat', 'Laissez-lui votre lien', 'Demandez-lui d’abord son accord, puis envoyez votre lien par WhatsApp.'],
          ['clock', 'Fixez un rendez-vous', 'Convenez d’un jour précis pour revenir, et notez-le.']
        ])}`]
    ],
    quiz: [
      { q: 'Vous venez de vous présenter au gérant. Que faites-vous ensuite ?', options: ['Vous annoncez le prix', 'Vous posez des questions sur le travail du restaurant', 'Vous citez tous les outils d’Epicure'], answer: 1 },
      { q: 'Que faut-il pour que le restaurant soit enregistré à votre nom ?', options: ['Il s’inscrit avec votre lien, votre QR code ou votre code ambassadeur', 'Le gérant vous dit qu’il est d’accord', 'Le gérant vous remet l’argent de l’abonnement'], answer: 0 },
      { q: 'Le gérant veut vous donner l’argent de l’abonnement en espèces. Que faites-vous ?', options: ['Vous prenez l’argent et vous payez à sa place', 'Vous refusez et vous expliquez qu’il paie directement dans Epicure', 'Vous prenez la moitié et il paie le reste dans Epicure'], answer: 1 }
    ]
  },
  {
    id: 'm4', title: 'Répondre aux hésitations', minutes: 15, icon: 'chat', video: '',
    goal: 'Savoir répondre au gérant sans rien inventer.',
    screens: [
      ['La méthode en 4 étapes', `
        ${lead('Une « objection » est une raison que donne le gérant pour ne pas s’abonner. Elle montre souvent qu’il lui manque une information.')}
        ${flow([
          ['Écoutez', 'Laissez le gérant finir sa phrase. Ne le coupez pas.'],
          ['Répétez avec vos mots', 'Dites par exemple : « Si je comprends bien, le prix vous inquiète. »'],
          ['Répondez avec une information vraie', 'Utilisez seulement ce que vous avez appris dans cette formation.'],
          ['Posez une question', 'Elle permet de continuer la discussion.']
        ])}
        ${note('Si vous ne connaissez pas la réponse, dites : « Je vérifie et je reviens vers vous. »')}`],
      ['Sur le prix et les habitudes', flips([
        ['« C’est trop cher. »', 'La formule Standard coûte 27 900 FCFA par mois, soit environ 930 FCFA par jour. À votre avis, combien perdez-vous en une journée ?'],
        ['« Mon cahier me suffit. »', 'Votre cahier vous dit-il quels produits manquent et combien ils valent ? Epicure fait ce calcul.'],
        ['« Je ne suis pas à l’aise avec l’informatique. »', 'À la première connexion, une visite guidée explique chaque écran. Si vous êtes bloqué, l’équipe vous répond.'],
        ['« Je n’ai pas le temps. »', 'Au début, il faut prendre du temps pour entrer vos produits et vos recettes. Ensuite, il suffit de toucher le plat pour enregistrer une vente.'],
        ['« Je veux essayer gratuitement. »', 'Il n’y a pas d’essai gratuit. Vous payez le 1er mois, le 2e mois est offert, et vous n’êtes pas obligé de continuer.']
      ])],
      ['Sur la confiance', flips([
        ['« Chez moi, internet coupe souvent. »', 'Il vous faut internet pour entrer dans votre compte. Ensuite, vous pouvez continuer à travailler même si internet coupe.'],
        ['« Mes chiffres seront-ils protégés ? »', 'Chaque personne a son mot de passe et voit seulement ce qui concerne son travail. Vous pouvez aussi récupérer une copie de vos données.'],
        ['« Mes employés vont faire n’importe quoi. »', 'Chaque employé a un accès limité à son travail. Epicure garde la trace de qui a fait quoi.'],
        ['« Et si je veux arrêter ? »', 'Il n’y a pas d’engagement : vous n’êtes pas obligé de rester un nombre minimum de mois.'],
        ['« Je vais réfléchir. »', 'Bien sûr. Qu’est-ce qui vous fait hésiter ? Quel jour puis-je repasser ?']
      ])],
      ['Ce qu’il ne faut jamais promettre', `
        ${marks([
          'Une réduction qui n’existe pas.',
          'Une somme d’argent que le restaurant va gagner ou économiser.',
          'Une fonction d’Epicure que vous n’avez vue ni dans cette formation ni sur la page officielle.',
          'Une date ou un délai au nom de l’équipe UNUSUALL.'
        ], false)}
        ${cards([['chat', 'Vous avez une question ?', 'Écrivez à <a href="mailto:services@unusuall.online">services@unusuall.online</a>. Quand vous avez la réponse, revenez voir le gérant.']])}`]
    ],
    quiz: [
      { q: 'Le gérant demande si Epicure peut faire une certaine chose. Vous ne le savez pas. Que répondez-vous ?', options: ['« Oui, bien sûr. »', '« Je vérifie et je reviens vers vous. »', '« Ce sera ajouté la semaine prochaine. »'], answer: 1 },
      { q: 'Le gérant dit : « C’est trop cher. » Quelle réponse avez-vous le droit de donner ?', options: ['« Je vous fais une réduction spéciale. »', '« Avec Epicure, vous gagnerez le double, c’est garanti. »', '« Standard coûte environ 930 FCFA par jour. Combien vous coûtent vos pertes ? »'], answer: 2 },
      { q: 'Le gérant veut essayer Epicure gratuitement avant de payer. Que répondez-vous ?', options: ['« Il n’y a pas d’essai gratuit : vous payez le 1er mois, et le 2e est offert. »', '« Oui, vous avez une semaine gratuite. »', '« Oui, je vous offre le premier mois. »'], answer: 0 }
    ]
  },
  {
    id: 'm5', title: 'Vos gains et les règles', minutes: 10, icon: 'shield', video: '',
    goal: 'Savoir ce que vous gagnez, quand vous êtes payé et ce qui est interdit.',
    screens: [
      ['Ce que vous gagnez', `
        ${lead('Vous recevez une commission quand votre client paie son abonnement.')}
        <ul class="amb-rates">
          <li><strong>30 %</strong><span>du premier mois payé par le client</span></li>
          <li><strong>10 %</strong><span>de chaque mois payé ensuite</span></li>
          <li><strong>12</strong><span>premiers mois du client seulement</span></li>
        </ul>
        ${marks([
          'Le 2e mois est offert au client : vous ne recevez rien pour ce mois.',
          'Après les 12 premiers mois du client, il ne vous rapporte plus de commission.',
          'La commission est calculée sur l’argent que le client paie vraiment. S’il a une réduction, la commission est donc un peu plus petite.'
        ])}`],
      ['Exemple : un restaurant pendant un an', `
        ${lead('Voici ce que vous gagnez si le restaurant paie chaque mois, au prix normal, et reste abonné toute l’année.')}
        <ul class="amb-prices">
          <li><b>Standard</b><strong>36 270 FCFA</strong><span>8 370 FCFA pour le 1er mois, puis 2 790 FCFA par mois, du 3e au 12e mois.</span></li>
          <li class="is-hot"><b>Premium</b><strong>59 670 FCFA</strong><span>13 770 FCFA pour le 1er mois, puis 4 590 FCFA par mois, du 3e au 12e mois.</span></li>
          <li><b>Ultra</b><strong>103 870 FCFA</strong><span>23 970 FCFA pour le 1er mois, puis 7 990 FCFA par mois, du 3e au 12e mois.</span></li>
        </ul>`],
      ['Quand vous recevez l’argent', `
        ${lead('Prenons un client qui paie le 10 janvier.')}
        ${flow([
          ['10 janvier : le client paie', 'La commission apparaît dans « Mon espace ».'],
          ['17 janvier : la commission est validée', 'La validation a lieu 7 jours après le paiement.'],
          ['28 janvier : le compte du mois est fait', 'UNUSUALL additionne vos commissions validées.'],
          ['5 février : vous êtes payé', 'L’argent est envoyé par Mobile Money, sur le numéro de votre compte.']
        ])}
        ${note('Il n’y a pas de montant minimum. Les frais d’envoi sont payés par UNUSUALL.')}`],
      ['Si le client est remboursé ou arrête', cards([
        ['back', 'Le client est remboursé', 'La commission de ce paiement est annulée. Si vous l’avez déjà reçue, la somme est retirée de vos prochains paiements.'],
        ['cross', 'Le client arrête de payer', 'Vos commissions pour ce client s’arrêtent.'],
        ['check', 'Le client revient', 'Les commissions reprennent s’il prend de nouveau un abonnement.']
      ])],
      ['Ce qui est interdit', `
        ${marks([
          'Mentir sur les produits, inventer des fonctions ou annoncer de fausses réductions.',
          'Envoyer des messages en masse à des personnes qui n’ont rien demandé.',
          'Créer de faux clients.',
          'Payer à la place d’un client pour toucher une commission.',
          'Vous inscrire vous-même comme client.',
          'Dire que vous êtes salarié de UNUSUALL.',
          'Utiliser le nom ou les logos de UNUSUALL en dehors de ce programme.'
        ], false)}
        ${note('Un ambassadeur qui ne respecte pas les règles peut être suspendu ou retiré. En cas de fraude, ses commissions sont annulées.')}`],
      ['Votre statut et votre suivi', `
        ${cards([
          ['users', 'Vous êtes indépendant', 'Vous n’êtes pas salarié de UNUSUALL. Vous choisissez vos horaires. Vous déclarez vos revenus si la loi de votre pays le demande.'],
          ['chart', 'Dans « Mon espace »', 'Vous voyez les clics sur votre lien, les restaurants inscrits et abonnés, et vos commissions.'],
          ['award', 'Les niveaux', 'Avec 5 clients actifs, vous devenez « Confirmé » et recevez une formation avancée. Avec 15 clients actifs, vous devenez « Élite ».']
        ])}
        ${note('Un client actif est un restaurant qui paie toujours son abonnement. Toutes les règles sont dans le <a href="reglement.html">règlement</a> : en cas de doute, c’est lui qui compte.')}`]
    ],
    quiz: [
      { q: 'Un restaurant paie la formule Premium le 10 janvier. Quand recevez-vous votre commission ?', options: ['Le 10 janvier, le jour même', 'Le 5 février', 'Le 5 avril'], answer: 1 },
      { q: 'Pendant combien de temps un client vous rapporte-t-il des commissions ?', options: ['Pendant ses 3 premiers mois', 'Pendant ses 12 premiers mois', 'Tant qu’il paie, sans limite de temps'], answer: 1 },
      { q: 'Laquelle de ces actions est interdite ?', options: ['Payer l’abonnement à la place d’un restaurant', 'Envoyer votre lien à un gérant qui est d’accord', 'Imprimer votre QR code'], answer: 0 }
    ]
  }
];

const score = (scores, m) => Number(scores?.[m.id]) || 0;
export const passedCount = (scores) => MODULES.filter((m) => score(scores, m) >= PASS).length;
const MINUTES = MODULES.reduce((t, m) => t + m.minutes, 0);

/* ───────── Affichage ───────── */
/* Affiche la formation dans « host ». save(id, note) enregistre un meilleur score
   et renvoie une promesse (rejetée si l'écriture est refusée). */
export function mountTraining(host, { scores = {}, save }) {
  const best = { ...scores };
  const nextIndex = () => MODULES.findIndex((m) => score(best, m) < PASS); // -1 : tout est réussi

  host.innerHTML = `
    <h2>Votre formation</h2>
    <div class="amb-learn">
      <div class="amb-ring"><b></b><span>réussis</span></div>
      <div class="amb-learn__txt"><strong></strong><span></span></div>
      <button type="button" class="btn amb-learn__go"></button>
    </div>
    <ol class="amb-path"></ol>
    <dialog class="amb-player" aria-label="Module de formation">
      <div class="amb-player__frame">
        <header>
          <button type="button" class="amb-player__close" aria-label="Fermer">${svg('cross')}</button>
          <div><small></small><progress max="100" value="0" aria-label="Avancement du module"></progress></div>
        </header>
        <div class="amb-player__body"></div>
        <footer>
          <button type="button" class="btn btn--ghost amb-player__prev">${svg('back')}<span>Retour</span></button>
          <button type="button" class="btn btn--primary amb-player__next"></button>
        </footer>
      </div>
    </dialog>`;

  const $ = (s) => host.querySelector(s);
  const dialog = $('.amb-player'), body = $('.amb-player__body');
  const prev = $('.amb-player__prev'), next = $('.amb-player__next');

  /* Accueil : anneau de progression, prochain module et parcours. */
  function drawHome() {
    const done = passedCount(best), i = nextIndex();
    const ring = $('.amb-ring');
    ring.style.setProperty('--part', `${(done / MODULES.length) * 100}%`);
    ring.querySelector('b').textContent = `${done}/${MODULES.length}`;
    $('.amb-learn__txt strong').textContent = i < 0 ? 'Bravo, formation réussie !' : done ? `Continuez avec le module ${i + 1}` : 'Apprenez à présenter Epicure à un restaurant';
    $('.amb-learn__txt span').textContent = i < 0
      ? 'Vous allez recevoir votre attestation de suivi de formation par e-mail.'
      : done
        ? `« ${MODULES[i].title} », environ ${MODULES[i].minutes} minutes. Vos modules réussis sont enregistrés.`
        : `Il y a ${MODULES.length} modules, environ ${MINUTES} minutes en tout. Pour réussir un module, il faut au moins ${PASS} bonnes réponses sur 3.`;
    $('.amb-learn__go').textContent = i < 0 ? 'Revoir les modules' : done ? 'Continuer' : 'Commencer';

    $('.amb-path').innerHTML = MODULES.map((m, k) => {
      const ok = score(best, m) >= PASS;
      const state = ok ? 'amb-tile is-passed' : k === i ? 'amb-tile is-next' : 'amb-tile';
      return `<li><button type="button" class="${state}" data-open="${k}">
        <i>${svg(ok ? 'check' : m.icon)}</i>
        <span class="amb-tile__txt"><small>Module ${k + 1} · ${m.minutes} minutes</small><b>${m.title}</b><em>${m.goal}</em></span>
        <span class="amb-tile__state">${ok ? `${score(best, m)}/3` : k === i ? 'À faire' : svg('arrow')}</span>
      </button></li>`;
    }).join('') + `<li class="${i < 0 ? 'amb-goal is-passed' : 'amb-goal'}"><i>${svg('award')}</i><span><b>Votre attestation</b><em>${i < 0 ? 'Vous allez la recevoir par e-mail.' : 'Vous la recevrez par e-mail quand vous aurez réussi les 5 modules.'}</em></span></li>`;
  }

  /* Lecteur : écrans de la fiche, puis une question par écran, puis le résultat. */
  let index = 0, step = 0, answers = [], failed = false;
  const mod = () => MODULES[index];
  const total = () => mod().screens.length + mod().quiz.length;
  const rightCount = () => mod().quiz.filter((q, n) => answers[n] === q.answer).length;

  function open(k) {
    index = k; step = 0; answers = []; failed = false;
    draw();
    if (!dialog.open) dialog.showModal();
    body.focus();
  }

  function draw() {
    const m = mod(), screens = m.screens.length, end = step === total();
    const quizN = step - screens;
    $('.amb-player header small').textContent = `Module ${index + 1} · ${m.title}`;
    $('.amb-player progress').value = (step / total()) * 100;
    prev.hidden = step === 0 || end;

    if (step < screens) {
      const [title, html] = m.screens[step];
      body.innerHTML = `<div class="amb-screen">
        <span class="amb-screen__ico">${svg(m.icon)}</span>
        <h3>${title}</h3>${insecable(html)}
        ${step === 0 && m.video ? `<p><a class="btn btn--ghost" href="${m.video}" target="_blank" rel="noopener">Voir la vidéo ↗</a></p>` : ''}
      </div>`;
      setNext(step === screens - 1 ? 'Commencer le quiz' : 'Continuer');
    } else if (!end) {
      const item = m.quiz[quizN], given = answers[quizN], answered = given !== undefined;
      body.innerHTML = `<div class="amb-screen">
        <span class="amb-tag">Question ${quizN + 1} sur ${m.quiz.length}</span>
        <h3>${insecable(item.q)}</h3>
        <p class="amb-hint">Choisissez une seule réponse. Pour réussir le module, il faut au moins ${PASS} bonnes réponses sur ${m.quiz.length}.</p>
        <div class="amb-answers">${item.options.map((o, n) => {
          const cls = !answered || n !== given ? 'amb-answer' : n === item.answer ? 'amb-answer is-ok' : 'amb-answer is-ko';
          return `<button type="button" class="${cls}" data-answer="${n}" ${answered ? 'disabled' : ''}><i>${'ABC'[n]}</i><span>${insecable(o)}</span></button>`;
        }).join('')}</div>
        <p class="amb-verdict" role="status">${!answered ? 'Touchez la réponse que vous choisissez.' : given === item.answer ? 'Bonne réponse !' : 'Ce n’est pas la bonne réponse.'}</p>
      </div>`;
      setNext(quizN === m.quiz.length - 1 ? 'Voir mon résultat' : 'Question suivante', !answered);
    } else drawEnd();
    body.scrollTop = 0;
  }

  function setNext(label, disabled = false) {
    next.innerHTML = `<span>${label}</span>${svg('arrow')}`;
    next.disabled = disabled;
  }

  function drawEnd() {
    const m = mod(), good = rightCount(), won = good >= PASS, last = nextIndex() < 0;
    body.innerHTML = `<div class="${won ? 'amb-result is-won' : 'amb-result'}">
      <span class="amb-result__medal">${svg(won ? 'award' : 'book')}</span>
      <strong>${good}/${m.quiz.length}</strong>
      <h3>${!won ? 'Module pas encore réussi' : last ? 'Formation réussie !' : 'Module réussi !'}</h3>
      <p>${!won ? `Il faut au moins ${PASS} bonnes réponses sur ${m.quiz.length}. Relisez le module, puis refaites le quiz.` : last ? 'Vous avez réussi les 5 modules. Vous allez recevoir votre attestation de suivi de formation par e-mail.' : 'Votre résultat compte pour l’attestation. Vous pouvez passer au module suivant.'}</p>
      ${won && good < m.quiz.length ? `<ul class="amb-fix">${m.quiz.map((q, n) => (answers[n] === q.answer ? '' : `<li><span>${insecable(q.q)}</span><b>La bonne réponse : ${insecable(q.options[q.answer])}</b></li>`)).join('')}</ul>` : ''}
      ${failed ? '<p class="amb-warn" role="alert">Votre résultat n’a pas pu être enregistré. Vérifiez votre connexion internet, puis touchez « Réessayer l’enregistrement ».</p><button type="button" class="btn btn--ghost" data-save>Réessayer l’enregistrement</button>' : ''}
      <button type="button" class="amb-link-btn" data-again>${won ? 'Revoir ce module' : 'Relire le module'}</button>
    </div>`;
    setNext(!won ? 'Refaire le quiz' : last ? 'Terminer' : 'Module suivant');
  }

  /* Enregistre la note si elle améliore le meilleur score. */
  function keep() {
    const id = mod().id, good = rightCount(), before = best[id];
    failed = false;
    if (good <= score(best, mod())) return;
    best[id] = good;
    drawHome();
    Promise.resolve(save?.(id, good)).catch((ex) => {
      console.error('[formation]', ex);
      best[id] = before;
      failed = true;
      drawHome();
      if (step === total() && mod().id === id) drawEnd();
    });
  }

  next.addEventListener('click', () => {
    if (step < total()) {
      step += 1;
      if (step === total()) keep();
      return draw();
    }
    if (rightCount() < PASS) { step = mod().screens.length; answers = []; return draw(); }
    const i = nextIndex();
    if (i < 0) return dialog.close();
    open(i);
  });
  prev.addEventListener('click', () => { step -= 1; draw(); });
  body.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-answer]');
    if (choice) {
      answers[step - mod().screens.length] = Number(choice.dataset.answer);
      draw();
      return next.focus();
    }
    if (e.target.closest('[data-again]')) { step = 0; answers = []; return draw(); }
    if (e.target.closest('[data-save]')) { keep(); drawEnd(); }
  });
  $('.amb-player__close').addEventListener('click', () => dialog.close());
  $('.amb-path').addEventListener('click', (e) => {
    const tile = e.target.closest('[data-open]');
    if (tile) open(Number(tile.dataset.open));
  });
  $('.amb-learn__go').addEventListener('click', () => open(Math.max(0, nextIndex())));

  body.tabIndex = -1;
  drawHome();
}
