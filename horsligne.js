/* « Hors connexion » : tout télécharger, mode train, témoin de réseau (même principe que le carnet).
   Caches : 'sourates-v…' = l'appli (rempli par sw.js), 'sour-polices' = les écritures, 'sour-audio-v1' = la récitation,
   'sour-train' = présent quand le mode train est activé (sw.js sert alors la tablette d'abord). */
(() => {
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const byId = id => document.getElementById(id);
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
const mo = o => o >= 1e9 ? (o / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.round(o / 1e6) + ' Mo';

document.head.append(el('style', { textContent: `
#hl-bandeau{background:#fbefd7;color:#6b4708;text-align:center;font-weight:700;padding:10px 16px}
.hl-aide{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.hl-ts{display:flex;align-items:center;gap:18px;font-size:80px;line-height:1}
.hl-ts svg{width:96px;height:96px}
.hl-ts b{color:#c62828;font-size:72px}
.hl-etat{border:3px solid var(--line);border-radius:22px;padding:14px 16px;background:var(--paper);margin-bottom:14px}
.hl-etat.ok{border-color:var(--ok)}
.hl-etat p{margin:6px 0}
#v-hl .big{width:100%;margin-top:12px;padding-block:10px;text-align:center}
.hl-barre{height:22px;border-radius:12px;background:var(--line);overflow:hidden;margin-top:12px}
.hl-barre i{display:block;height:100%;width:0;background:var(--ok)}
` }));

const LOGO_TAILSCALE = '<svg viewBox="0 0 100 100" role="img" aria-label="Tailscale"><rect width="100" height="100" rx="22" fill="#242424"/>'
  + [0, 1, 2].flatMap(y => [0, 1, 2].map(x => `<circle cx="${26 + 24 * x}" cy="${26 + 24 * y}" r="9.5" fill="#fff" opacity="${y === 1 || (y === 2 && x === 1) ? 1 : .3}"/>`)).join('')
  + '</svg>';

/* ---------- ce qui est à garder ---------- */
function versets(numeros) {
  const S = window.CORAN || [];
  return numeros.flatMap(n => S[n - 1] ? S[n - 1].v.map((_, i) => [n, i]) : []);
}
function versetsUtiles() {
  const liste = versets([1, ...Array.from({ length: 37 }, (_, k) => 78 + k)]);
  (window.TAJWID_COURS || []).forEach(c => c.chapitres.forEach(ch => ch.fiches.forEach(f => (f.ex || []).forEach(x => { if (x.v) liste.push([x.v[0], x.v[1] - 1]) }))));
  return [...new Map(liste.map(x => [x.join(':'), x])).values()];
}
const urlSon = ([n, i]) => String(n).padStart(3, '0') + String(i + 1).padStart(3, '0') + '.mp3';
async function sonManquant(liste) {
  if (!window.caches) return liste.length;
  const c = await caches.open('sour-audio-v1');
  const gardes = new Set((await c.keys()).map(r => r.url.split('/').pop()));
  return liste.filter(x => !gardes.has(urlSon(x))).length;
}
async function fichiersAppli() {
  const t = await (await fetch('sw.js', { cache: 'no-cache' })).text();
  return { cache: t.match(/const C='([^']+)'/)[1], liste: [...t.match(/const SHELL=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]) };
}
async function appliManquante() {
  try {
    const { cache, liste } = await fichiersAppli();
    const c = await caches.open(cache);
    let n = 0;
    for (const u of liste) if (!await c.match(u, { ignoreSearch: true })) n++;
    return n;
  } catch (e) { return -1 }
}
async function garderAppli() {
  const { cache, liste } = await fichiersAppli();
  const c = await caches.open(cache);
  let rates = 0;
  for (const u of liste) {
    try { if (!await c.match(u)) { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw 0; await c.put(u, r) } } catch (e) { rates++ }
  }
  return rates;
}
async function garderPolices() {
  const lien = document.querySelector('link[href*="fonts.googleapis.com/css"]');
  if (!lien) return 0;
  try {
    const c = await caches.open('sour-polices');
    const r = await fetch(lien.href, { mode: 'cors' });
    if (!r.ok) return 1;
    const css = await r.clone().text();
    await c.put(lien.href, r);
    let rates = 0;
    for (const m of css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) {
      try { if (!await c.match(m[1])) { const f = await fetch(m[1], { mode: 'cors' }); if (!f.ok) throw 0; await c.put(m[1], f) } } catch (e) { rates++ }
    }
    return rates;
  } catch (e) { return 1 }
}

/* ---------- réseau et mode train ---------- */
let joignable = navigator.onLine !== false, train = false;
async function sonder() {
  let ok = navigator.onLine !== false;
  if (ok) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 5000);
    try { ok = (await fetch('manifest.webmanifest?ping=' + Date.now(), { cache: 'no-store', signal: ac.signal })).ok } catch (e) { ok = false }
    clearTimeout(t);
  }
  joignable = ok;
  bandeau();
}
function bandeau() {
  const b = byId('hl-bandeau'); if (!b) return;
  b.hidden = joignable && !train;
  if (joignable) { b.textContent = '🚆 Mode train activé'; return }
  // Le plus souvent, c'est Tailscale qui est coupé : gros logo à gauche du train.
  const images = el('span', { className: 'hl-ts' });
  images.innerHTML = LOGO_TAILSCALE + '<b aria-hidden="true">✕</b><span aria-hidden="true">🚆</span>';
  const voir = el('button', { type: 'button', className: 'hl-aide' }, images,
    el('span', { textContent: 'Pas de connexion. Ouvre Tailscale et allume le bouton. 🔊' }));
  voir.addEventListener('click', () => {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Pas de connexion. Ouvre Tailscale, et allume le bouton.');
    u.lang = 'fr-FR'; u.rate = 0.8; speechSynthesis.speak(u);
  });
  b.replaceChildren(voir);
}
async function basculerTrain() {
  train = !train;
  try { if (train) await (await caches.open('sour-train')).put('oui', new Response('1')); else await caches.delete('sour-train') } catch (e) { train = false }
  bandeau(); peindre();
}

/* ---------- écran ---------- */
let travail = null; // { texte, fait, total }
let message = '';
async function telecharger(liste, nom) {
  if (travail) return;
  if (!joignable) { message = 'Pas de connexion : réessayez quand internet revient.'; return peindre() }
  travail = { texte: 'L’appli…', fait: 0, total: 1, stop: false };
  message = ''; peindre();
  let rates = 0;
  try {
    try { await navigator.storage?.persist?.() } catch (e) {}
    rates += await garderAppli();
    rates += await garderPolices();
    if (!travail.stop) {
      travail.texte = 'La récitation…'; travail.total = liste.length; avancer();
      const r = await CA.dl(liste, (fait, total) => { travail.fait = fait; travail.total = total; avancer() });
      rates += r.err; if (r.aborted) travail.stop = true;
    }
    message = travail.stop ? 'Arrêté. Ce qui est déjà pris est gardé.' : rates ? rates + ' fichier(s) pas téléchargé(s) : touchez encore le même bouton.' : '✅ ' + nom + ' : tout est gardé sur la tablette.';
  } catch (e) { message = 'Le téléchargement n’a pas marché. Vérifiez internet et la place sur la tablette.' }
  travail = null; peindre();
}
function avancer() {
  const i = byId('hl-avance'), t = byId('hl-compte'); if (!i || !travail) return;
  i.style.width = Math.round(100 * travail.fait / Math.max(1, travail.total)) + '%';
  t.textContent = travail.texte + ' ' + travail.fait + ' sur ' + travail.total;
}
let tour = 0;
async function peindre() {
  const vue = byId('v-hl'); if (!vue) return;
  const moi = ++tour;
  const utiles = versetsUtiles();
  const [appli, son] = await Promise.all([appliManquante(), sonManquant(utiles).catch(() => utiles.length)]);
  let place = '';
  try { const e = await navigator.storage.estimate(); place = 'Place prise : ' + mo(e.usage) + ' sur ' + mo(e.quota) + '.' } catch (e) {}
  if (moi !== tour) return;
  const pret = appli === 0 && son === 0;
  const etat = el('div', { className: 'hl-etat' + (pret ? ' ok' : '') },
    el('p', { textContent: joignable ? '📶 Connecté' : '🚆 Pas de connexion' }),
    el('p', { textContent: appli === 0 ? '✅ L’appli marche sans internet' : '⚠ L’appli n’est pas encore toute gardée' }),
    el('p', { textContent: son === 0 ? '✅ Récitation gardée (Al-Fatiha, fin du Coran, Tajwîd)' : '⚠ Récitation : ' + son + ' versets pas encore gardés' }),
    el('p', { className: 'betat', textContent: place }));
  const zone = [el('h2', { textContent: '🚆 Hors connexion' }), etat];
  if (travail) {
    const barre = el('div', { className: 'hl-barre' }, el('i', { id: 'hl-avance' }));
    zone.push(el('p', { id: 'hl-compte', textContent: travail.texte }), barre, btn('✕ Arrêter', 'ghost', () => { travail.stop = true; CA.cancel() }));
  } else {
    zone.push(btn('⬇ Tout télécharger (environ 45 Mo)', 'primary', () => telecharger(versetsUtiles(), 'Tout')));
    zone.push(btn('📖 Ajouter tout le Coran (environ 900 Mo, en Wi-Fi)', 'ghost', () => {
      if (confirm('Télécharger tout le Coran ? C’est environ 900 Mo. Restez en Wi-Fi, c’est long.')) telecharger(versets(Array.from({ length: 114 }, (_, k) => k + 1)), 'Tout le Coran');
    }));
  }
  if (message) zone.push(el('p', { className: 'msg on info', textContent: message }));
  zone.push(btn(train ? '🚆 Mode train : ACTIVÉ (toucher pour arrêter)' : '🚆 Mode train : désactivé (toucher pour activer)', train ? 'primary' : 'ghost', basculerTrain),
    el('p', { textContent: 'Mode train : l’appli s’ouvre tout de suite depuis la tablette, même quand le réseau est très lent.' }),
    el('p', { textContent: 'Sans internet, il manque : la correction de l’écriture, Gemini, l’argent. La voix dépend de la tablette.' }));
  if (!travail) zone.push(btn('🗑 Effacer la récitation gardée', 'ghost', async () => {
    if (confirm('Effacer toute la récitation gardée sur la tablette ?')) { await CA.clear(); message = 'Récitation effacée.'; peindre() }
  }));
  vue.replaceChildren(...zone);
  avancer();
}

function init() {
  const main = document.querySelector('main');
  if (!byId('v-hl')) main.append(el('section', { className: 'view', id: 'v-hl' }));
  main.before(el('div', { id: 'hl-bandeau', hidden: true }));
  byId('go-hl')?.addEventListener('click', () => { window.APP.title('Hors connexion'); window.APP.show('v-hl'); message = ''; peindre(); sonder().then(peindre) });
  const revoir = () => sonder().then(() => { if (byId('v-hl').classList.contains('on') && !travail) peindre() });
  addEventListener('online', revoir);
  addEventListener('offline', revoir);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revoir() });
  setInterval(() => { if (!document.hidden) revoir() }, 30000);
  (window.caches ? caches.has('sour-train') : Promise.resolve(false)).then(t => { train = t; sonder() });
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
