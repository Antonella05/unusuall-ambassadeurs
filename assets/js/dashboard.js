/* UNUSUALL Ambassadeurs — écrans « Aujourd'hui », « Statistiques », liste des
   comptes et fiche d'une personne. Chargé par account.js, qui fournit les
   données et les actions. Toutes les heures sont à l'heure du Bénin.
   data-fiche="uid" ouvre une fiche, data-list="clé" ouvre la liste d'un chiffre. */

const TZ = 'Africa/Porto-Novo';
const DAY = 24 * 3600 * 1000;
const SITE = 'https://ambassadeurs.unusuall.online';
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
    const mine = emails.filter((m) => m.uid === a.uid || (email && m.to === email));
    const sentAt = (type) => mine.filter((m) => m.type === type && m.status === 'sent').map((m) => millis(m.sentAt)).sort((x, y) => x - y);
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
      emails: mine,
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
      attestationAt: millis(p?.attestationSentAt),
      clicks: Number(p?.clicks) || 0,
      lastClickAt: millis(p?.lastClickAt),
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

const nameBtn = (r, esc) => `<button type="button" class="amb-linkbtn" data-fiche="${esc(r.uid)}">${esc(r.nom)}</button>`;

/* ───────── Villes mal écrites ───────── */
const CITIES = ['Cotonou', 'Abomey-Calavi', 'Porto-Novo', 'Parakou', 'Kandi', 'Djougou', 'Bohicon', 'Abomey', 'Natitingou', 'Lokossa', 'Ouidah',
  'Sèmè-Podji', 'Allada', 'Savalou', 'Savè', 'Dassa-Zoumè', 'Nikki', 'Malanville', 'Pobè', 'Kétou', 'Comè', 'Grand-Popo', 'Sakété', 'Aplahoué',
  'Tchaourou', 'Banikoara', 'Covè', 'Bassila', 'Tanguiéta', 'Adjarra', 'Dogbo', 'Zè', 'Godomey'];
const CITY_ALIAS = { calavi: 'Abomey-Calavi' };

/* Vrai si les deux mots diffèrent d'une seule lettre (ajoutée, retirée, changée ou inversée). */
function oneEdit(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const rest = (x, y) => a.slice(x) === b.slice(y);
  if (a.length === b.length) return rest(i + 1, i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2));
  return a.length > b.length ? rest(i + 1, i) : rest(i, i + 1);
}

/* Ville probablement voulue, ou null si l'orthographe saisie est correcte ou inconnue. */
export function citySuggestion(value, fold) {
  const key = fold(value);
  if (!key || CITIES.some((c) => fold(c) === key)) return null;
  if (CITY_ALIAS[key]) return CITY_ALIAS[key];
  return key.length >= 5 ? CITIES.find((c) => oneEdit(key, fold(c))) || null : null;
}

/* ───────── Graphiques ───────── */
/* Barres horizontales : [libellé, valeur, précision à droite, clé de liste]. */
function hbars(items, max) {
  const top = max || Math.max(1, ...items.map((i) => i[1]));
  return `<ul class="amb-db-hbars">${items.map(([label, value, extra, key]) => `<li>
    <span>${key && value ? `<button type="button" class="amb-db-link" data-list="${key}">${label}</button>` : label}</span>
    <i aria-hidden="true"><b style="width:${(value / top) * 100}%"></b></i>
    <strong>${value}</strong>${extra !== undefined && extra !== null ? `<small>${extra}</small>` : ''}
  </li>`).join('')}</ul>`;
}

const lastDays = (now, n) => Array.from({ length: n }, (_, i) => now - (n - 1 - i) * DAY);

function activityChart(rows, now) {
  const days = lastDays(now, 30);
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

function clickChart(clickDays, now) {
  if (clickDays === null) return '<p class="amb-empty">Le comptage des clics par jour commencera après la mise à jour du serveur.</p>';
  if (!clickDays.length) return '<p class="amb-empty">Aucun clic compté jour par jour pour le moment. Le comptage vient de commencer : les clics plus anciens figurent seulement dans les totaux.</p>';
  const totals = new Map();
  for (const c of clickDays) totals.set(c.date, (totals.get(c.date) || 0) + (Number(c.count) || 0));
  const data = lastDays(now, 30).map((d) => ({ label: day(d), n: totals.get(F_KEY.format(d)) || 0 }));
  const max = Math.max(1, ...data.map((d) => d.n));
  return `<div class="amb-db-card">
    <p class="amb-hint">Maximum : ${max} par jour. Premier jour compté : ${day(Date.parse([...totals.keys()].sort()[0]))}</p>
    <div class="amb-db-cols is-hours" role="group" aria-label="Clics sur les liens par jour">${data.map((d) => {
      const tip = `${d.label} : ${d.n} ${plural(d.n, 'clic')}`;
      return `<div tabindex="0" title="${tip}" aria-label="${tip}"><i class="is-accounts" style="height:${(d.n / max) * 100}%"></i></div>`;
    }).join('')}</div>
    <p class="amb-db-axis"><span>${data[0].label}</span><span>${data[15].label}</span><span>${data[29].label}</span></p>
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

/* ───────── Les listes derrière les chiffres ───────── */
export function numberLists(rows, now = Date.now()) {
  const all = rows.filter((r) => r.stage !== 'admin');
  const noApp = all.filter((r) => !r.p);
  const apps = rows.filter((r) => r.p);
  const validated = apps.filter((r) => WAS_VALIDATED.includes(r.stage));
  const within = (span) => apps.filter((r) => r.appliedAt && now - r.appliedAt < span);
  const off = (r) => r.reminders.excluded || r.reminders.stop;
  const entry = (label, list) => ({ label, list, uids: list.map((r) => r.uid) });
  return {
    accounts: entry('Comptes créés', all),
    verified: entry('Adresse e-mail confirmée', all.filter((r) => r.verified || r.p)),
    noapp: entry('Sans candidature', noApp),
    applied: entry('Candidatures reçues', apps),
    pending: entry('En attente', apps.filter((r) => r.stage === 'pending')),
    active: entry('Ambassadeurs actifs', apps.filter((r) => r.stage === 'approved')),
    day: entry('Candidatures sur 24 h', within(DAY)),
    week: entry('Candidatures sur 7 jours', within(7 * DAY)),
    validated: entry('Candidatures validées', validated),
    trained: entry('Formation terminée', validated.filter((r) => r.training === 5)),
    clicked: entry('Au moins un clic sur le lien', validated.filter((r) => r.clicks > 0)),
    rests: entry('Au moins un restaurant', validated.filter((r) => r.rests > 0)),
    subs: entry('Au moins un abonné', validated.filter((r) => r.subs > 0)),
    reminded0: entry('Jamais relancés', noApp.filter((r) => !off(r) && r.reminders.count === 0)),
    reminded1: entry('Relancés une fois', noApp.filter((r) => !off(r) && r.reminders.count === 1)),
    reminded2: entry('Relancés deux fois', noApp.filter((r) => !off(r) && r.reminders.count >= 2)),
    excluded: entry('Exclus des relances', noApp.filter(off))
  };
}

const kpi = (value, label, key) => `<li>${key ? `<button type="button" class="amb-db-kpi" data-list="${key}">` : ''}<b>${value}</b><span>${label}</span>${key ? '</button>' : ''}</li>`;

function header(ctx) {
  const { accountsState, partial, loadedAt } = ctx;
  return `<div class="amb-db-top">
      <p class="amb-hint">Chiffres relevés le ${dateTime(loadedAt)}, heure du Bénin.</p>
      <button type="button" class="btn btn--ghost" data-refresh>Actualiser</button>
    </div>
    ${partial ? '<p class="form-error">Certaines données (restaurants, commissions ou e-mails) n’ont pas pu être chargées. Réessayez avec « Actualiser ».</p>' : ''}
    ${accountsState === 'old' ? '<p class="amb-alert">La liste des comptes (inscrits sans candidature, relances, dates d’inscription) sera disponible après la mise à jour du serveur.</p>' : ''}
    ${accountsState === 'error' ? '<p class="form-error">La liste des comptes n’a pas pu être chargée. Réessayez avec « Actualiser ».</p>' : ''}`;
}

/* ───────── Aujourd'hui ───────── */
function todoList(ctx, now) {
  const { rows, emails, tools } = ctx;
  const { esc, fold } = tools;
  const items = [];
  const names = (list) => `${list.slice(0, 6).map((r) => nameBtn(r, esc)).join(', ')}${list.length > 6 ? ` et ${list.length - 6} autres` : ''}`;

  const pending = rows.filter((r) => r.stage === 'pending');
  if (pending.length) {
    const late = pending.filter((r) => r.appliedAt && now - r.appliedAt > 3 * DAY).length;
    items.push(`<li class="${late ? 'is-late' : ''}">
      <div><b>${pending.length} ${plural(pending.length, 'candidature')} à traiter</b>${late ? ` dont ${late} depuis plus de 72 heures (le délai annoncé)` : ''}<span>${names(pending)}</span></div>
      <button type="button" class="btn btn--primary" data-go="candidates">Traiter</button></li>`);
  }
  const certificates = rows.filter((r) => r.training === 5 && !r.attestationAt && r.stage === 'approved');
  if (certificates.length) {
    items.push(`<li><div><b>${certificates.length} ${plural(certificates.length, 'attestation')} à envoyer</b> (formation terminée)<span>${names(certificates)}</span></div>
      <button type="button" class="btn btn--ghost" data-go="training">Voir</button></li>`);
  }
  const failed = emails.filter((m) => m.status === 'failed' && now - millis(m.sentAt) < 7 * DAY);
  if (failed.length) {
    items.push(`<li class="is-late"><div><b>${failed.length} e-mail${failed.length > 1 ? 's' : ''} en échec</b> sur les 7 derniers jours</div>
      <button type="button" class="btn btn--ghost" data-go="failed">Voir</button></li>`);
  }
  for (const r of rows.filter((x) => x.p)) {
    const suggestion = citySuggestion(r.p.ville, fold);
    if (suggestion) {
      items.push(`<li><div><b>Ville à vérifier :</b> « ${esc(r.p.ville)} » pour ${nameBtn(r, esc)}</div>
        <button type="button" class="btn btn--ghost" data-fix-city="${esc(r.uid)}" data-city-value="${esc(suggestion)}">Remplacer par ${esc(suggestion)}</button></li>`);
    }
  }
  return items.length ? `<ul class="amb-db-todo">${items.join('')}</ul>` : '<p class="amb-empty">Rien à traiter pour le moment.</p>';
}

export function renderToday(host, ctx) {
  const { rows, clickDays, accountsState, tools } = ctx;
  const { esc } = tools;
  const now = Date.now();
  const lists = numberLists(rows, now);
  const known = accountsState === 'ok';
  const count = (key) => lists[key].list.length;
  const today = F_KEY.format(now);
  const clicksToday = (clickDays || []).filter((c) => c.date === today).reduce((t, c) => t + (Number(c.count) || 0), 0);

  const events = rows.flatMap((r) => [
    [r.createdAt, r, 'a créé un compte'],
    [r.appliedAt, r, 'a envoyé sa candidature'],
    [r.decidedAt, r, r.stage === 'rejected' ? 'candidature refusée' : 'candidature validée'],
    ...r.reminders.dates.map((d) => [d, r, 'a reçu une relance'])
  ]).filter(([at]) => at).sort((x, y) => y[0] - x[0]).slice(0, 15);

  host.innerHTML = `${header(ctx)}
    <h2 class="amb-h2">À faire</h2>
    ${todoList(ctx, now)}

    <h2 class="amb-h2">En bref</h2>
    <p class="amb-hint">Cliquez sur un chiffre pour voir les personnes.</p>
    <ul class="ep-stats amb-kpis amb-overview">
      ${known ? kpi(count('accounts'), plural(count('accounts'), 'compte créé', 'comptes créés'), 'accounts') + kpi(count('noapp'), 'sans candidature', 'noapp') : ''}
      ${kpi(count('active'), `${plural(count('active'), 'ambassadeur')} ${plural(count('active'), 'actif')}`, 'active')}
      ${kpi(count('pending'), 'en attente', 'pending')}
      ${kpi(count('day'), `${plural(count('day'), 'candidature')} sur 24 h`, 'day')}
      ${kpi(count('week'), `${plural(count('week'), 'candidature')} sur 7 jours`, 'week')}
      ${clickDays === null ? '' : kpi(clicksToday, `${plural(clicksToday, 'clic')} aujourd’hui`)}
      ${kpi(count('trained'), 'formation terminée', 'trained')}
    </ul>

    <h2 class="amb-h2">Dernières activités</h2>
    ${events.length ? `<ul class="amb-db-events">${events.map(([at, r, what]) => `<li><time>${shortTime(at)}</time><span>${nameBtn(r, esc)} ${what}</span></li>`).join('')}</ul>` : '<p class="amb-empty">Aucune activité pour le moment.</p>'}`;
}

/* ───────── Statistiques ───────── */
export function renderStats(host, ctx) {
  const { rows, cities, clickDays, monthLabel, monthTotal, accountsState, tools } = ctx;
  const { esc, fold } = tools;
  const now = Date.now();
  const lists = numberLists(rows, now);
  const apps = lists.applied.list;
  const known = accountsState === 'ok';
  const count = (key) => lists[key].list.length;
  const sum = (field) => rows.reduce((t, r) => t + r[field], 0);

  const funnel = [
    ...(known ? [['Comptes créés', 'accounts'], ['Adresse e-mail confirmée', 'verified']] : []),
    ['Candidature envoyée', 'applied'],
    ['Candidature validée', 'validated'],
    ['Formation terminée (5 modules)', 'trained'],
    ['Au moins un clic sur le lien', 'clicked'],
    ['Au moins un restaurant', 'rests'],
    ['Au moins un abonné', 'subs']
  ].map(([label, key]) => [label, count(key), null, key]);
  const base = Math.max(1, funnel[0][1]);
  funnel.forEach((f) => { f[2] = `${Math.round((f[1] / base) * 100)} %`; });

  const delayApply = apps.filter((r) => r.createdAt && r.appliedAt >= r.createdAt).map((r) => r.appliedAt - r.createdAt);
  const delayDecide = apps.filter((r) => r.appliedAt && r.decidedAt >= r.appliedAt).map((r) => r.decidedAt - r.appliedAt);
  const bars = (list) => (list.length ? hbars(list.map((x) => [esc(x.label), x.n])) : '<p class="amb-empty">Aucune réponse pour le moment.</p>');
  const maxCity = Math.max(1, ...cities.map((g) => g.active + g.pending));
  const toCover = cities.filter((g) => g.active === 0 && g.pending > 0 && g.key !== '—');

  host.innerHTML = `${header(ctx)}
    <ul class="ep-stats amb-kpis amb-overview">
      ${kpi(sum('clicks'), `${plural(sum('clicks'), 'clic')} sur les liens`, 'clicked')}
      ${kpi(sum('rests'), `${plural(sum('rests'), 'restaurant')} ${plural(sum('rests'), 'inscrit')}`, 'rests')}
      ${kpi(sum('subs'), plural(sum('subs'), 'abonné'), 'subs')}
      ${kpi(esc(monthTotal), `commissions ${esc(monthLabel)}`)}
    </ul>

    <h2 class="amb-h2">Parcours des inscrits</h2>
    <p class="amb-hint">Où en sont les personnes, étape par étape. Cliquez sur une étape pour voir lesquelles.</p>
    <div class="amb-db-card is-funnel">${hbars(funnel, base)}</div>

    ${known ? `<h2 class="amb-h2">Inscrits sans candidature</h2>
    <div class="amb-db-card">
      ${hbars([['Jamais relancés', count('reminded0'), null, 'reminded0'], ['Relancés une fois', count('reminded1'), null, 'reminded1'], ['Relancés deux fois (terminé)', count('reminded2'), null, 'reminded2'], ['Exclus des relances', count('excluded'), null, 'excluded']], Math.max(1, count('noapp')))}
    </div>` : ''}

    <h2 class="amb-h2">Clics sur les liens, 30 derniers jours</h2>
    ${clickChart(clickDays, now)}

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
    </div>`;
}

/* ───────── Tous les comptes ───────── */
const STAGE_FILTERS = [
  ['', 'Tous les statuts'], ['sans', 'Sans candidature (tous)'], ['unverified', 'Adresse non confirmée'], ['pending', 'En attente'],
  ['approved', 'Actifs'], ['rejected', 'Refusés'], ['suspended', 'Suspendus'], ['removed', 'Retirés'], ['admin', 'Administrateurs']
];
const SORTS = [['createdAt', 'Compte le plus récent'], ['appliedAt', 'Candidature la plus récente'], ['lastSeenAt', 'Dernière connexion'], ['nom', 'Nom (A → Z)']];

export function renderAccounts(host, ctx) {
  const { rows, accountsState, loadedAt, filter = {}, tools } = ctx;
  const { esc, fold, csvCell } = tools;
  const state = { text: filter.text || '', stage: filter.stage || '', sort: filter.sort || 'createdAt' };
  const only = filter.only ? new Set(filter.only.uids) : null;
  const opt = (list, value) => list.map(([v, l]) => `<option value="${v}"${v === value ? ' selected' : ''}>${l}</option>`).join('');

  host.innerHTML = `
    ${accountsState === 'old' ? '<p class="amb-alert">Les comptes sans candidature et les dates d’inscription seront disponibles après la mise à jour du serveur.</p>' : ''}
    ${accountsState === 'error' ? '<p class="form-error">La liste des comptes n’a pas pu être chargée. Réessayez avec « Actualiser ».</p>' : ''}
    ${only ? `<p class="amb-db-chip">Liste : <b>${esc(filter.only.label)}</b> <button type="button" class="amb-linkbtn" data-all>Tout afficher</button></p>` : ''}
    <div class="amb-toolbar">
      <input type="search" class="form-control amb-toolbar__search" data-f="text" placeholder="Rechercher : nom, e-mail, téléphone, ville, code…" aria-label="Rechercher un compte" value="${esc(state.text)}">
      <select class="form-control" data-f="stage" aria-label="Filtrer par statut">${opt(STAGE_FILTERS, state.stage)}</select>
      <select class="form-control" data-f="sort" aria-label="Trier">${opt(SORTS, state.sort)}</select>
      <button type="button" class="btn btn--ghost" data-export>Exporter (CSV)</button>
      <button type="button" class="btn btn--ghost" data-refresh>Actualiser</button>
    </div>
    <p class="amb-hint" data-count aria-live="polite"></p>
    <div data-list-box></div>
    <p class="amb-hint">Heures du Bénin, relevées le ${dateTime(loadedAt)}. Cliquez sur un nom pour ouvrir sa fiche.</p>`;

  let current = [];
  const draw = () => {
    host.querySelectorAll('[data-f]').forEach((el) => { state[el.dataset.f] = el.value; });
    Object.assign(filter, state);
    const t = fold(state.text);
    current = rows.filter((r) => {
      if (only && !only.has(r.uid)) return false;
      if (state.stage === 'sans' && (r.p || r.stage === 'admin')) return false;
      if (state.stage && state.stage !== 'sans' && r.stage !== state.stage) return false;
      return !t || fold([r.nom, r.email, r.p?.whatsapp, r.p?.ville, r.p?.quartier, r.p?.code, r.p?.profession].join(' ')).includes(t);
    }).sort((x, y) => (state.sort === 'nom' ? x.nom.localeCompare(y.nom, 'fr') : (y[state.sort] || 0) - (x[state.sort] || 0)));

    host.querySelector('[data-count]').textContent = `${current.length} ${plural(current.length, 'personne')}.`;
    host.querySelector('[data-export]').disabled = !current.length;
    host.querySelector('[data-list-box]').innerHTML = current.length ? `<div class="amb-table amb-db-people"><table>
      <thead><tr><th scope="col">Personne</th><th scope="col">Statut</th><th scope="col">Compte créé</th><th scope="col">Candidature</th><th scope="col">Relances</th><th scope="col">Formation</th></tr></thead>
      <tbody>${current.map((r) => `<tr>
        <th scope="row">${nameBtn(r, esc)}<br><small>${esc(r.email)}</small></th>
        <td><em class="amb-state ${STAGE_CLS[r.stage]}">${STAGE_LABEL[r.stage]}</em></td>
        <td>${dateTime(r.createdAt)}</td>
        <td>${dateTime(r.appliedAt)}</td>
        <td>${esc(reminderText(r))}</td>
        <td>${r.training === null ? '—' : `${r.training}/5`}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : '<p class="amb-empty">Personne ne correspond à ces filtres.</p>';
  };

  host.querySelectorAll('[data-f]').forEach((el) => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', draw));
  host.querySelector('[data-all]')?.addEventListener('click', () => { filter.only = null; renderAccounts(host, ctx); });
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

/* ───────── Fiche d'une personne ───────── */
/* Message proposé selon la situation ; l'administrateur le relit avant d'envoyer. */
export function contactMessage(row, link) {
  const hello = `Bonjour ${row.nom},\n\n`;
  const bye = '\n\nL’équipe UNUSUALL';
  const space = `${SITE}/espace.html`;
  let body = '';
  if (!row.p && row.stage !== 'admin') {
    body = `Vous avez créé un compte sur le programme Ambassadeurs UNUSUALL, mais votre candidature n’est pas encore envoyée.${row.verified ? '' : ' Commencez par cliquer sur le lien de confirmation reçu par e-mail (regardez aussi dans les spams).'} Vous pouvez la terminer ici : ${space}`;
  } else if (row.stage === 'pending') {
    body = 'Nous avons bien reçu votre candidature au programme Ambassadeurs UNUSUALL. Nous vous répondrons très vite.';
  } else if (row.stage === 'approved') {
    if (row.training === 0) body = `Votre candidature est validée. La prochaine étape est la formation, 5 modules dans « Mon espace » : ${space}`;
    else if (row.training < 5) body = `Vous avez réussi ${row.training} ${plural(row.training, 'module')} de formation sur 5. Vous pouvez terminer les autres dans « Mon espace » : ${space}`;
    else if (!row.clicks) body = `Bravo, vous avez terminé la formation. Vous pouvez maintenant partager votre lien : ${link}`;
    else if (!row.rests) body = `Votre lien a déjà été ouvert ${row.clicks} ${plural(row.clicks, 'fois', 'fois')}. Avez-vous besoin d’aide pour présenter Epicure à un restaurant ?`;
    else body = 'Comment se passent vos échanges avec les restaurants ? Avez-vous besoin d’aide ?';
  }
  return hello + body + bye;
}

/* Numéro au format attendu par wa.me : chiffres seuls, indicatif du Bénin ajouté s'il manque. */
export function waNumber(value) {
  const raw = String(value || '').trim();
  let n = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return n;
  if (n.startsWith('00')) return n.slice(2);
  if ((n.length === 10 && n.startsWith('01')) || n.length === 8) n = `229${n}`;
  return n;
}

export function ficheHtml(row, ctx) {
  const { tools, emailTypes, clickDays, link } = ctx;
  const { esc } = tools;
  const p = row.p;
  const message = contactMessage(row, link);
  const profile = /^https?:\/\//i.test(p?.profilLien || '') ? `<a href="${esc(p.profilLien)}" target="_blank" rel="noopener">Voir le profil ↗</a>` : '—';

  const timeline = [
    [row.createdAt, 'Compte créé'],
    [row.appliedAt, 'Candidature envoyée'],
    [row.decidedAt, row.stage === 'rejected' ? 'Candidature refusée' : 'Candidature validée'],
    ...row.emails.map((m) => [millis(m.sentAt), `E-mail « ${emailTypes[m.type] || m.type} »${m.status === 'failed' ? ' (échec)' : ''}`]),
    [row.attestationAt, 'Attestation envoyée'],
    [row.lastClickAt, 'Dernier clic sur son lien'],
    [row.lastSeenAt, 'Dernière connexion']
  ].filter(([at]) => at).sort((x, y) => y[0] - x[0]);

  const items = [
    ['E-mail', esc(row.email || '—')],
    ['Adresse e-mail', row.verified ? 'Confirmée' : 'Non confirmée'],
    ['Délai avant candidature', row.createdAt && row.appliedAt ? duration(row.appliedAt - row.createdAt) : '—'],
    ['Délai de réponse', row.appliedAt && row.decidedAt ? duration(row.decidedAt - row.appliedAt) : '—'],
    ['Relances', esc(reminderText(row))],
    ...(p ? [
      ['WhatsApp', esc(p.whatsapp || '—')],
      ['Ville · quartier', esc([p.ville, p.quartier].filter(Boolean).join(' · ') || '—')],
      ['Profession', esc(p.profession || '—')],
      ['Réseau', esc((p.reseau || []).join(', ') || '—')],
      ['Produits', esc((p.produits || []).join(', ') || '—')],
      ['Produits pour plus tard', esc((p.produitsFuturs || []).join(', ') || '—')],
      ['Annuaire public', p.annuaire === false ? 'Refusé' : 'Accepté'],
      ['Code', esc(p.code || '—')],
      ['Profil en ligne', profile]
    ] : [])
  ];

  const mine = (clickDays || []).filter((c) => c.uid === row.uid).sort((x, y) => (x.date < y.date ? 1 : -1)).slice(0, 7);
  const scores = p?.formation || {};

  return `
    <div class="amb-fiche__head">
      <div><h2>${esc(row.nom)}</h2><em class="amb-state ${STAGE_CLS[row.stage]}">${STAGE_LABEL[row.stage]}</em></div>
      <button type="button" class="btn btn--ghost" data-close>Fermer</button>
    </div>

    <section>
      <h3>Contacter</h3>
      <textarea class="form-control" rows="6" data-message aria-label="Message à envoyer">${esc(message)}</textarea>
      <div class="pg-cta">
        ${p?.whatsapp ? `<a class="btn btn--primary" data-wa="${esc(waNumber(p.whatsapp))}" target="_blank" rel="noopener">Ouvrir WhatsApp</a>` : ''}
        ${row.email ? `<a class="btn btn--ghost" data-mail="${esc(row.email)}">Écrire un e-mail</a>` : ''}
        <button type="button" class="btn btn--ghost" data-copy-message>Copier le message</button>
      </div>
      <p class="amb-hint">Rien ne part tout seul : le message s’ouvre dans WhatsApp ou votre messagerie, et vous l’envoyez vous-même.${p?.whatsapp ? '' : ' Pas de numéro WhatsApp : il n’est demandé que dans la candidature.'}</p>
    </section>

    <section data-actions></section>

    <section>
      <h3>Informations</h3>
      <dl class="amb-db-dl">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${p?.motivation ? `<p class="amb-db-quote"><b>Motivation</b>${esc(p.motivation)}</p>` : ''}
    </section>

    ${row.training === null ? '' : `<section>
      <h3>Formation : ${row.training}/5</h3>
      <p class="amb-fiche__modules">${['m1', 'm2', 'm3', 'm4', 'm5'].map((m, i) => `<span class="${Number(scores[m]) >= 2 ? 'is-done' : ''}">Module ${i + 1} : ${scores[m] === undefined ? 'pas fait' : `${scores[m]}/3`}</span>`).join('')}</p>
      ${row.training === 5 ? (row.attestationAt
    ? `<p class="amb-hint">Attestation envoyée le ${dateTime(row.attestationAt)}.</p>`
    : '<button type="button" class="btn btn--ghost" data-certificate>J’ai envoyé l’attestation</button>') : ''}
    </section>`}

    ${p && WAS_VALIDATED.includes(row.stage) ? `<section>
      <h3>Lien et résultats</h3>
      <p>${row.clicks} ${plural(row.clicks, 'clic')} · ${row.rests} ${plural(row.rests, 'restaurant')} · ${row.subs} ${plural(row.subs, 'abonné')}</p>
      ${mine.length ? `<p class="amb-hint">Derniers jours avec des clics : ${mine.map((c) => `${day(Date.parse(c.date))} (${Number(c.count) || 0})`).join(', ')}.</p>` : ''}
      <div data-manage></div>
    </section>` : ''}

    <section>
      <h3>Historique</h3>
      ${timeline.length ? `<ul class="amb-db-events">${timeline.map(([at, what]) => `<li><time>${shortTime(at)}</time><span>${esc(what)}</span></li>`).join('')}</ul>` : '<p class="amb-empty">Aucun événement.</p>'}
    </section>`;
}
