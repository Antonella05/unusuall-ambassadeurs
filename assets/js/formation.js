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

/* Étapes numérotées, reliées par un trait. */
const flow = (items) => `<ol class="amb-flow">${items.map(([titre, texte, bulle]) => `
  <li><div><b>${titre}</b>${texte ? `<span>${texte}</span>` : ''}${bulle ? `<q class="amb-bubble">${bulle}</q>` : ''}</div></li>`).join('')}</ol>`;
/* Cartes avec pictogramme. */
const cards = (items) => `<ul class="amb-cards">${items.map(([ico, titre, texte]) => `
  <li><i>${svg(ico)}</i><div><b>${titre}</b>${texte ? `<span>${texte}</span>` : ''}</div></li>`).join('')}</ul>`;
const tiles = (items) => `<ul class="amb-tools">${items.map(([ico, nom]) => `<li>${svg(ico)}<span>${nom}</span></li>`).join('')}</ul>`;
const marks = (items, bon = true) => `<ul class="${bon ? 'amb-marks' : 'amb-marks amb-marks--no'}">${items.map((t) => `<li>${svg(bon ? 'check' : 'cross')}<span>${t}</span></li>`).join('')}</ul>`;
const flips = (items) => `<p class="amb-hint">Touchez une phrase du gérant pour voir quoi répondre.</p>
  ${items.map(([q, r]) => `<details class="amb-flip"><summary>${q}</summary><p>${r}</p></details>`).join('')}`;
const note = (texte) => `<p class="amb-note">${texte}</p>`;

/* ───────── Les 5 modules ───────── */
export const MODULES = [
  {
    id: 'm1', title: 'Comprendre Epicure', minutes: 15, icon: 'cup', video: '',
    goal: 'Expliquer le produit et ses prix.',
    screens: [
      ['C’est quoi, Epicure ?', `
        <p class="amb-big">Un logiciel de gestion pour restaurants, maquis, bars et fast-foods.</p>
        ${cards([
          ['bill', 'Ce que coûte chaque plat'],
          ['box', 'Ce qui reste en stock'],
          ['chart', 'Où part l’argent']
        ])}`],
      ['Le principe, en 4 gestes', flow([
        ['Il note ses achats', 'Epicure connaît le stock et sa valeur.'],
        ['Il crée ses recettes', 'Epicure calcule le coût de chaque plat et propose un prix de vente.'],
        ['Il vend', 'Un clic par plat, la facture est faite et le stock baisse tout seul.'],
        ['Il compte ce qui reste', 'Epicure montre ce qui manque, et combien cela coûte.']
      ])],
      ['Les outils', tiles([
        ['chart', 'Tableau de bord'], ['alert', 'Stock avec alerte'], ['book', 'Fiches recettes'], ['cart', 'Caisse'],
        ['scale', 'Radar des écarts'], ['box', 'Inventaire'], ['truck', 'Fournisseurs'], ['users', 'Accès par rôle']
      ])],
      ['Les prix, par mois', `
        <ul class="amb-prices">
          <li><b>Standard</b><strong>27 900 F</strong><span>jusqu’à 5 utilisateurs</span></li>
          <li class="is-hot"><b>Premium</b><strong>45 900 F</strong><span>jusqu’à 10 utilisateurs<br>+ Espace Client</span></li>
          <li><b>Ultra</b><strong>79 900 F</strong><span>utilisateurs illimités<br>+ Espace Client et support prioritaire dédié</span></li>
        </ul>
        ${marks([
          'Le 1er mois est payé, le 2e est offert.',
          'Sans engagement. 5 % de réduction au trimestre, 10 % à l’année.',
          'Mobile Money ou carte bancaire, via FedaPay.',
          'Un abonnement par restaurant.'
        ])}`],
      ['Vitrine et internet', `
        ${cards([
          ['globe', 'L’Espace Client', 'La vitrine du restaurant dans Epicure : photos, menu, position sur la carte, commandes en salle ou en livraison, WhatsApp.'],
          ['phone', 'Partout', 'Téléphone, tablette ou ordinateur, en français ou en anglais.'],
          ['wifi', 'Internet', 'Il en faut pour se connecter : le mot de passe et l’abonnement sont vérifiés en ligne. Une fois la session ouverte, on continue même si la connexion coupe.']
        ])}
        ${note('La synchronisation et les commandes en ligne passent, elles, par internet.')}`]
    ],
    quiz: [
      { q: 'Que se passe-t-il quand un plat est vendu dans Epicure ?', options: ['Le gérant retire les ingrédients à la main', 'Les ingrédients sont retirés du stock tout seuls', 'Rien avant la fin du mois'], answer: 1 },
      { q: 'Quelle formule la moins chère inclut l’Espace Client ?', options: ['Standard', 'Premium', 'Ultra'], answer: 1 },
      { q: 'Dans quel cas Epicure a-t-il forcément besoin d’internet ?', options: ['Pour se connecter', 'Pour enregistrer une vente, session ouverte', 'Pour consulter le stock, session ouverte'], answer: 0 }
    ]
  },
  {
    id: 'm2', title: 'Trouver les bons restaurants', minutes: 10, icon: 'pin', video: '',
    goal: 'Choisir qui visiter, et quand.',
    screens: [
      ['Les signes d’un bon contact', `
        <p class="amb-big">Commencez par les restaurants que vous connaissez, où le gérant a un vrai problème de stock ou d’argent.</p>
        ${marks([
          'Beaucoup de plats ou de boissons, donc beaucoup de choses à suivre.',
          'Plusieurs employés, et un gérant qui n’est pas toujours sur place.',
          'Des ruptures : « il n’y a plus de poulet ».',
          'Les comptes sont tenus sur un cahier, ou pas du tout.',
          'Quelqu’un peut décider d’un abonnement et utiliser un téléphone.'
        ])}`],
      ['Où, quand, à qui ?', cards([
        ['pin', 'Où chercher', 'Votre quartier, les endroits où vous mangez, les contacts de votre famille et de vos amis.'],
        ['clock', 'Quand passer', 'En dehors du service. Le milieu de matinée ou d’après-midi convient souvent mieux que l’heure des repas.'],
        ['users', 'À qui parler', 'Au propriétaire ou au gérant. Au serveur, demandez seulement quand le trouver.']
      ])],
      ['Avant de vous déplacer', `
        ${marks([
          'Un restaurant déjà inscrit sur Epicure ne peut pas vous être attribué. Posez la question au début.',
          'Votre propre restaurant n’est pas un client : ces inscriptions sont vérifiées.'
        ], false)}
        ${cards([['book', 'Votre carnet', 'Pour chaque visite : le nom du lieu, la personne vue, ce qui la préoccupe et la date de retour.']])}`],
      ['Quelle formule proposer ?', `
        <ul class="amb-match">
          <li><span>5 personnes au plus à utiliser Epicure</span><b>Standard</b></li>
          <li><span>Jusqu’à 10 personnes, ou envie d’une vitrine en ligne</span><b>Premium</b></li>
          <li><span>Plus de 10 personnes, ou besoin d’un support prioritaire</span><b>Ultra</b></li>
        </ul>
        ${note('Proposez la formule qui suffit, pas la plus chère.')}`]
    ],
    quiz: [
      { q: 'Quel est le meilleur moment pour une première visite ?', options: ['Au coup de feu de midi', 'Quand la salle est calme', 'Peu importe'], answer: 1 },
      { q: 'Un restaurant utilise déjà Epicure. Que faites-vous ?', options: ['Vous lui demandez de se réinscrire avec votre lien', 'Vous créez un deuxième compte pour lui', 'Vous le remerciez : il ne peut pas vous être attribué'], answer: 2 },
      { q: 'Un maquis a 4 personnes qui utiliseront Epicure et ne veut pas de vitrine. Quelle formule proposer ?', options: ['Standard', 'Premium', 'Ultra'], answer: 0 }
    ]
  },
  {
    id: 'm3', title: 'Présenter et faire la démonstration', minutes: 20, icon: 'phone', video: '',
    goal: 'Mener une visite jusqu’à l’inscription.',
    screens: [
      ['Avant la visite', `
        <p class="amb-big">Faites parler le gérant d’abord, montrez ensuite, et terminez par l’inscription avec votre lien.</p>
        ${cards([
          ['play', 'La vidéo de démonstration', 'Sur YouTube, bientôt disponible. Vérifiez qu’elle se lance sur votre téléphone avant d’entrer.'],
          ['link', 'Votre lien et votre QR code', 'Disponibles en haut de « Mon espace ».']
        ])}`],
      ['La visite : écouter', flow([
        ['Se présenter', '', 'Je suis ambassadeur UNUSUALL. Je ne suis pas salarié, je fais connaître Epicure.'],
        ['Questionner', '', 'Savez-vous combien vous coûte votre plat le plus vendu ?'],
        ['Écouter encore', '', 'Vous arrive-t-il de manquer d’un produit ? Comment suivez-vous le stock ?']
      ])],
      ['La visite : montrer et conclure', `
        ${flow([
          ['Montrer', 'Lancez la vidéo et reliez ce qu’on y voit à un plat de son menu : achat, recette, vente, comptage.'],
          ['Annoncer le prix', 'La formule adaptée, le 2e mois offert, aucun engagement.'],
          ['Conclure', '', 'On crée votre compte ensemble maintenant ?']
        ])}
        ${note('Environ 10 minutes en tout.')}`],
      ['L’inscription, à ne pas rater', `
        ${marks([
          'Le restaurant s’inscrit avec votre lien, votre QR code ou votre code ambassadeur.',
          'C’est lui qui saisit ses informations et son mot de passe.',
          'Il paie directement dans Epicure. Vous n’encaissez jamais d’argent.'
        ])}
        ${cards([['chat', 'S’il n’est pas prêt', 'Laissez votre lien par WhatsApp, avec son accord, et fixez un jour de retour.']])}`]
    ],
    quiz: [
      { q: 'Par quoi commencer la visite ?', options: ['Par le prix', 'Par des questions sur son activité', 'Par la liste de toutes les fonctions'], answer: 1 },
      { q: 'Comment le restaurant vous est-il attribué ?', options: ['En s’inscrivant avec votre lien, QR code ou code', 'En vous disant oui', 'En vous remettant l’argent'], answer: 0 },
      { q: 'Le gérant veut vous payer en espèces. Que faites-vous ?', options: ['Vous prenez l’argent et payez pour lui', 'Vous refusez : il paie directement dans Epicure', 'Vous prenez la moitié'], answer: 1 }
    ]
  },
  {
    id: 'm4', title: 'Répondre aux objections', minutes: 15, icon: 'chat', video: '',
    goal: 'Répondre sans rien inventer.',
    screens: [
      ['La méthode', `
        <p class="amb-big">Une objection est une question : répondez avec un fait, et dites « je vérifie » quand vous ne savez pas.</p>
        ${flow([
          ['Écouter', 'Jusqu’au bout.'],
          ['Reformuler', 'Pour montrer que vous avez compris.'],
          ['Répondre', 'Avec un fait.'],
          ['Questionner', 'Pour avancer.']
        ])}`],
      ['Le prix et les habitudes', flips([
        ['« C’est trop cher. »', 'Standard revient à environ 930 FCFA par jour. À combien estimez-vous vos pertes sur une journée ?'],
        ['« Mon cahier me suffit. »', 'Votre cahier vous dit-il ce qui manque, et ce que cela vaut ? Epicure le calcule.'],
        ['« Je ne suis pas à l’aise avec l’informatique. »', 'Une visite guidée montre chaque écran à la première connexion, et l’équipe répond si vous bloquez.'],
        ['« Je n’ai pas le temps. »', 'La saisie du début demande un effort. Ensuite, une vente se note en un clic.'],
        ['« Je veux essayer gratuitement. »', 'Vous payez le 1er mois, le 2e est offert, et vous n’êtes pas engagé.']
      ])],
      ['La confiance', flips([
        ['« Ici, internet coupe. »', 'Il faut internet pour vous connecter. Une fois connecté, vous continuez à travailler même si la connexion coupe.'],
        ['« Mes chiffres seront-ils protégés ? »', 'Chacun a son mot de passe et ne voit que ce que son rôle permet. Vous pouvez exporter vos données.'],
        ['« Mes employés vont faire n’importe quoi. »', 'Chaque rôle a ses limites et un journal garde la trace de qui a fait quoi.'],
        ['« Et si je veux arrêter ? »', 'Il n’y a pas d’engagement.'],
        ['« Je vais réfléchir. »', 'Bien sûr. Qu’est-ce qui vous fait hésiter ? Quand puis-je repasser ?']
      ])],
      ['Ne promettez jamais', `
        ${marks([
          'Une réduction qui n’existe pas.',
          'Un gain d’argent chiffré.',
          'Une fonction absente des fiches et des vidéos.',
          'Un délai au nom de l’équipe.'
        ], false)}
        ${cards([['chat', 'Une question sans réponse ?', 'Écrivez à <a href="mailto:services@unusuall.online">services@unusuall.online</a>, puis revenez vers le gérant.']])}`]
    ],
    quiz: [
      { q: 'On vous demande une fonction que vous ne connaissez pas. Que répondez-vous ?', options: ['« Oui, bien sûr »', '« Je vérifie et je reviens vers vous »', '« Ce sera ajouté la semaine prochaine »'], answer: 1 },
      { q: '« C’est trop cher. » Quelle réponse est permise ?', options: ['« Je vous fais une remise spéciale »', '« Vous gagnerez le double, c’est garanti »', '« Standard revient à environ 930 FCFA par jour. Que vous coûtent vos pertes ? »'], answer: 2 },
      { q: 'Peut-on promettre un essai gratuit ?', options: ['Non : le 1er mois est payé, le 2e offert', 'Oui, d’une semaine', 'Oui, si le gérant insiste'], answer: 0 }
    ]
  },
  {
    id: 'm5', title: 'Règles et suivi', minutes: 10, icon: 'shield', video: '',
    goal: 'Éviter les fautes et suivre ses gains.',
    screens: [
      ['Ce que vous touchez', `
        <ul class="amb-rates">
          <li><strong>30 %</strong><span>du 1er mois payé par le client</span></li>
          <li><strong>10 %</strong><span>de chaque mois payé suivant</span></li>
          <li><strong>12</strong><span>premiers mois de chaque client</span></li>
        </ul>
        ${cards([['users', 'Votre statut', 'Indépendant, ni salarié ni agent. Vous déclarez vos revenus si la loi de votre pays le demande.']])}`],
      ['Par restaurant, la 1re année', `
        <ul class="amb-prices">
          <li><b>Standard</b><strong>36 270 F</strong><span>8 370 à la signature<br>puis 2 790 du 3e au 12e mois</span></li>
          <li class="is-hot"><b>Premium</b><strong>59 670 F</strong><span>13 770 à la signature<br>puis 4 590 du 3e au 12e mois</span></li>
          <li><b>Ultra</b><strong>103 870 F</strong><span>23 970 à la signature<br>puis 7 990 du 3e au 12e mois</span></li>
        </ul>
        ${note('Le 2e mois, offert au client, ne donne pas de commission. La commission est calculée sur la somme réellement encaissée, donc un peu moins en cas de remise trimestrielle ou annuelle.')}`],
      ['Quand vous êtes payé', `
        ${flow([
          ['Le client paie', ''],
          ['7 jours après', 'La commission est validée.'],
          ['Le 28 du mois', 'Les commissions validées sont arrêtées.'],
          ['Le 5 du mois suivant', 'Versement par Mobile Money, sans minimum ni frais pour vous.']
        ])}
        ${note('Client remboursé : la commission est annulée, ou déduite d’un prochain versement. S’il arrête de payer, elles s’arrêtent ; elles reprennent s’il se réabonne.')}`],
      ['Interdit', marks([
        'Mentir sur les produits, inventer des fonctions, annoncer de fausses réductions.',
        'Envoyer du spam, créer de faux clients, payer à la place d’un client.',
        'Vous inscrire vous-même comme client.',
        'Vous présenter comme salarié, ou utiliser le nom et les logos hors du programme.'
      ], false)],
      ['Votre suivi', `
        ${cards([
          ['chart', 'Dans « Mon espace »', 'Vos clics, vos restaurants inscrits et abonnés, vos commissions en attente, payables et versées.'],
          ['award', 'Les niveaux', 'Confirmé à 5 clients actifs, avec une formation avancée. Élite à 15 clients actifs.']
        ])}
        ${note('Le <a href="reglement.html">règlement complet</a> fait foi.')}`]
    ],
    quiz: [
      { q: 'Un restaurant paie sa formule Premium le 10 janvier. Quand la commission est-elle versée ?', options: ['Le jour même', 'Le 5 février', 'Le 5 avril'], answer: 1 },
      { q: 'Pendant combien de mois un client vous rapporte-t-il des commissions ?', options: ['Ses 3 premiers mois', 'Ses 12 premiers mois', 'Sans limite'], answer: 1 },
      { q: 'Laquelle de ces actions est interdite ?', options: ['Payer l’abonnement à la place d’un restaurant', 'Partager votre lien avec un gérant qui l’accepte', 'Imprimer votre QR code'], answer: 0 }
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
    $('.amb-learn__txt strong').textContent = i < 0 ? 'Bravo, formation réussie !' : done ? `Continuez : ${MODULES[i].title}` : 'Apprenez à convaincre un restaurant';
    $('.amb-learn__txt span').textContent = i < 0
      ? 'Vous allez recevoir votre attestation de suivi de formation par e-mail.'
      : done ? `Module ${i + 1} · ${MODULES[i].minutes} min` : `${MODULES.length} modules courts · environ ${MINUTES} min en tout`;
    $('.amb-learn__go').textContent = i < 0 ? 'Revoir les modules' : done ? 'Continuer' : 'Commencer';

    $('.amb-path').innerHTML = MODULES.map((m, k) => {
      const ok = score(best, m) >= PASS;
      const state = ok ? 'amb-tile is-passed' : k === i ? 'amb-tile is-next' : 'amb-tile';
      return `<li><button type="button" class="${state}" data-open="${k}">
        <i>${svg(ok ? 'check' : m.icon)}</i>
        <span class="amb-tile__txt"><small>Module ${k + 1} · ${m.minutes} min</small><b>${m.title}</b><em>${m.goal}</em></span>
        <span class="amb-tile__state">${ok ? `${score(best, m)}/3` : k === i ? 'À suivre' : svg('arrow')}</span>
      </button></li>`;
    }).join('') + `<li class="${i < 0 ? 'amb-goal is-passed' : 'amb-goal'}"><i>${svg('award')}</i><span><b>Votre attestation</b><em>${i < 0 ? 'Vous allez la recevoir par e-mail.' : 'Après les 5 modules réussis.'}</em></span></li>`;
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
        <h3>${title}</h3>${html}
        ${step === 0 && m.video ? `<p><a class="btn btn--ghost" href="${m.video}" target="_blank" rel="noopener">Voir la vidéo ↗</a></p>` : ''}
      </div>`;
      setNext(step === screens - 1 ? 'Passer au quiz' : 'Continuer');
    } else if (!end) {
      const item = m.quiz[quizN], given = answers[quizN], answered = given !== undefined;
      body.innerHTML = `<div class="amb-screen">
        <span class="amb-tag">Question ${quizN + 1} sur ${m.quiz.length} · il en faut ${PASS} justes</span>
        <h3>${item.q}</h3>
        <div class="amb-answers">${item.options.map((o, n) => {
          const cls = !answered || n !== given ? 'amb-answer' : n === item.answer ? 'amb-answer is-ok' : 'amb-answer is-ko';
          return `<button type="button" class="${cls}" data-answer="${n}" ${answered ? 'disabled' : ''}><i>${'ABC'[n]}</i><span>${o}</span></button>`;
        }).join('')}</div>
        <p class="amb-verdict" role="status">${!answered ? 'Touchez votre réponse.' : given === item.answer ? 'Bonne réponse !' : 'Pas tout à fait.'}</p>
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
      <h3>${!won ? 'Encore un petit effort' : last ? 'Formation réussie !' : 'Module réussi !'}</h3>
      <p>${!won ? `Il faut ${PASS} bonnes réponses sur ${m.quiz.length}. Relisez les écrans, puis refaites le quiz.` :last ? 'Vous avez réussi les 5 modules. Vous allez recevoir votre attestation de suivi de formation par e-mail.' : 'Un pas de plus vers votre attestation.'}</p>
      ${won && good < m.quiz.length ? `<ul class="amb-fix">${m.quiz.map((q, n) => (answers[n] === q.answer ? '' : `<li><span>${q.q}</span><b>${q.options[q.answer]}</b></li>`)).join('')}</ul>` : ''}
      ${failed ? '<p class="amb-warn" role="alert">Votre résultat n’a pas pu être enregistré. Vérifiez votre connexion.</p><button type="button" class="btn btn--ghost" data-save>Réessayer l’enregistrement</button>' : ''}
      <button type="button" class="amb-link-btn" data-again>${won ? 'Revoir ce module' : 'Relire les écrans'}</button>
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
