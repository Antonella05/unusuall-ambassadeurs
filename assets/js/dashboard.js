/* UNUSUALL Ambassadeurs — tableau de bord de l'administration et liste de tous
   les comptes. Chargé par account.js, qui fournit les données et les outils.
   Toutes les heures sont affichées à l'heure du Bénin. */

const TZ = 'Africa/Porto-Novo';
const DAY = 24 * 3600 * 1000;
const fmt = (opts) => new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, ...opts });
const F_FULL = fmt({ day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const F_SHORT = fmt({ day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const F_DAY = fmt({ day: 'numeric', month: 'short' });
const F_KEY = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const F_HOUR = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' });

export const dateTime = (ms) => (ms ? F_FULL.format(ms) : '—');
const shortTime = (ms) => (ms ? F_SHORT.format(ms) : '—');
const day = (ms) => (ms ? F_DAY.format(ms) : '—');

/* Durée lisible : « 12 min », « 3 h 05 », « 2 j 4 h ». */
function duration(ms) {
  if (ms === null || ms === undefined || ms < 0) return '—';
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  if (min < 48 * 60) return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
  return `${Math.floor(min / 1440)} j ${Math.floor((min % 1440) / 60)} h`;
}
const median = (list) => {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const millis = (t) => {
  if (!t) return null;
  if (typeof t.toMillis === 'function') return t.toMillis();
  if (t.seconds) return t.seconds * 1000;
  const n = new Date(t).getTime();
  return Number.isNaN(n) ? null : n;
};
const plural = (n, one, many = `${one}s`) => (n > 1 ? many : one);

const STAGE_LABEL = {
  unverified: 'Adresse non confirmée', noapp: 'Sans candidature', pending: 'En attente', approved: 'Actif',
  suspended: 'Suspendu', removed: 'Retiré', rejected: 'Refusé', admin: 'Administrateur'
};
const STAGE_CLS = {
  unverified: 'amb-state--unverified', noapp: 'amb-state--noapp', pending: 'amb-state--pending', approved: 'amb-state--approved',
  suspended: 'amb-state--suspended', removed: 'amb-state--removed', rejected: 'amb-state--rejected', admin: 'amb-state--admin'
};
const WAS_VALIDATED = ['approved', 'suspended', 'removed'];

/* Une ligne par personne : son compte de connexion, sa candidature, ses relances.
   accounts vaut null tant que le serveur ne fournit pas la liste des comptes. */
export function buildRows({ people, accounts, emails = [], rests = [], trainingDone }) {
  const byUid = new Map(people.map((p) => [p.id, p]));
  const list = accounts ? [...accounts] : [];
  const known = new Set(list.map((a) => a.uid));
  for (const p of people) if (!known.has(p.id)) list.push({ uid: p.id, email: p.email || '', name: p.nom || '' });

  return list.map((a) => {
    const p = byUid.get(a.uid) || null;
    const email = String(p?.email || a.email || '').toLowerCase();
    const mine = emails.filter((m) => m.status === 'sent' && (m.uid === a.uid || (email && m.to === email)));
    const sentAt = (type) => mine.filter((m) => m.type === type).map((m) => millis(m.sentAt)).sort((x, y) => x - y);
    const reminderDates = sentAt('reminder');
    const r = a.reminder || {};
    if (!reminderDates.length && r.lastAt) reminderDates.push(millis(r.lastAt));
    const status = p?.status || null;
    const stage = status || (a.admin ? 'admin' : a.verified ? 'noapp' : 'unverified');
    const appliedAt = p ? millis(p.createdAt) : null;
    let decidedAt = null;
    if (p && WAS_VALIDATED.includes(status)) decidedAt = millis(p.approvedAt) || sentAt('approved')[0] || null;
    if (p && status === 'rejected') decidedAt = sentAt('rejected').pop() || null;
    const own = rests.filter((x) => x.ambassadeurUid === a.uid && x.statut !== 'resilie');
    return {
      uid: a.uid,
      p,
      stage,
      nom: p?.nom || a.name || email,
      email,
      createdAt: a.createdAt || null,
      lastSeenAt: a.lastSeenAt || null,
      verified: a.verified === true,
      appliedAt,
      decidedAt,
      reminders: {
        count: Math.max(Number(r.count) || 0, reminderDates.length),
        dates: reminderDates,
        next: !p && r.next ? millis(r.next) : null,
        excluded: r.excluded === true,
        stop: r.stop === true
      },
      training: p && WAS_VALIDATED.includes(status) ? trainingDone(p.formation) : null,
      clicks: Number(p?.clicks) || 0,
      rests: own.length,
      subs: own.filter((x) => x.statut === 'abonne').length
    };
  });
}

function reminderText(row) {
  const { count, dates, next, excluded, stop } = row.reminders;
  const done = count ? `${count} (${dates.map(day).join(', ')})` : '';
  if (row.p) return done ? `${done} avant candidature` : '—';
  if (row.stage === 'admin') return '—';
  if (excluded) return done ? `${done} · exclu` : 'Exclu des relances';
  if (stop) return done ? `${done} · arrêtées` : 'Arrêtées';
  if (count >= 2) return `${done} · terminé`;
  if (next) return `${done || 'Aucune'} · prévue le ${day(next)}`;
  return done || 'Aucune';
}

/* ───────── Graphiques ───────── */
/* Barres horizontales : [libellé, valeur, précision à droite]. */
function hbars(items, max) {
  const top = max || Math.max(1, ...items.map((i) => i[1]));
  return `<ul class="amb-db-hbars">${items.map(([label, value, extra], i, all) => `<li>
    <span>${label}</span>
    <i aria-hidden="true"><b style="width:${(value / top) * 100}%"></b></i>
    <strong>${value}</strong>${extra !== undefined ? `<small>${extra}</small>` : ''}
  </li>`).join('')}</ul>`;
}

function activityChart(rows, now) {
  const days = Array.from({ length: 30 }, (_, i) => now - (29 - i) * DAY);
  const count = (field) => {
    const map = new Map();
    for (const r of rows) if (r[field]) map.set(F_KEY.format(r[field]), (map.get(F_KEY.format(r[field])) || 0) + 1);
    return map;
  };
  const accounts = count('createdAt');
  const apps = count('appliedAt');
  const data = days.map((d) => ({ label: day(d), a: accounts.get(F_KEY.format(d)) || 0, c: apps.get(F_KEY.format(d)) || 0 }));
  const max = Math.max(1, ...data.map((d) => Math.max(d.a, d.c)));
  const tip = (d) => `${d.label} : ${d.a} ${plural(d.a, 'compte créé', 'comptes créés')}, ${d.c} ${plural(d.c, 'candidature')}`;
  return `<div class="amb-db-card">
    <p class="amb-db-legend"><span class="is-accounts">Comptes créés</span><span class="is-apps">Candidatures envoyées</span><small>Maximum : ${max} par jour</small></p>
    <div class="amb-db-cols" role="group" aria-label="Activité des 30 derniers jours">${data.map((d) => `<div tabindex="0" title="${tip(d)}" aria-label="${tip(d)}">
      <i class="is-accounts" style="height:${(d.a / max) * 100}%"></i><i class="is-apps" style="height:${(d.c / max) * 100}%"></i></div>`).join('')}</div>
    <p class="amb-db-axis"><span>${data[0].label}</span><span>${data[15].label}</span><span>${data[29].label}</span></p>
    <details><summary>Voir les chiffres jour par jour</summary>
      <div class="amb-table"><table><thead><tr><th scope="col">Jour</th><th scope="col">Comptes créés</th><th scope="col">Candidatures</th></tr></thead>
      <tbody>${data.filter((d) => d.a || d.c).reverse().map((d) => `<tr><th scope="row">${d.label}</th><td>${d.a}</td><td>${d.c}</td></tr>`).join('')}</tbody></table></div>
    </details>
  </div>`;
}

function hourChart(rows) {
  const hours = Array(24).fill(0);
  for (const r of rows) if (r.appliedAt) hours[Number(F_HOUR.format(r.appliedAt))] += 1;
  const max = Math.max(1, ...hours);
  const peak = hours.indexOf(Math.max(...hours));
  return `<div class="amb-db-card">
    ${hours[peak] ? `<p class="amb-hint">Heure la plus fréquente : entre ${peak} h et ${peak + 1} h (${hours[peak]} ${plural(hours[peak], 'candidature')}).</p>` : ''}
    <div class="amb-db-cols is-hours" role="group" aria-label="Candidatures par heure de la journée">${hours.map((n, h) => {
      const tip = `De ${h} h à ${h + 1} h : ${n} ${plural(n, 'candidature')}`;
      return `<div tabindex="0" title="${tip}" aria-label="${tip}"><i class="is-accounts" style="height:${(n / max) * 100}%"></i></div>`;
    }).join('')}</div>
    <p class="amb-db-axis"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>23 h</span></p>
  </div>`;
}

/* Regroupe des réponses libres (« Étudiant », « étudiant »…), les plus fréquentes d'abord. */
function tally(values, fold, limit = 8) {
  const map = new Map();
  for (const v of values) {
    const text = String(v || '').trim();
    if (!text) continue;
    const key = fold(text);
    const item = map.get(key) || { label: text.charAt(0).toUpperCase() + text.slice(1), n: 0 };
    item.n += 1;
    map.set(key, item);
  }
  const all = [...map.values()].sort((x, y) => y.n - x.n || x.label.localeCompare(y.label, 'fr'));
  const rest = all.slice(limit).reduce((t, x) => t + x.n, 0);
  return [...all.slice(0, limit), ...(rest ? [{ label: 'Autres', n: rest }] : [])];
}

/* ───────── Tableau de bord ───────── */
export function renderDashboard(host, ctx) {
  const { rows, cities, monthLabel, monthTotal, accountsState, partial, loadedAt, tools, onAccounts, onCandidates, onCity, onRefresh } = ctx;
  const { esc, fold } = tools;
  const now = Date.now();
  const all = rows.filter((r) => r.stage !== 'admin');
  const apps = rows.filter((r) => r.p);
  const noApp = all.filter((r) => !r.p);
  const pending = apps.filter((r) => r.stage === 'pending');
  const late = pending.filter((r) => r.appliedAt && now - r.appliedAt > 3 * DAY);
  const active = apps.filter((r) => r.stage === 'approved');
  const validated = apps.filter((r) => WAS_VALIDATED.includes(r.stage));
  const since = (field, span) => rows.filter((r) => r[field] && now - r[field] < span).length;
  const sum = (field) => rows.reduce((t, r) => t + r[field], 0);
  const known = accountsState === 'ok';

  const kpi = (value, label) => `<li><b>${esc(value)}</b><span>${label}</span></li>`;
  const funnel = [
    ...(known ? [['Comptes créés', all.length], ['Adresse e-mail confirmée', all.filter((r) => r.verified || r.p).length]] : []),
    ['Candidature envoyée', all.filter((r) => r.p).length],
    ['Candidature validée', validated.length],
    ['Formation terminée (5 modules)', validated.filter((r) => r.training === 5).length],
    ['Au moins un clic sur le lien', validated.filter((r) => r.clicks > 0).length],
    ['Au moins un restaurant', validated.filter((r) => r.rests > 0).length],
    ['Au moins un abonné', validated.filter((r) => r.subs > 0).length]
  ];
  const base = Math.max(1, funnel[0][1]);

  const delayApply = apps.filter((r) => r.createdAt && r.appliedAt >= r.createdAt).map((r) => r.appliedAt - r.createdAt);
  const delayDecide = apps.filter((r) => r.appliedAt && r.decidedAt >= r.appliedAt).map((r) => r.decidedAt - r.appliedAt);

  const nr = (n) => noApp.filter((r) => !r.reminders.excluded && !r.reminders.stop && r.reminders.count === n).length;
  const outOfReminders = noApp.filter((r) => r.reminders.excluded || r.reminders.stop).length;

  const events = rows.flatMap((r) => [
    [r.createdAt, r, 'a créé un compte'],
    [r.appliedAt, r, 'a envoyé sa candidature'],
    [r.decidedAt, r, r.stage === 'rejected' ? 'candidature refusée' : 'candidature validée'],
    ...r.reminders.dates.map((d) => [d, r, 'a reçu une relance'])
  ]).filter(([at]) => at).sort((x, y) => y[0] - x[0]).slice(0, 20);

  const bars = (list) => (list.length ? hbars(list.map((x) => [esc(x.label), x.n])) : '<p class="amb-empty">Aucune réponse pour le moment.</p>');
  const maxCity = Math.max(1, ...cities.map((g) => g.active + g.pending));
  const toCover = cities.filter((g) => g.active === 0 && g.pending > 0 && g.key !== '—');

  host.innerHTML = `
    <div class="amb-db-top">
      <p class="amb-hint">Chiffres relevés le ${esc(dateTime(loadedAt))}, heure du Bénin.</p>
      <button type="button" class="btn btn--ghost" data-refresh>Actualiser</button>
    </div>
    ${partial ? '<p class="form-error">Certaines données (restaurants, commissions ou e-mails) n’ont pas pu être chargées. Réessayez avec « Actualiser ».</p>' : ''}
    ${accountsState === 'old' ? '<p class="amb-alert">La liste des comptes (inscrits sans candidature, relances, dates d’inscription) sera disponible après la mise à jour du serveur.</p>' : ''}
    ${accountsState === 'error' ? '<p class="form-error">La liste des comptes n’a pas pu être chargée. Réessayez avec « Actualiser ».</p>' : ''}
    ${pending.length ? `<div class="amb-alert ${late.length ? 'is-late' : ''}">
      <p><b>${pending.length} ${plural(pending.length, 'candidature')} en attente</b>${late.length ? ` dont <b>${late.length}</b> depuis plus de 72 heures (le délai annoncé aux candidats)` : ''}.</p>
      <button type="button" class="btn btn--primary" data-candidates>Traiter les candidatures</button>
    </div>` : ''}

    <ul class="ep-stats amb-kpis amb-overview">
      ${known ? kpi(all.length, plural(all.length, 'compte créé', 'comptes créés')) + kpi(noApp.length, 'sans candidature') : ''}
      ${kpi(apps.length, `${plural(apps.length, 'candidature')} ${plural(apps.length, 'reçue')}`)}
      ${kpi(pending.length, 'en attente')}
      ${kpi(active.length, `${plural(active.length, 'ambassadeur')} ${plural(active.length, 'actif')}`)}
      ${kpi(since('appliedAt', DAY), `${plural(since('appliedAt', DAY), 'candidature')} sur 24 h`)}
      ${kpi(since('appliedAt', 7 * DAY), `${plural(since('appliedAt', 7 * DAY), 'candidature')} sur 7 jours`)}
      ${kpi(cities.filter((g) => g.active > 0 && g.key !== '—').length, 'villes couvertes')}
      ${kpi(sum('clicks'), `${plural(sum('clicks'), 'clic')} sur les liens`)}
      ${kpi(sum('rests'), `${plural(sum('rests'), 'restaurant')} ${plural(sum('rests'), 'inscrit')}`)}
      ${kpi(sum('subs'), plural(sum('subs'), 'abonné'))}
      ${kpi(monthTotal, `commissions ${esc(monthLabel)}`)}
    </ul>

    <h2 class="amb-h2">Parcours des inscrits</h2>
    <p class="amb-hint">Où en sont les personnes, étape par étape. Le pourcentage se rapporte à la première ligne.</p>
    <div class="amb-db-card is-funnel">${hbars(funnel.map(([label, n]) => [label, n, `${Math.round((n / base) * 100)} %`]), base)}</div>

    ${known ? `<h2 class="amb-h2">Inscrits sans candidature</h2>
    <div class="amb-db-card">
      ${hbars([['Jamais relancés', nr(0)], ['Relancés une fois', nr(1)], ['Relancés deux fois (terminé)', nr(2)], ['Exclus des relances', outOfReminders]], Math.max(1, noApp.length))}
      <button type="button" class="btn btn--ghost" data-accounts="sans">Voir ces ${noApp.length} personnes</button>
    </div>` : ''}

    <h2 class="amb-h2">Activité des 30 derniers jours</h2>
    ${activityChart(rows, now)}

    <h2 class="amb-h2">Heure d’envoi des candidatures</h2>
    ${hourChart(rows)}

    <h2 class="amb-h2">Délais</h2>
    <ul class="ep-stats amb-kpis amb-overview">
      ${known ? kpi(duration(median(delayApply)), 'entre le compte et la candidature (délai médian)') : ''}
      ${kpi(duration(median(delayDecide)), 'entre la candidature et la décision (délai médian)')}
      ${kpi(duration(delayDecide.length ? Math.max(...delayDecide) : null), 'décision la plus longue')}
    </ul>

    <h2 class="amb-h2">Répartition par ville</h2>
    ${toCover.length ? `<p class="amb-hint">À couvrir en priorité : ${toCover.map((g) => `<b>${esc(g.label)}</b>`).join(', ')}. Des candidats y attendent, mais aucun ambassadeur n'y est encore actif.</p>` : ''}
    ${cities.length ? `<div class="amb-table"><table>
      <thead><tr><th scope="col">Ville</th><th scope="col">Actifs</th><th scope="col">En attente</th><th scope="col">Restaurants</th><th scope="col" class="amb-bar-col">Présence</th></tr></thead>
      <tbody>${cities.map((g) => `<tr class="${g.active === 0 && g.pending > 0 ? 'is-hot' : ''}">
        <th scope="row"><button type="button" class="amb-linkbtn" data-city="${esc(g.key)}">${esc(g.label)}</button></th>
        <td>${g.active}</td><td>${g.pending}</td><td>${g.rests}</td>
        <td class="amb-bar-col"><span class="amb-bar" role="img" aria-label="${g.active} actifs, ${g.pending} en attente"><i style="width:${(g.active / maxCity) * 100}%"></i><i class="is-pending" style="width:${(g.pending / maxCity) * 100}%"></i></span></td>
      </tr>`).join('')}</tbody>
    </table><p>Cliquez sur une ville pour voir ses candidats. Barre verte : actifs ; dorée : en attente.</p></div>` : '<p class="amb-empty">Aucune candidature pour le moment.</p>'}

    <h2 class="amb-h2">Profil des candidats</h2>
    <div class="amb-db-grid">
      <div class="amb-db-card"><h3>Profession</h3>${bars(tally(apps.map((r) => r.p.profession), fold))}</div>
      <div class="amb-db-card"><h3>Réseau pour trouver des clients</h3>${bars(tally(apps.flatMap((r) => r.p.reseau || []), fold))}</div>
      <div class="amb-db-card"><h3>Produits choisis maintenant</h3>${bars(tally(apps.flatMap((r) => r.p.produits || []), fold))}</div>
      <div class="amb-db-card"><h3>Produits choisis pour plus tard</h3>${bars(tally(apps.flatMap((r) => r.p.produitsFuturs || []), fold))}</div>
    </div>

    <h2 class="amb-h2">Dernières activités</h2>
    ${events.length ? `<ul class="amb-db-events">${events.map(([at, r, what]) => `<li><time>${esc(shortTime(at))}</time><span><b>${esc(r.nom)}</b> ${what}</span></li>`).join('')}</ul>` : '<p class="amb-empty">Aucune activité pour le moment.</p>'}`;

  host.querySelector('[data-refresh]').addEventListener('click', onRefresh);
  host.querySelector('[data-candidates]')?.addEventListener('click', onCandidates);
  host.querySelector('[data-accounts]')?.addEventListener('click', (e) => onAccounts(e.currentTarget.dataset.accounts));
  host.querySelectorAll('[data-city]').forEach((b) => b.addEventListener('click', () => onCity(b.dataset.city)));
}

/* ───────── Tous les comptes ───────── */
const STAGE_FILTERS = [
  ['', 'Tous les statuts'], ['sans', 'Sans candidature (tous)'], ['unverified', 'Adresse non confirmée'], ['pending', 'En attente'],
  ['approved', 'Actifs'], ['rejected', 'Refusés'], ['suspended', 'Suspendus'], ['removed', 'Retirés'], ['admin', 'Administrateurs']
];
const REMINDER_FILTERS = [['', 'Toutes les relances'], ['0', 'Jamais relancés'], ['1', 'Relancés une fois'], ['2', 'Relancés deux fois'], ['off', 'Exclus des relances']];
const SORTS = [['createdAt', 'Compte le plus récent'], ['appliedAt', 'Candidature la plus récente'], ['lastSeenAt', 'Dernière connexion'], ['nom', 'Nom (A → Z)']];

function details(row, esc) {
  const p = row.p;
  const lien = /^https?:\/\//i.test(p?.profilLien || '') ? `<a href="${esc(p.profilLien)}" target="_blank" rel="noopener">Voir le profil ↗</a>` : '';
  const items = [
    ['Compte créé', esc(dateTime(row.createdAt))],
    ['Adresse e-mail', row.verified ? 'Confirmée' : 'Non confirmée'],
    ['Dernière connexion', esc(dateTime(row.lastSeenAt))],
    ['Candidature envoyée', esc(dateTime(row.appliedAt))],
    ['Délai après inscription', esc(row.createdAt && row.appliedAt ? duration(row.appliedAt - row.createdAt) : '—')],
    ['Décision', esc(dateTime(row.decidedAt))],
    ['Délai de réponse', esc(row.appliedAt && row.decidedAt ? duration(row.decidedAt - row.appliedAt) : '—')],
    ['Relances envoyées', esc(row.reminders.dates.map(dateTime).join(' ; ') || 'Aucune')],
    ['Prochaine relance', esc(row.reminders.next ? dateTime(row.reminders.next) : '—')],
    ...(p ? [
      ['WhatsApp', esc(p.whatsapp || '—')],
      ['Ville · quartier', esc([p.ville, p.quartier].filter(Boolean).join(' · ') || '—')],
      ['Profession', esc(p.profession || '—')],
      ['Réseau', esc((p.reseau || []).join(', ') || '—')],
      ['Produits', esc((p.produits || []).join(', ') || '—')],
      ['Produits pour plus tard', esc((p.produitsFuturs || []).join(', ') || '—')],
      ['Annuaire public', p.annuaire ? 'Accepté' : 'Refusé'],
      ['Code', esc(p.code || '—')],
      ['Formation', row.training === null ? '—' : `${row.training}/5`],
      ['Clics · restaurants · abonnés', `${row.clicks} · ${row.rests} · ${row.subs}`],
      ['Profil en ligne', lien || '—']
    ] : [])
  ];
  return `<dl class="amb-db-dl">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${p?.motivation ? `<p class="amb-db-quote"><b>Motivation</b>${esc(p.motivation)}</p>` : ''}`;
}

export function renderAccounts(host, ctx) {
  const { rows, accountsState, loadedAt, filter = {}, tools, onRefresh } = ctx;
  const { esc, fold, csvCell } = tools;
  const state = { text: '', stage: '', reminder: '', sort: 'createdAt', ...filter };
  const opt = (list, value) => list.map(([v, l]) => `<option value="${v}"${v === value ? ' selected' : ''}>${l}</option>`).join('');

  host.innerHTML = `
    ${accountsState === 'old' ? '<p class="amb-alert">Les comptes sans candidature et les dates d’inscription seront disponibles après la mise à jour du serveur.</p>' : ''}
    ${accountsState === 'error' ? '<p class="form-error">La liste des comptes n’a pas pu être chargée. Réessayez avec « Actualiser ».</p>' : ''}
    <div class="amb-toolbar">
      <input type="search" class="form-control amb-toolbar__search" data-f="text" placeholder="Rechercher : nom, e-mail, téléphone, ville, code…" aria-label="Rechercher un compte" value="${esc(state.text)}">
      <select class="form-control" data-f="stage" aria-label="Filtrer par statut">${opt(STAGE_FILTERS, state.stage)}</select>
      <select class="form-control" data-f="reminder" aria-label="Filtrer par relance">${opt(REMINDER_FILTERS, state.reminder)}</select>
      <select class="form-control" data-f="sort" aria-label="Trier">${opt(SORTS, state.sort)}</select>
      <button type="button" class="btn btn--ghost" data-export>Exporter (CSV)</button>
      <button type="button" class="btn btn--ghost" data-refresh>Actualiser</button>
    </div>
    <p class="amb-hint" data-count aria-live="polite"></p>
    <div data-list></div>
    <p class="amb-hint">Heures du Bénin, relevées le ${esc(dateTime(loadedAt))}. Cliquez sur un nom pour voir tout le détail.</p>`;

  let current = [];
  const draw = () => {
    host.querySelectorAll('[data-f]').forEach((el) => { state[el.dataset.f] = el.value; });
    Object.assign(filter, state);
    const t = fold(state.text);
    current = rows.filter((r) => {
      if (state.stage === 'sans' && (r.p || r.stage === 'admin')) return false;
      if (state.stage && state.stage !== 'sans' && r.stage !== state.stage) return false;
      if (state.reminder) {
        const off = r.reminders.excluded || r.reminders.stop;
        if (state.reminder === 'off' ? !off : (r.p || r.stage === 'admin' || off || r.reminders.count !== Number(state.reminder))) return false;
      }
      return !t || fold([r.nom, r.email, r.p?.whatsapp, r.p?.ville, r.p?.quartier, r.p?.code, r.p?.profession].join(' ')).includes(t);
    }).sort((x, y) => (state.sort === 'nom' ? x.nom.localeCompare(y.nom, 'fr') : (y[state.sort] || 0) - (x[state.sort] || 0)));

    host.querySelector('[data-count]').textContent = `${current.length} ${plural(current.length, 'personne')}.`;
    host.querySelector('[data-export]').disabled = !current.length;
    host.querySelector('[data-list]').innerHTML = current.length ? `<div class="amb-table amb-db-people"><table>
      <thead><tr><th scope="col">Personne</th><th scope="col">Statut</th><th scope="col">Compte créé</th><th scope="col">Candidature</th><th scope="col">Relances</th><th scope="col">Formation</th></tr></thead>
      <tbody>${current.map((r, i) => `<tr>
        <th scope="row"><button type="button" class="amb-linkbtn" data-open="${i}" aria-expanded="false">${esc(r.nom)}</button><br><small>${esc(r.email)}</small></th>
        <td><em class="amb-state ${STAGE_CLS[r.stage]}">${STAGE_LABEL[r.stage]}</em></td>
        <td>${esc(dateTime(r.createdAt))}</td>
        <td>${esc(dateTime(r.appliedAt))}</td>
        <td>${esc(reminderText(r))}</td>
        <td>${r.training === null ? '—' : `${r.training}/5`}</td>
      </tr>
      <tr class="amb-db-detail" hidden><td colspan="6"></td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="amb-empty">Personne ne correspond à ces filtres.</p>';

    host.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
      const detail = b.closest('tr').nextElementSibling;
      detail.hidden = !detail.hidden;
      b.setAttribute('aria-expanded', String(!detail.hidden));
      if (!detail.hidden) detail.firstElementChild.innerHTML = details(current[Number(b.dataset.open)], esc);
    }));
  };

  host.querySelectorAll('[data-f]').forEach((el) => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', draw));
  host.querySelector('[data-refresh]').addEventListener('click', onRefresh);
  host.querySelector('[data-export]').addEventListener('click', () => {
    const head = ['Nom', 'E-mail', 'Statut', 'Compte créé', 'Adresse confirmée', 'Dernière connexion', 'Candidature envoyée', 'Décision', 'Relances', 'Prochaine relance', 'WhatsApp', 'Ville', 'Quartier', 'Profession', 'Code', 'Formation', 'Clics', 'Restaurants', 'Abonnés'];
    const lines = [head.map(csvCell).join(';')];
    for (const r of current) {
      lines.push([r.nom, r.email, STAGE_LABEL[r.stage], dateTime(r.createdAt), r.verified ? 'Oui' : 'Non', dateTime(r.lastSeenAt),
        dateTime(r.appliedAt), dateTime(r.decidedAt), reminderText(r), dateTime(r.reminders.next), r.p?.whatsapp || '', r.p?.ville || '',
        r.p?.quartier || '', r.p?.profession || '', r.p?.code || '', r.training === null ? '' : `${r.training}/5`, r.clicks, r.rests, r.subs].map(csvCell).join(';'));
    }
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `comptes-${F_KEY.format(Date.now())}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  draw();
}
