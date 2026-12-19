/* « Progression » : suivi détaillé, séparé par appareil. La tablette note ce qui est fait ('sour-suivi'),
   l'envoie à PC1 (/suivi) quand le réseau est là, et cet écran montre chaque appareil. Aucune clé ni montant n'est envoyé. */
(() => {
const S = window.SOURATES; if (!S) return;
const LS = S.LS;
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const byId = id => document.getElementById(id);
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };

document.head.append(el('style', { textContent: `
#v-suivi .sv-puces{display:flex;gap:8px;flex-wrap:wrap}
#v-suivi .sv-puces button{font:inherit;font-size:18px;min-height:56px;padding:6px 16px;border-radius:28px;border:2px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer}
#v-suivi .sv-puces button.on{background:var(--lapis);border-color:var(--lapis);color:#fff}
.sv-tuiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}
.sv-tuile{background:var(--paper);border:2px solid var(--line);border-radius:18px;padding:10px 12px}
.sv-tuile b{display:block;font-size:34px;color:var(--lapis2);line-height:1.2}
.sv-tuile span{font-size:16px;color:var(--soft)}
.sv-bloc{background:var(--paper);border:2px solid var(--line);border-radius:20px;padding:12px 14px;margin-top:14px}
.sv-bloc h3{margin:0 0 8px;font-size:20px;color:var(--lapis2)}
.sv-ligne{display:grid;grid-template-columns:minmax(0,9em) 1fr auto;gap:8px;align-items:center;font-size:16px;margin:5px 0}
.sv-barre{height:14px;border-radius:8px;background:var(--line);overflow:hidden}
.sv-barre i{display:block;height:100%;background:var(--lapis)}
.sv-bloc p{margin:5px 0;font-size:17px}
` }));

/* ---------- cet appareil ---------- */
function idAppareil() {
  let id = LS.get('sour-appareil', null);
  if (!id) { id = 'a' + Math.random().toString(36).slice(2, 10); LS.set('sour-appareil', id) }
  return id;
}
function typeAppareil() {
  const u = navigator.userAgent;
  if (/iPad/.test(u)) return 'iPad';
  if (/iPhone/.test(u)) return 'iPhone';
  if (/Android/.test(u)) return Math.min(screen.width, screen.height) >= 600 ? 'Tablette Android' : 'Téléphone Android';
  if (/Windows/.test(u)) return 'PC Windows';
  if (/Mac/.test(u)) return 'Mac';
  return 'Appareil';
}
function instantane() {
  const coran = { memoire: 0, copies: 0, ecritures: 0, sourates: {} };
  Object.entries(LS.get('sour-prog', {})).forEach(([n, versets]) => Object.entries(versets || {}).forEach(([v, p]) => {
    if (v === 'all') return;
    if (p.mem > 0) coran.memoire++;
    if (p.copy > 0) coran.copies++;
    coran.ecritures += (p.mem || 0) + (p.copy || 0);
    const s = coran.sourates[n] || (coran.sourates[n] = [0, 0]);
    if (p.copy > 0) s[0]++;
    if (p.mem > 0) s[1]++;
  }));
  const lecons = (cle, champ) => { const p = LS.get(cle, {}); const l = Object.values(p[champ] || {}); return { jours: (p.days || []).length, vus: l.length, acquis: l.filter(x => x && x.box >= 3).length } };
  return {
    coran,
    francais: { activites: Object.values(LS.get('fr-prog', {})).reduce((n, t) => n + Object.keys(t || {}).length, 0) },
    anglais: lecons('en-prog', 'words'), arabe: lecons('ar-prog', 'items'),
    bouger: { jours: (LS.get('sport-prog', {}).days || []).length }, kine: { jours: (LS.get('kine-prog', {}).days || []).length },
    tajwid: { chapitres: Object.keys(LS.get('taj-prog', {})).length },
    // Accusé technique uniquement : versions appliquées, aucun contenu d'exercice ni secret.
    admin: { officiel: Number(LS.get('sour-officiel-v', 0)) || 0, libre: LS.get('sour-libre', false) === true,
      mama: !!LS.get('sour-mama-reglages', null) }
  };
}

/* ---------- envoi à PC1 ---------- */
let envoiEnCours = false;
async function envoyer(garder) {
  if (envoiEnCours || (byId('lock') && !byId('lock').hidden)) return false;
  envoiEnCours = true;
  let ok = false;
  try {
    const depuis = LS.get('sour-suivi-envoye', 0);
    const evenements = LS.get('sour-suivi', []).filter(e => e.t > depuis);
    const r = await fetch('/suivi/evenements', { method: 'POST', keepalive: !!garder && evenements.length < 200, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appareil: { id: idAppareil(), type: typeAppareil() }, version: byId('ver')?.textContent || '', instantane: instantane(), evenements }) });
    ok = r.ok && (await r.json()).ok === true;
    if (ok && evenements.length) LS.set('sour-suivi-envoye', Math.max(...evenements.map(e => e.t)));
  } catch (e) {}
  envoiEnCours = false;
  return ok;
}

/* ---------- temps passé et erreurs ---------- */
function appVisible() {
  const v = document.querySelector('main .view.on')?.id || 'v-home';
  if (v.startsWith('v-app-')) return v.slice(6);
  if (/^v-(coran|mode|ex)$/.test(v)) return 'coran';
  const l = v.match(/^(fr|en|ar)(-.+)?$/); if (l) return { fr: 'francais', en: 'anglais', ar: 'arabe' }[l[1]];
  if (v.startsWith('sp-')) return 'bouger';
  if (v.startsWith('ki-')) return 'kine';
  return { 'v-audios': 'audios', 'argent-ecran': 'argent', 'v-epaule': 'epaule', 'v-admin': 'admin' }[v] || null;
}
let courante = null, depuisQuand = 0;
function noter(app) {
  if (courante && depuisQuand) { const s = Math.min(1800, Math.round((Date.now() - depuisQuand) / 1000)); if (s >= 5) S.services.stats('duree', courante, s) }
  courante = app; depuisQuand = app ? Date.now() : 0;
}
let erreurs = 0;
addEventListener('error', e => { const app = appVisible(); if (app !== 'argent' && erreurs++ < 10) S.services.stats('erreur', app || 'accueil', 1, String(e.message || '').slice(0, 100)) });

/* ---------- écran ---------- */
const nomApp = id => S.apps().find(a => a.id === id)?.nom.fr || ({ accueil: 'Accueil', bibliotheque: 'Bibliothèque', epaule: 'Sur l’épaule' })[id] || id;
const jour = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
const joli = k => new Date(k + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const duree = s => s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + String(Math.round(s % 3600 / 60)).padStart(2, '0');
let donnees = [], choix = 'tous', distant = false;

async function charger() {
  await envoyer();
  try {
    const r = await fetch('/suivi/stats', { cache: 'no-store' });
    if (!r.ok) throw 0;
    donnees = (await r.json()).appareils; distant = true;
  } catch (e) {
    distant = false;
    donnees = [{ id: idAppareil(), nom: 'Cet appareil', type: typeAppareil(), vu: Date.now(), instantane: instantane(), evenements: LS.get('sour-suivi', []) }];
  }
  if (choix !== 'tous' && !donnees.some(a => a.id === choix)) choix = 'tous';
}
function barres(titre, lignes, vide) {
  const max = Math.max(1, ...lignes.map(l => l[1]));
  return el('div', { className: 'sv-bloc' }, el('h3', { textContent: titre }), ...(lignes.length ? lignes.map(([nom, v, txt]) => {
    const i = el('i'); i.style.width = Math.round(100 * v / max) + '%';
    return el('div', { className: 'sv-ligne' }, el('span', { textContent: nom }), el('div', { className: 'sv-barre' }, i), el('span', { textContent: txt }));
  }) : [el('p', { textContent: vide })]));
}
function peindre() {
  const vue = byId('v-suivi'); if (!vue) return;
  const liste = choix === 'tous' ? donnees : donnees.filter(a => a.id === choix);
  const ev = liste.flatMap(a => a.evenements || []);
  const inst = liste.map(a => a.instantane || {});
  const somme = f => inst.reduce((n, i) => n + (f(i) || 0), 0);
  const jours = {}, apps = {};
  let total = 0, justes = 0, verifs = 0, reussis = 0, manques = 0;
  const rates = {}, erreursVues = {}, brefs = {};
  ev.forEach(e => {
    const j = jours[jour(e.t)] || (jours[jour(e.t)] = { s: 0, o: 0 });
    const a = apps[e.app] || (apps[e.app] = { s: 0, o: 0 });
    if (e.type === 'ouvre' && e.app !== 'accueil') { j.o++; a.o++ }
    if (e.type === 'duree') { j.s += e.n; a.s += e.n; total += e.n; if (e.n < 15) brefs[e.app] = (brefs[e.app] || 0) + 1 }
    if (e.type === 'epaule') { if (e.n) reussis++; else manques++ }
    if (e.type === 'verif') { verifs++; const [s, v, res] = String(e.ref).split(':'); if (res === 'juste') justes++; else rates[s + ':' + v] = (rates[s + ':' + v] || 0) + 1 }
    if (e.type === 'erreur') erreursVues[e.app + ' : ' + e.ref] = (erreursVues[e.app + ' : ' + e.ref] || 0) + 1;
  });
  const tuile = (v, nom) => el('div', { className: 'sv-tuile' }, el('b', { textContent: v }), el('span', { textContent: nom }));
  const puces = el('div', { className: 'sv-puces' });
  [['tous', 'Tous les appareils (' + donnees.length + ')'], ...donnees.map(a => [a.id, a.nom + (a.id === idAppareil() ? ' · ici' : '')])].forEach(([id, nom]) => {
    const b = el('button', { type: 'button', textContent: nom, className: choix === id ? 'on' : '' });
    b.addEventListener('click', () => { choix = id; peindre() });
    puces.append(b);
  });
  const quatorze = Array.from({ length: 14 }, (_, k) => jour(Date.now() - k * 864e5));
  const points = [];
  Object.entries(rates).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([cle, n]) => { const [s, v] = cle.split(':'); points.push('✍️ ' + ((window.CORAN || [])[s - 1]?.fr || s) + ', verset ' + v + ' : ' + n + ' essai(s) pas justes') });
  Object.entries(brefs).filter(([, n]) => n >= 3).forEach(([a, n]) => points.push('⏱️ ' + nomApp(a) + ' : quittée ' + n + ' fois en moins de 15 s'));
  Object.entries(erreursVues).slice(0, 5).forEach(([t, n]) => points.push('⚠ Panne ' + n + ' fois, ' + t));
  liste.forEach(a => { const j = Math.floor((Date.now() - a.vu) / 864e5); if (j >= 3) points.push('💤 ' + a.nom + ' : rien depuis ' + j + ' jours') });

  const zone = [el('h2', { textContent: '📈 Progression' })];
  if (!distant) zone.push(el('p', { className: 'msg on info', textContent: 'PC1 ne répond pas encore : voici seulement cet appareil. Les autres s’afficheront quand la collecte sera active.' }));
  zone.push(puces);
  /* v2.0.18 : renommer chaque appareil, sur l'écran même (pas de fenêtre prompt) */
  if (distant) {
    const bloc = el('div', { className: 'sv-bloc' }, el('h3', { textContent: '✏️ Nommer les appareils' }));
    const info = el('p', { textContent: 'Écrivez un nom (ex. « Tablette de maman »), puis touchez « Renommer ».' });
    bloc.append(info);
    donnees.forEach(a => {
      const champ = el('input', { type: 'text', value: a.nom, maxLength: 40 });
      champ.setAttribute('aria-label', 'Nom de l’appareil ' + a.nom);
      champ.style.cssText = 'font:inherit;font-size:20px;min-height:56px;flex:1 1 220px;min-width:0;border-radius:12px;border:2px solid var(--line);padding:4px 10px;background:#fff;color:var(--ink)';
      const ok = btn('💾 Renommer', 'primary', async () => {
        const nom = champ.value.trim().slice(0, 40);
        if (!nom || nom === a.nom) return;
        try { const r = await fetch('/suivi/nom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: a.id, nom }) }); if (!r.ok) throw 0 }
        catch (e) { info.textContent = '⚠ Le nom n’a pas pu être enregistré (internet ou Tailscale).'; return }
        await charger(); peindre();
      });
      ok.style.cssText = 'width:auto;margin:0';
      const l = el('div', { className: 'sv-nom' }, champ, ok);
      l.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0';
      bloc.append(el('p', { textContent: a.type + (a.id === idAppareil() ? ' · cet appareil' : '') + ' · vu le ' + new Date(a.vu || 0).toLocaleDateString('fr-FR') }), l);
    });
    zone.push(bloc);
  }
  const seul = choix !== 'tous' && liste[0];
  if (seul) zone.push(el('p', { className: 'betat', textContent: seul.type + ' · vu le ' + new Date(seul.vu).toLocaleString('fr-FR') + (seul.version ? ' · version ' + seul.version : '') }));
  zone.push(el('div', { className: 'sv-tuiles' },
    tuile(duree(total), 'temps passé'), tuile(Object.values(jours).filter(j => j.s || j.o).length, 'jours actifs'),
    tuile(somme(i => i.coran?.memoire), 'versets de mémoire'), tuile(somme(i => i.coran?.copies), 'versets recopiés'),
    tuile(verifs ? Math.round(100 * justes / verifs) + ' %' : '—', 'écritures justes (' + verifs + ')'), tuile(somme(i => i.francais?.activites), 'activités de français'),
    tuile(somme(i => i.anglais?.acquis), 'mots anglais acquis'), tuile(somme(i => i.arabe?.acquis), 'éléments arabes acquis'),
    tuile(somme(i => i.bouger?.jours) + somme(i => i.kine?.jours), 'jours de mouvements'), tuile(somme(i => i.tajwid?.chapitres), 'leçons de tajwîd ouvertes'), tuile('✅ ' + reussis + '  ❌ ' + manques, 'Sur l’épaule')));
  zone.push(barres('Jour après jour (14 jours)', quatorze.filter(k => jours[k]).map(k => [joli(k), jours[k].s || 1, duree(jours[k].s) + ' · ' + jours[k].o + ' ouv.']), 'Rien encore.'));
  zone.push(barres('Par application', Object.entries(apps).filter(([a, x]) => a && a !== 'accueil' && (x.s || x.o)).sort((a, b) => b[1].s - a[1].s).map(([a, x]) => [nomApp(a), x.s || 1, duree(x.s) + ' · ' + x.o + ' ouv.']), 'Rien encore.'));
  if (choix === 'tous' && donnees.length > 1) zone.push(barres('Par appareil', donnees.map(a => { const s = (a.evenements || []).reduce((n, e) => n + (e.type === 'duree' ? e.n : 0), 0); return [a.nom, s || 1, duree(s)] }), ''));
  zone.push(el('div', { className: 'sv-bloc' }, el('h3', { textContent: 'À regarder' }), ...(points.length ? points : ['Rien de particulier.']).map(t => el('p', { textContent: t }))));
  const outils = el('div', { className: 'tools' }, btn('🔄 Actualiser', 'primary', async () => { await charger(); peindre() }));
  if (distant) { const a = el('a', { className: 'big ghost', href: '/suivi/export.csv', textContent: '⬇ Exporter les données' }); a.setAttribute('download', 'suivi-mes-sourates.csv'); outils.append(a) }
  zone.push(outils);
  vue.replaceChildren(...zone);
}

function init() {
  const main = document.querySelector('main');
  if (!byId('v-suivi')) main.append(el('section', { className: 'view', id: 'v-suivi' }));
  byId('opsuivi')?.addEventListener('click', async () => {
    window.APP.title('Progression'); window.APP.show('v-suivi');
    byId('v-suivi').replaceChildren(el('p', { textContent: 'Chargement…' }));
    scrollTo(0, 0);
    await charger(); peindre();
  });
  new MutationObserver(() => { const a = appVisible(); if (a !== courante) noter(a) }).observe(main, { subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { noter(null); envoyer(true) } else noter(appVisible()) });
  addEventListener('online', () => envoyer());
  setTimeout(envoyer, 4000);
  setInterval(() => { if (!document.hidden) envoyer() }, 60000);
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.SUIVI = { envoyer, instantane, type: typeAppareil };
})();
