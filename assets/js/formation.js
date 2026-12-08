/* UNUSUALL Ambassadeurs — formation : 5 modules (fiche + quiz) dans « Mon espace ».
   Chargé par account.js pour les ambassadeurs validés. Pour ajouter la vidéo d'un
   module, renseigner son champ « video » avec le lien YouTube.
   Résultats : meilleur score par module (0 à 3) dans ambassadors/{uid}.formation.
   Le quiz est corrigé dans le navigateur : c'est un outil de formation, pas un examen. */

export const PASS = 2; // bonnes réponses sur 3 pour réussir un module

/* Les montants (27 900) ne se coupent pas en fin de ligne. */
const nombre = (c) => c.replace(/(\d) (?=\d{3})/g, `$1${String.fromCharCode(160)}`);
const table = (head, rows) => `<div class="amb-lesson__table"><table>
  <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map(nombre).map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody>
</table></div>`;
const list = (items, tag = 'ul') => `<${tag}>${items.map((i) => `<li>${i}</li>`).join('')}</${tag}>`;

export const MODULES = [
  {
    id: 'm1', title: 'Comprendre Epicure', minutes: 15, video: '',
    intro: "Epicure est un logiciel de gestion pour restaurants, maquis, bars et fast-foods. Il montre au gérant ce que coûte chaque plat, ce qui reste en stock et où part l'argent.",
    lesson: `
      <h4>Le principe, en 4 gestes</h4>
      ${list([
        'Le restaurant note ses achats : Epicure connaît le stock et sa valeur.',
        'Il crée ses recettes : Epicure calcule le coût de chaque plat et propose un prix de vente.',
        'Il vend : un clic par plat, la facture est faite et le stock baisse tout seul.',
        'Il compte ce qui reste : Epicure montre ce qui manque, et combien cela coûte.'
      ], 'ol')}
      <p><b>Les outils :</b> tableau de bord, stock avec alerte, fiches recettes, caisse, radar des écarts, inventaire, fournisseurs, accès par rôle pour l'équipe.</p>
      <h4>Les prix</h4>
      ${table(['Formule', 'FCFA par mois', 'Utilisateurs', 'En plus des outils de gestion'], [
        ['Standard', '27 900', "jusqu'à 5", 'rien'],
        ['Premium', '45 900', "jusqu'à 10", 'Espace Client'],
        ['Ultra', '79 900', 'illimités', 'Espace Client et support prioritaire dédié']
      ])}
      ${list([
        'Pour démarrer : le 1er mois est payé, le 2e est offert.',
        "Sans engagement. Réduction de 5 % au trimestre et de 10 % à l'année.",
        'Paiement par Mobile Money ou carte bancaire, via FedaPay.',
        'Un abonnement par restaurant.'
      ])}
      <p><b>L'Espace Client</b> est la vitrine du restaurant dans Epicure : photos, menu, position sur la carte, commandes en salle ou en livraison, WhatsApp.</p>
      <p><b>Bon à savoir :</b> Epicure marche sur téléphone, tablette ou ordinateur, en français ou en anglais. Il faut internet pour se connecter, car le mot de passe et l'abonnement sont vérifiés en ligne. Une fois la session ouverte, on continue à travailler même si la connexion coupe. La synchronisation et les commandes en ligne passent, elles, par internet.</p>`,
    quiz: [
      { q: 'Que se passe-t-il quand un plat est vendu dans Epicure ?', options: ['Le gérant retire les ingrédients à la main', 'Les ingrédients sont retirés du stock tout seuls', 'Rien avant la fin du mois'], answer: 1 },
      { q: "Quelle formule la moins chère inclut l'Espace Client ?", options: ['Standard', 'Premium', 'Ultra'], answer: 1 },
      { q: "Dans quel cas Epicure a-t-il forcément besoin d'internet ?", options: ['Pour se connecter', 'Pour enregistrer une vente, session ouverte', 'Pour consulter le stock, session ouverte'], answer: 0 }
    ]
  },
  {
    id: 'm2', title: 'Trouver les bons restaurants', minutes: 10, video: '',
    intro: "Commencez par les restaurants que vous connaissez, où le gérant a un vrai problème de stock ou d'argent.",
    lesson: `
      <h4>Les signes d'un bon contact</h4>
      ${list([
        'Beaucoup de plats ou de boissons, donc beaucoup de choses à suivre.',
        "Plusieurs employés, et un gérant qui n'est pas toujours sur place.",
        "Des ruptures : « il n'y a plus de poulet ».",
        'Les comptes sont tenus sur un cahier, ou pas du tout.',
        "Quelqu'un peut décider d'un abonnement et utiliser un téléphone."
      ])}
      <p><b>Où chercher :</b> votre quartier, les endroits où vous mangez, les contacts de votre famille et de vos amis.</p>
      <p><b>Quand passer :</b> en dehors du service. Le milieu de matinée ou d'après-midi convient souvent mieux que l'heure des repas.</p>
      <p><b>À qui parler :</b> au propriétaire ou au gérant. Au serveur, demandez seulement quand le trouver.</p>
      <h4>Avant de vous déplacer</h4>
      ${list([
        'Un restaurant déjà inscrit sur Epicure ne peut pas vous être attribué. Posez la question au début.',
        "Votre propre restaurant n'est pas un client : ces inscriptions sont vérifiées."
      ])}
      <h4>Quelle formule proposer</h4>
      ${table(['Situation du restaurant', 'Formule'], [
        ['5 personnes au plus à utiliser Epicure', 'Standard'],
        ["Jusqu'à 10 personnes, ou envie d'une vitrine en ligne", 'Premium'],
        ["Plus de 10 personnes, ou besoin d'un support prioritaire", 'Ultra']
      ])}
      <p>Proposez la formule qui suffit, pas la plus chère.</p>
      <p><b>Votre carnet :</b> notez pour chaque visite le nom du lieu, la personne vue, ce qui la préoccupe et la date de retour.</p>`,
    quiz: [
      { q: 'Quel est le meilleur moment pour une première visite ?', options: ['Au coup de feu de midi', 'Quand la salle est calme', 'Peu importe'], answer: 1 },
      { q: 'Un restaurant utilise déjà Epicure. Que faites-vous ?', options: ['Vous lui demandez de se réinscrire avec votre lien', 'Vous créez un deuxième compte pour lui', 'Vous le remerciez : il ne peut pas vous être attribué'], answer: 2 },
      { q: 'Un maquis a 4 personnes qui utiliseront Epicure et ne veut pas de vitrine. Quelle formule proposer ?', options: ['Standard', 'Premium', 'Ultra'], answer: 0 }
    ]
  },
  {
    id: 'm3', title: 'Présenter et faire la démonstration', minutes: 20, video: '',
    intro: "Faites parler le gérant d'abord, montrez ensuite, et terminez par l'inscription avec votre lien.",
    lesson: `
      <h4>Avant la visite</h4>
      ${list([
        "La vidéo de démonstration YouTube (bientôt disponible) : vérifiez qu'elle se lance sur votre téléphone avant d'entrer.",
        'Votre lien et votre QR code, disponibles dans « Mon espace ».'
      ])}
      <h4>La visite en 5 temps (environ 10 minutes)</h4>
      ${list([
        '<b>Se présenter.</b> « Je suis ambassadeur UNUSUALL. Je ne suis pas salarié, je fais connaître Epicure. »',
        "<b>Questionner.</b> « Savez-vous combien vous coûte votre plat le plus vendu ? » « Vous arrive-t-il de manquer d'un produit ? » « Comment suivez-vous le stock ? »",
        "<b>Montrer.</b> Lancez la vidéo de démonstration et reliez ce qu'on y voit à un plat de son menu : achat, recette, vente, comptage.",
        "<b>Annoncer le prix.</b> Donnez la formule adaptée, le 2e mois offert et l'absence d'engagement.",
        '<b>Conclure.</b> « On crée votre compte ensemble maintenant ? »'
      ], 'ol')}
      <h4>L'inscription, le moment à ne pas rater</h4>
      ${list([
        'Le restaurant s\'inscrit avec votre lien, votre QR code ou votre code ambassadeur.',
        "C'est lui qui saisit ses informations et son mot de passe.",
        "Il paie directement dans Epicure. Vous n'encaissez jamais d'argent."
      ])}
      <p><b>S'il n'est pas prêt :</b> laissez votre lien par WhatsApp, avec son accord, et fixez un jour de retour.</p>`,
    quiz: [
      { q: 'Par quoi commencer la visite ?', options: ['Par le prix', 'Par des questions sur son activité', 'Par la liste de toutes les fonctions'], answer: 1 },
      { q: 'Comment le restaurant vous est-il attribué ?', options: ["En s'inscrivant avec votre lien, QR code ou code", 'En vous disant oui', "En vous remettant l'argent"], answer: 0 },
      { q: 'Le gérant veut vous payer en espèces. Que faites-vous ?', options: ["Vous prenez l'argent et payez pour lui", 'Vous refusez : il paie directement dans Epicure', 'Vous prenez la moitié'], answer: 1 }
    ]
  },
  {
    id: 'm4', title: 'Répondre aux objections', minutes: 15, video: '',
    intro: 'Une objection est une question : répondez avec un fait, et dites « je vérifie » quand vous ne savez pas.',
    lesson: `
      <p><b>La méthode :</b> écouter jusqu'au bout, reformuler, répondre avec un fait, puis poser une question.</p>
      ${table(['Le gérant dit', 'Vous pouvez répondre'], [
        ["« C'est trop cher. »", '« Standard revient à environ 930 FCFA par jour. À combien estimez-vous vos pertes sur une journée ? »'],
        ['« Mon cahier me suffit. »', '« Votre cahier vous dit-il ce qui manque, et ce que cela vaut ? Epicure le calcule. »'],
        ["« Je ne suis pas à l'aise avec l'informatique. »", "« Une visite guidée montre chaque écran à la première connexion, et l'équipe répond si vous bloquez. »"],
        ["« Je n'ai pas le temps. »", '« La saisie du début demande un effort. Ensuite, une vente se note en un clic. »'],
        ['« Ici, internet coupe. »', '« Il faut internet pour vous connecter. Une fois connecté, vous continuez à travailler même si la connexion coupe. »'],
        ['« Je veux essayer gratuitement. »', "« Vous payez le 1er mois, le 2e est offert, et vous n'êtes pas engagé. »"],
        ['« Mes chiffres seront-ils protégés ? »', '« Chacun a son mot de passe et ne voit que ce que son rôle permet. Vous pouvez exporter vos données. »'],
        ["« Mes employés vont faire n'importe quoi. »", '« Chaque rôle a ses limites et un journal garde la trace de qui a fait quoi. »'],
        ['« Et si je veux arrêter ? »', "« Il n'y a pas d'engagement. »"],
        ['« Je vais réfléchir. »', "« Bien sûr. Qu'est-ce qui vous fait hésiter ? Quand puis-je repasser ? »"]
      ])}
      <p><b>Ne promettez jamais :</b> une réduction qui n'existe pas, un gain d'argent chiffré, une fonction absente des fiches et des vidéos, un délai au nom de l'équipe.</p>
      <p><b>Une question sans réponse ?</b> Écrivez à <a href="mailto:services@unusuall.online">services@unusuall.online</a>, puis revenez vers le gérant.</p>`,
    quiz: [
      { q: 'On vous demande une fonction que vous ne connaissez pas. Que répondez-vous ?', options: ['« Oui, bien sûr »', '« Je vérifie et je reviens vers vous »', '« Ce sera ajouté la semaine prochaine »'], answer: 1 },
      { q: "« C'est trop cher. » Quelle réponse est permise ?", options: ['« Je vous fais une remise spéciale »', "« Vous gagnerez le double, c'est garanti »", '« Standard revient à environ 930 FCFA par jour. Que vous coûtent vos pertes ? »'], answer: 2 },
      { q: 'Peut-on promettre un essai gratuit ?', options: ['Non : le 1er mois est payé, le 2e offert', "Oui, d'une semaine", 'Oui, si le gérant insiste'], answer: 0 }
    ]
  },
  {
    id: 'm5', title: 'Règles et suivi', minutes: 10, video: '',
    intro: 'Vous touchez 30 % du 1er mois payé par le client, puis 10 % de chaque mois payé suivant, sur ses 12 premiers mois.',
    lesson: `
      <p><b>Votre statut :</b> vous êtes indépendant, ni salarié ni agent. Vous déclarez vos revenus si la loi de votre pays le demande.</p>
      <h4>Vos commissions, par restaurant (FCFA)</h4>
      ${table(['Formule', 'À la signature', 'Chaque mois du 3e au 12e', 'Total la 1re année'], [
        ['Standard', '8 370', '2 790', '36 270'],
        ['Premium', '13 770', '4 590', '59 670'],
        ['Ultra', '23 970', '7 990', '103 870']
      ])}
      <p>Le 2e mois, offert au client, ne donne pas de commission. La commission est calculée sur la somme réellement encaissée, donc un peu moins en cas de remise trimestrielle ou annuelle.</p>
      <h4>Quand vous êtes payé</h4>
      ${list([
        'Le client paie.',
        'La commission est validée 7 jours après.',
        'Les commissions validées sont arrêtées le 28 du mois.',
        'Elles sont versées le 5 du mois suivant, par Mobile Money, sans minimum ni frais pour vous.'
      ], 'ol')}
      <p><b>Si le client est remboursé,</b> la commission est annulée, ou déduite d'un prochain versement. S'il arrête de payer, les commissions s'arrêtent ; elles reprennent s'il se réabonne.</p>
      <h4>Interdit</h4>
      ${list([
        'Mentir sur les produits, inventer des fonctions, annoncer de fausses réductions.',
        "Envoyer du spam, créer de faux clients, payer à la place d'un client.",
        'Vous inscrire vous-même comme client.',
        'Vous présenter comme salarié, ou utiliser le nom et les logos hors du programme.'
      ])}
      <p><b>Dans « Mon espace » :</b> vos clics, vos restaurants inscrits et abonnés, vos commissions en attente, payables et versées.</p>
      <p><b>Niveaux :</b> Confirmé à 5 clients actifs (formation avancée), Élite à 15 clients actifs.</p>
      <p>Le <a href="reglement.html">règlement complet</a> fait foi.</p>`,
    quiz: [
      { q: 'Un restaurant paie sa formule Premium le 10 janvier. Quand la commission est-elle versée ?', options: ['Le jour même', 'Le 5 février', 'Le 5 avril'], answer: 1 },
      { q: 'Pendant combien de mois un client vous rapporte-t-il des commissions ?', options: ['Ses 3 premiers mois', 'Ses 12 premiers mois', 'Sans limite'], answer: 1 },
      { q: 'Laquelle de ces actions est interdite ?', options: ["Payer l'abonnement à la place d'un restaurant", 'Partager votre lien avec un gérant qui l\'accepte', 'Imprimer votre QR code'], answer: 0 }
    ]
  }
];

/* Classes écrites en entier : le nettoyage du CSS ne garde que ce qu'il lit. */
const KINDS = { ok: 'is-ok', ko: 'is-ko', warn: 'is-warn' };
const score = (scores, m) => Number(scores?.[m.id]) || 0;
export const passedCount = (scores) => MODULES.filter((m) => score(scores, m) >= PASS).length;

/* Affiche la formation dans « host ». save(id, note) enregistre un meilleur score
   et renvoie une promesse (rejetée si l'écriture est refusée). */
export function mountTraining(host, { scores = {}, save }) {
  const best = { ...scores };

  host.innerHTML = `
    <h2>Votre formation</h2>
    <p>Cinq modules courts, à suivre dans l'ordre. Un module est réussi avec ${PASS} bonnes réponses sur 3.</p>
    <div class="amb-progress">
      <progress max="${MODULES.length}" value="0" aria-label="Modules réussis"></progress>
      <b class="amb-progress__count"></b>
    </div>
    ${MODULES.map((m, i) => `
      <details class="amb-module" data-module="${m.id}">
        <summary>
          <span class="amb-module__n">${i + 1}</span>
          <span class="amb-module__title">${m.title}<small>${m.minutes} min</small></span>
          <span class="amb-module__state"></span>
        </summary>
        <div class="amb-lesson">
          <p class="amb-lesson__intro">${m.intro}</p>
          ${m.video ? `<p><a class="btn btn--ghost" href="${m.video}" target="_blank" rel="noopener">Voir la vidéo ↗</a></p>` : ''}
          ${m.lesson}
        </div>
        <form class="amb-quiz" novalidate>
          <h4>Quiz</h4>
          ${m.quiz.map((item, q) => `
            <fieldset data-q="${q}">
              <legend>${q + 1}. ${item.q}</legend>
              ${item.options.map((o, n) => `<label class="amb-choice"><input type="radio" name="${m.id}-${q}" value="${n}"><span>${o}</span></label>`).join('')}
              <p class="amb-quiz__fb" hidden></p>
            </fieldset>`).join('')}
          <p class="amb-quiz__result" role="status" hidden></p>
          <div class="pg-cta">
            <button type="submit" class="btn btn--primary">Valider mes réponses</button>
            <button type="reset" class="btn btn--ghost">Recommencer</button>
          </div>
        </form>
      </details>`).join('')}
    <p class="amb-training-end"></p>`;

  const refresh = () => {
    const done = passedCount(best);
    host.querySelector('progress').value = done;
    host.querySelector('.amb-progress__count').textContent = `${done} sur ${MODULES.length} réussi${done > 1 ? 's' : ''}`;
    for (const m of MODULES) {
      const box = host.querySelector(`[data-module="${m.id}"]`);
      const ok = score(best, m) >= PASS;
      box.classList.toggle('is-passed', ok);
      box.querySelector('.amb-module__state').textContent = ok ? `Réussi ${score(best, m)}/3` : 'À faire';
    }
    host.querySelector('.amb-training-end').textContent = done === MODULES.length
      ? 'Bravo, vous avez réussi les 5 modules. UNUSUALL vous remettra votre attestation de suivi de formation.'
      : 'Après les 5 modules réussis, UNUSUALL vous remet une attestation de suivi de formation.';
  };

  for (const m of MODULES) {
    const form = host.querySelector(`[data-module="${m.id}"] .amb-quiz`);
    const result = form.querySelector('.amb-quiz__result');
    const say = (text, kind) => { result.textContent = text; result.hidden = !text; result.className = `amb-quiz__result ${KINDS[kind] || ''}`.trim(); };

    form.addEventListener('reset', () => {
      say('');
      form.querySelectorAll('.amb-quiz__fb').forEach((p) => { p.hidden = true; });
    });
    form.addEventListener('change', () => {
      say('');
      form.querySelectorAll('.amb-quiz__fb').forEach((p) => { p.hidden = true; });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const given = m.quiz.map((_, q) => form.querySelector(`input[name="${m.id}-${q}"]:checked`)?.value);
      if (given.includes(undefined)) return say('Répondez aux 3 questions avant de valider.', 'warn');
      const right = m.quiz.map((item, q) => Number(given[q]) === item.answer);
      const note = right.filter(Boolean).length;
      const passed = note >= PASS;
      m.quiz.forEach((item, q) => {
        const fb = form.querySelector(`[data-q="${q}"] .amb-quiz__fb`);
        fb.hidden = false;
        fb.className = right[q] ? 'amb-quiz__fb is-ok' : 'amb-quiz__fb is-ko';
        /* La bonne réponse n'est montrée qu'une fois le module réussi. */
        fb.textContent = right[q] ? 'Bonne réponse.' : passed ? `La bonne réponse : ${item.options[item.answer]}` : 'Ce n’est pas la bonne réponse.';
      });
      say(passed ? `Module réussi : ${note} sur 3.` : `${note} sur 3. Relisez la fiche, puis recommencez.`, passed ? 'ok' : 'ko');

      if (note <= score(best, m)) return;
      const before = best[m.id];
      best[m.id] = note;
      refresh();
      Promise.resolve(save?.(m.id, note)).catch((ex) => {
        console.error('[formation]', ex);
        best[m.id] = before;
        refresh();
        say('Votre résultat n’a pas pu être enregistré. Vérifiez votre connexion, puis validez de nouveau.', 'warn');
      });
    });
  }

  refresh();
}
