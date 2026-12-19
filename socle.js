/* Socle v2.0.0 de « Mes sourates » : registre des applis, accueil en favoris, Bibliothèque,
   navigation, services communs (voix, gemini via relais PC1, suivi, réglages, photos, audios, rappels).
   Contrat : window.SOURATES = {register, apps, ouvrir, accueil, installer, desinstaller, favori, etat, services}.
   - Une appli s'ouvre sur une vue data-vue="<id>" avec un bouton data-role="repeter" (consigne parlée)
     et le bouton d'en-tête data-role="retour".
   - État dans localStorage 'sour-apps' = {v:1, installees:[], favoris:[]} ; au premier lancement les
     8 modules historiques sont installés et favoris. Aucune clé existante n'est renommée ni effacée :
     la désinstallation NE touche jamais aux données des applis (sour-*, fr-prog, en-*, ar-*, sport-prog,
     kine-prog, argent-*, sour-audios, etc.). */
(() => {
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} },
  del(k) { try { localStorage.removeItem(k) } catch (e) {} }
};
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids.filter(k => k != null && k !== false)); return e };
const byId = id => document.getElementById(id);
const DEF8 = ['coran', 'francais', 'anglais', 'arabe', 'bouger', 'kine', 'audios', 'argent'];
const CATS = ['foi', 'langues', 'cuisine', 'maison', 'sante', 'famille', 'confort'];
const CAT_NOM = { foi: '🕌 Foi', langues: '🗣️ Langues', cuisine: '🍲 Cuisine', maison: '🏠 Maison', sante: '❤️ Santé', famille: '👨‍👩‍👦 Famille', confort: '👓 Confort' };

/* ---------- état ---------- */
let state = LS.get('sour-apps', null);
if (!state || state.v !== 1 || !Array.isArray(state.installees) || !Array.isArray(state.favoris)) {
  state = { v: 1, installees: [...DEF8], favoris: [...DEF8] };
  LS.set('sour-apps', state); // migration additive : aucune clé existante touchée
}
if (!Array.isArray(state.retirees)) state.retirees = []; // v2.0.16 : applis éliminées de la Bibliothèque (leurs données ne sont jamais effacées)
if (!Array.isArray(state.etoiles)) state.etoiles = []; // favoris étoilés ; 'favoris' = sur l'accueil, dans l'ordre affiché
const save = () => LS.set('sour-apps', state);
const verrouLocal = () => LS.get('sour-verrou', false) === true && !(window.SOURATES && window.SOURATES.adminActif);

/* ---------- registre ---------- */
const REG = new Map();
function register(app) {
  if (!app || !app.id) return null;
  app.numeros = app.numeros || (app.numero != null ? [app.numero] : []);
  if (app.numero != null && !app.numeros.includes(app.numero)) app.numeros.push(app.numero);
  REG.set(app.id, app);
  return app;
}
const apps = () => [...REG.values()].filter(a => !state.retirees.includes(a.id));
function etat(id) {
  const a = REG.get(id);
  if (!a) return { installe: false, favori: false, etoile: false };
  const inst = state.installees.includes(id);
  const acc = inst && state.favoris.includes(id);
  return { installe: inst, favori: acc, etoile: acc && state.etoiles.includes(id) };
}
async function installer(id) {
  if (!REG.has(id)) return false;
  if (verrouLocal()) return false; // verrou admin : on bloque l'action au lieu de l'annuler à la sync suivante
  if (grisee(id) && !(window.SOURATES && window.SOURATES.adminActif)) return false; // coquille « À remplir » : visible, pas installable
  if (!state.installees.includes(id)) { state.installees.push(id); save(); }
  repeindre();
  return true;
}
async function desinstaller(id) {
  // ne supprime JAMAIS les données de l'appli : seulement l'état d'installation
  if (verrouLocal()) return false;
  if (window.MAMA?.protege?.(id)) return false; // les 3 cartes principales sont protégées hors admin
  state.installees = state.installees.filter(x => x !== id);
  state.favoris = state.favoris.filter(x => x !== id);
  state.etoiles = state.etoiles.filter(x => x !== id);
  save(); repeindre();
  return true;
}
function favori(id, on) {
  on = on !== false;
  if (verrouLocal()) return etat(id);
  if (!on && window.MAMA?.protege?.(id)) return etat(id);
  if (on && !state.installees.includes(id)) state.installees.push(id);
  if (on) { if (!state.favoris.includes(id)) state.favoris.push(id) }
  else { state.favoris = state.favoris.filter(x => x !== id); state.etoiles = state.etoiles.filter(x => x !== id) }
  save(); repeindre();
  return etat(id);
}
function etoile(id, on) {
  if (verrouLocal()) return etat(id);
  if (on) { favori(id, true); if (!state.etoiles.includes(id)) state.etoiles.push(id) }
  else state.etoiles = state.etoiles.filter(x => x !== id);
  save(); repeindre();
  return etat(id);
}

/* ---------- services ---------- */
async function gemini(app, parts, json) {
  // 1) relais PC1 (même origine, servi par tailscale serve --set-path=/gemini)
  try {
    const r = await fetch('/gemini/generer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app, parts, json: !!json }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j && j.ok) return { ok: true, texte: j.texte };
    if (j && j.code) return { ok: false, code: j.code };
  } catch (e) { /* relais absent : on tente la clé locale */ }
  // 2) clé API des Réglages (secours)
  const cfg = window.APP && window.APP.cfg ? window.APP.cfg() : null;
  if (cfg && cfg.key) {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cfg.model || 'gemini-flash-latest') + ':generateContent', {
        method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
        body: JSON.stringify({ contents: [{ parts: parts.map(p => p.text ? { text: p.text } : { inline_data: { mime_type: p.mime, data: p.data } }) }], generationConfig: { temperature: 0, responseMimeType: json ? 'application/json' : undefined } })
      });
      const j = await r.json();
      clearTimeout(to);
      if (r.ok) return { ok: true, texte: (j.candidates[0].content.parts || []).map(p => p.text || '').join('') };
      return { ok: false, code: r.status === 429 ? 'quota' : 'cle' };
    } catch (e) { return { ok: false, code: 'service' } }
  }
  return { ok: false, code: 'cle' };
}
function stats(type, app, n, ref) {
  const ev = { t: Date.now(), appareil: LS.get('sour-appareil', null) || (() => { const x = 'a' + Math.random().toString(36).slice(2, 10); LS.set('sour-appareil', x); return x })(), app: app || '', type, n: n || 0, ref: ref || '' };
  const log = LS.get('sour-suivi', []); log.push(ev); if (log.length > 2000) log.splice(0, log.length - 2000); LS.set('sour-suivi', log);
}
async function reglages() {
  try {
    const r = await fetch('/suivi/reglages', { cache: 'no-store' });
    if (r.ok) { const j = await r.json(); LS.set('sour-reglages', { t: Date.now(), data: j }); return j; }
  } catch (e) {}
  return LS.get('sour-reglages', {}).data || {};
}
const services = {
  voix: null, // branché à l'init (window.VOIX)
  gemini, stats, reglages,
  audios: () => window.AUDIOS,
  rappels: {
    tous: () => LS.get('sour-rappels', []),
    ajouter: r => { const l = LS.get('sour-rappels', []); l.push(Object.assign({ id: 'r' + Date.now(), fait: false }, r)); LS.set('sour-rappels', l); return l },
    supprimer: id => LS.set('sour-rappels', LS.get('sour-rappels', []).filter(r => r.id !== id)),
    basculer: id => { const l = LS.get('sour-rappels', []); const r = l.find(x => x.id === id); if (r) r.fait = !r.fait; LS.set('sour-rappels', l) }
  },
  photos: {
    // renvoie une dataURL jpeg, ou null si caméra refusée/absente
    prendre: async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        const flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        const v = el('video'); v.muted = true; v.playsInline = true;
        await v.play ? (v.srcObject = flux, await v.play().catch(() => {})) : null;
        await new Promise(r => { if (v.readyState >= 2) r(); else v.onloadeddata = r });
        const c = el('canvas'); c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        flux.getTracks().forEach(t => t.stop());
        return c.toDataURL('image/jpeg', 0.8);
      } catch (e) { return null }
    }
  },
  micro: {
    // enregistre un audio (webm/wav) ; résout {blob, duree} ou null si refusé
    enregistrer: async (maxMs) => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return null;
        const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(flux), morceaux = [], debut = Date.now();
        const p = new Promise(res => {
          mr.ondataavailable = e => { if (e.data.size) morceaux.push(e.data) };
          mr.onstop = () => { flux.getTracks().forEach(t => t.stop()); res({ blob: new Blob(morceaux, { type: mr.mimeType || 'audio/webm' }), duree: (Date.now() - debut) / 1000 }) };
        });
        const stop = () => { if (mr.state !== 'inactive') mr.stop() };
        const fini = el('button', { type: 'button', className: 'big primary', textContent: '⏹ J\u2019ai fini' });
        fini.addEventListener('click', stop);
        const voile = el('div', { id: 'micro-voile', className: 'voile' }, el('div', { className: 'feuille' }, el('p', { textContent: '🎤 Je vous écoute… Parlez, puis touchez « J\u2019ai fini ».' }), fini));
        mr.start(1000);
        document.body.append(voile);
        const limite = setTimeout(stop, maxMs || 120000);
        const r = await p;
        clearTimeout(limite); voile.remove();
        return r;
      } catch (e) { return null }
    }
  }
};

/* ---------- vues ---------- */
function assureVue(a) {
  let vue = a.vueId ? byId(a.vueId) : a._vue;
  if (!vue) {
    vue = el('section', { className: 'view appvue', id: 'v-app-' + a.id });
    vue.setAttribute('data-vue', a.id);
    document.querySelector('main').append(vue);
    a._vue = vue;
  }
  vue.setAttribute('data-vue', a.id);
  vue.classList.add('appvue');
  return vue;
}
function barreConsigne(vue, a) {
  if (vue.querySelector('.appbar')) return;
  const cons = a.consigne || a.nom.fr;
  const p = el('p', { className: 'consigne', textContent: cons });
  p.setAttribute('data-consigne-fr', cons);
  if (a.consigneAr) p.setAttribute('data-consigne-ar', a.consigneAr);
  const b = el('button', { type: 'button', className: 'big ghost', textContent: '🔊 Répéter' });
  b.setAttribute('data-role', 'repeter');
  b.addEventListener('click', () => { if (services.voix) services.voix.say(cons, 'fr') });
  vue.prepend(el('div', { className: 'appbar' }, p, b));
}
/* v2.0.21 : applis « grisées » = coquilles pas encore remplies. Liste réglable par l'admin (officiel.grisees), copie locale 'sour-grisees'. */
const GRISEES_DEF = ['prieres', 'histoires-prophetes', 'appareils', 'rendez-vous', 'whatsapp-raccourcis', 'defis-famille', 'plats-sante', 'glycemie-bt', 'meteo', 'coran-sens'];
const grisees = () => { const g = LS.get('sour-grisees', null); return Array.isArray(g) ? g : [...GRISEES_DEF] };
const grisee = id => grisees().includes(id);
function setGrisees(l) { const next = Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; if (JSON.stringify(grisees()) === JSON.stringify(next)) return; LS.set('sour-grisees', next); repeindre() }
function avisGrise(a) {
  const ok = el('button', { type: 'button', className: 'big primary', textContent: 'OK' });
  const v = el('div', { className: 'voile' }, el('div', { className: 'feuille' }, el('p', { textContent: '🚧 « ' + a.nom.fr + ' » n\u2019est pas encore prête. Kamel doit encore la remplir.' }), ok));
  ok.addEventListener('click', () => v.remove());
  document.body.append(v);
  if (services.voix) services.voix.say('Cette appli n\u2019est pas encore prête.', 'fr');
}
function ouvrir(id) {
  const a = REG.get(id);
  if (!a) return;
  if (!a.transversal && grisee(id) && !(window.SOURATES && window.SOURATES.adminActif)) { avisGrise(a); return }
  if (window.__sourStopMedia) { try { window.__sourStopMedia() } catch (e) {} }
  (window.__sourStops || []).forEach(f => { try { f() } catch (e) {} });
  const vue = assureVue(a);
  detail = false;
  try { if (a.ouvrir) a.ouvrir(vue, services) } catch (e) { console.warn('ouvrir ' + id, e) }
  barreConsigne(vue, a);
  window.APP.title(a.nom.fr);
  window.APP.show(vue.id);
  stats('ouvre', id);
  LS.set('sour-etat', { app: id, t: Date.now() });
}

/* ---------- accueil : Favoris puis Mes applis, rangeables ---------- */
const nomDe = id => REG.get(id)?.nom.fr || id;
const bouton = (action, txt, cls, label) => { const b = el('button', { type: 'button', className: cls || '', textContent: txt }); b.setAttribute('data-action', action); if (label) b.setAttribute('aria-label', label); return b };
const colonnes = () => LS.get('sour-taille', innerWidth < 600 ? 2 : 3);
const surAccueil = () => state.favoris.filter(id => REG.has(id) && !REG.get(id).transversal && state.installees.includes(id));
function tuile(id) {
  const a = REG.get(id), e = etat(id);
  const t = el('div', { className: 'htile' + (grisee(id) ? ' grisee' : '') });
  t.setAttribute('data-tuile', id);
  const ouvre = bouton('ouvrir', '', 'ht-ouvrir');
  ouvre.append(el('span', { className: 'ico', textContent: a.icone || '📦' }), el('span', { className: 'fr', textContent: a.nom.fr }));
  if (grisee(id)) ouvre.append(el('span', { className: 'gbadge', textContent: '🚧 À remplir' }));
  t.append(ouvre,
    bouton('gerer', '⋮', 'coin ht-menu', 'Gérer ' + a.nom.fr),
    bouton('etoile', e.etoile ? '★' : '☆', 'coin ht-etoile' + (e.etoile ? ' on' : ''), (e.etoile ? 'Retirer des favoris : ' : 'Mettre en favori : ') + a.nom.fr));
  return t;
}
function peindreAccueil() {
  const c = byId('tuiles'); if (!c || glisse) return;
  if (window.MAMA?.peindreAccueil) { window.MAMA.peindreAccueil(c); return; } // v2.1 : Top 3 + jauges, les autres applis restent dans la Bibliothèque
  const tous = surAccueil();
  const fav = state.etoiles.filter(id => tous.includes(id)), autres = tous.filter(id => !fav.includes(id));
  const zone = (nom, ids, vide) => {
    const g = el('div', { className: 'hgrille' });
    g.setAttribute('data-zone', nom);
    g.style.setProperty('--cols', colonnes());
    g.append(...ids.map(tuile));
    if (!ids.length && vide) g.append(el('p', { className: 'hvide', textContent: vide }));
    return g;
  };
  const dernier = LS.get('sour-etat', {}).app;
  const reprendre = dernier && REG.has(dernier) && !REG.get(dernier).transversal && state.installees.includes(dernier)
    ? bouton('ouvrir', '▶ Continuer : ' + nomDe(dernier), 'big primary reprendre') : null;
  if (reprendre) reprendre.setAttribute('data-app', dernier);
  const verrou = LS.get('sour-verrou', false);
  const outils = el('div', { className: 'houtils' }, bouton('taille', '🔍 Taille des dessins'), bouton('verrou', verrou ? '🔒 Rangement bloqué' : '✋ Rangement libre'));
  c.replaceChildren(...[reprendre,
    el('h3', { className: 'bcat', textContent: '⭐ Favoris' }), zone('etoiles', fav, 'Touchez ☆ sur une appli pour la mettre ici.'),
    el('h3', { className: 'bcat', textContent: 'Mes applis' }), zone('autres', autres),
    tous.length ? outils : null].filter(Boolean));
  const vide = byId('tuiles-vide'); if (vide) vide.hidden = tous.length > 0;
}
function accueil() {
  peindreAccueil();
  window.APP.title('Mes sourates');
  window.APP.show('v-home');
  stats('ouvre', 'accueil');
}

/* ---------- maintenir puis déplacer ---------- */
let glisse = null, finGlisse = 0;
function appui(e) {
  const t = e.target.closest('.htile');
  if (!t || glisse || e.target.closest('.coin') || LS.get('sour-verrou', false) || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const x = e.clientX, y = e.clientY, pid = e.pointerId;
  const annuler = () => { clearTimeout(minuteur); removeEventListener('pointermove', bouge); removeEventListener('pointerup', annuler); removeEventListener('pointercancel', annuler) };
  const bouge = ev => { if (ev.pointerId === pid && Math.hypot(ev.clientX - x, ev.clientY - y) > 14) annuler() };
  const minuteur = setTimeout(() => { annuler(); if (t.isConnected) soulever(t, x, y, pid) }, 500);
  addEventListener('pointermove', bouge); addEventListener('pointerup', annuler); addEventListener('pointercancel', annuler);
}
function soulever(t, x, y, pid) {
  const r = t.getBoundingClientRect(), ombre = t.cloneNode(true);
  ombre.removeAttribute('data-tuile');
  ombre.classList.add('fantome');
  Object.assign(ombre.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.append(ombre);
  t.classList.add('vide');
  try { navigator.vibrate?.(40) } catch (e) {}
  const dx = x - r.left, dy = y - r.top;
  const bouger = ev => {
    if (ev.pointerId !== pid) return;
    ombre.style.left = (ev.clientX - dx) + 'px'; ombre.style.top = (ev.clientY - dy) + 'px';
    const sous = document.elementFromPoint(ev.clientX, ev.clientY);
    const cible = sous?.closest('.htile'), zone = sous?.closest('[data-zone]');
    if (cible && cible !== t) { const c = cible.getBoundingClientRect(); cible[ev.clientX > c.left + c.width / 2 ? 'after' : 'before'](t) }
    else if (!cible && zone && zone !== t.parentElement) { zone.querySelector('.hvide')?.remove(); zone.append(t) }
    if (ev.clientY < 110) scrollBy(0, -14); else if (ev.clientY > innerHeight - 120) scrollBy(0, 14);
  };
  const poser = ev => {
    if (ev && ev.pointerId !== pid) return;
    removeEventListener('pointermove', bouger); removeEventListener('pointerup', poser); removeEventListener('pointercancel', poser);
    ombre.remove(); t.classList.remove('vide');
    const ordre = z => [...document.querySelectorAll('#tuiles [data-zone="' + z + '"] [data-tuile]')].map(n => n.dataset.tuile);
    const fav = ordre('etoiles'), autres = ordre('autres');
    state.etoiles = fav;
    state.favoris = [...fav, ...autres, ...state.favoris.filter(id => !fav.includes(id) && !autres.includes(id))];
    save(); glisse = null; finGlisse = Date.now(); peindreAccueil();
  };
  glisse = { poser };
  addEventListener('pointermove', bouger); addEventListener('pointerup', poser); addEventListener('pointercancel', poser);
}

/* ---------- petite bulle de message, avec « Annuler » ---------- */
let minuteurBulle = 0;
function dire(texte, annulation) {
  byId('bulle')?.remove();
  const b = el('div', { id: 'bulle' }, el('span', { textContent: texte }));
  b.setAttribute('role', 'status');
  if (annulation) {
    const u = el('button', { type: 'button', textContent: '↩ Annuler' });
    u.addEventListener('click', () => { state = JSON.parse(annulation); save(); b.remove(); repeindre() });
    b.append(u);
  }
  document.body.append(b);
  clearTimeout(minuteurBulle);
  minuteurBulle = setTimeout(() => b.remove(), annulation ? 8000 : 3000);
}
function repeindre() { peindreAccueil(); peindreBiblio(); peindreEtoile() }

/* ---------- actions communes : accueil, bibliothèque, fiche ---------- */
function deplacer(id, pas) {
  const liste = state.etoiles.includes(id) ? state.etoiles : surAccueil().filter(x => !state.etoiles.includes(x));
  const i = liste.indexOf(id), j = i + pas;
  if (i < 0 || j < 0 || j >= liste.length) return;
  const a = state.favoris.indexOf(liste[i]), b = state.favoris.indexOf(liste[j]);
  if (state.etoiles.includes(id)) [state.etoiles[i], state.etoiles[j]] = [state.etoiles[j], state.etoiles[i]];
  [state.favoris[a], state.favoris[b]] = [state.favoris[b], state.favoris[a]];
  save(); repeindre();
}
function basculerEtoile(id) {
  if (verrouLocal()) return dire('Kamel a verrouillé les favoris dans le mode admin.');
  const avant = JSON.stringify(state), on = !etat(id).etoile;
  etoile(id, on);
  dire(on ? '★ ' + nomDe(id) + ' est dans les favoris' : nomDe(id) + ' n’est plus dans les favoris', avant);
}
function fiche(id) {
  const a = REG.get(id); if (!a) return;
  byId('bfiche')?.remove();
  const e = etat(id);
  const acts = el('div', { className: 'tools' });
  const bloque = verrouLocal(), protege = bloque || window.MAMA?.protege?.(id);
  if (e.installe) {
    acts.append(bouton('ouvrir', '▶ Ouvrir', 'big primary'));
    if (!bloque) acts.append(bouton('etoile', e.etoile ? '★ Retirer des favoris' : '☆ Mettre en favori', 'big ghost'));
    if (!protege) acts.append(bouton('accueil', e.favori ? '➖ Retirer de l’accueil' : '➕ Mettre sur l’accueil', 'big ghost'));
    if (e.favori && !protege) acts.append(bouton('avancer', '◀ Avancer', 'big ghost'), bouton('reculer', 'Reculer ▶', 'big ghost'));
    acts.append(bouton('nom', '🔊 Écouter le nom', 'big ghost'));
    if (!protege) acts.append(bouton('desinstaller', '🗑 Désinstaller', 'big ghost'));
  } else if (bloque || (grisee(id) && !(window.SOURATES && window.SOURATES.adminActif))) {
    const b = bouton(bloque ? 'verrou' : 'grisee', bloque ? '🔒 Réglage admin' : '🚧 À remplir', 'big ghost'); b.disabled = true; acts.append(b, bouton('nom', '🔊 Écouter le nom', 'big ghost'));
  } else acts.append(bouton('installer', '⬇ Installer', 'big primary'), bouton('nom', '🔊 Écouter le nom', 'big ghost'));
  acts.append(bouton('fermer', '✕ Fermer', 'big ghost'));
  const voile = el('div', { id: 'bfiche', className: 'voile' });
  const feuille = el('div', { className: 'feuille' }, el('h2', { textContent: (a.icone || '📦') + ' ' + a.nom.fr }), el('p', { textContent: a.meta || '' }),
    el('p', { className: 'betat', textContent: !e.installe ? 'Pas encore installée' : (e.favori ? 'Sur l’accueil' + (e.etoile ? ', en favori' : '') : 'Installée, pas sur l’accueil') }), acts);
  feuille.setAttribute('data-app', id);
  voile.append(feuille);
  voile.addEventListener('click', ev => { if (ev.target === voile) voile.remove(); else clic2(ev) });
  document.body.append(voile);
}
async function clic2(ev) {
  if (Date.now() - finGlisse < 400) return;
  const f = ev.target.closest('[data-filtre]');
  if (f) { filtre = f.getAttribute('data-filtre'); peindreBiblio(); return }
  const b = ev.target.closest('[data-action]');
  const act0 = b && b.getAttribute('data-action');
  if (act0 === 'selmode') { selMode = true; selSet.clear(); peindreBiblio(); return }
  if (act0 === 'annulsel') { selMode = false; selSet.clear(); peindreBiblio(); return }
  if (act0 === 'toutsel') { document.querySelectorAll('#biblio-liste .btile').forEach(t => selSet.add(t.getAttribute('data-app'))); peindreBiblio(); return }
  if (act0 === 'restaurer') {
    if (verrouLocal()) return dire('Kamel a verrouillé la Bibliothèque dans le mode admin.');
    if (!state.retirees.length) return;
    if (!window.confirm('Remettre les ' + state.retirees.length + ' applis éliminées dans la Bibliothèque ?')) return;
    state.retirees = []; save(); peindreBiblio(); dire('Applis remises dans la Bibliothèque'); return;
  }
  if (act0 === 'eliminer') {
    if (verrouLocal()) return dire('Kamel a verrouillé la Bibliothèque dans le mode admin.');
    const ids = [...selSet].filter(id => REG.has(id)); if (!ids.length) return;
    const noms = ids.slice(0, 6).map(nomDe).join(', ') + (ids.length > 6 ? '…' : '');
    if (!window.confirm('Éliminer définitivement ' + ids.length + ' appli(s) de la Bibliothèque ?\n' + noms + '\n\nElles disparaissent de l’accueil et de la Bibliothèque. Votre travail déjà fait est gardé.')) return;
    for (const id of ids) {
      if (!state.retirees.includes(id)) state.retirees.push(id);
      state.installees = state.installees.filter(x => x !== id);
      state.favoris = state.favoris.filter(x => x !== id);
      state.etoiles = state.etoiles.filter(x => x !== id);
      try { stats('elimine', id) } catch (e) {}
    }
    save(); selMode = false; selSet.clear(); repeindre(); peindreBiblio();
    dire(ids.length + ' appli(s) éliminée(s)'); return;
  }
  if (selMode) {
    const tt = ev.target.closest('#biblio-liste .btile');
    if (tt) { const id = tt.getAttribute('data-app'); if (selSet.has(id)) selSet.delete(id); else selSet.add(id); peindreBiblio(); return }
  }
  if (!b) return;
  const act = b.getAttribute('data-action');
  if (act === 'taille') { LS.set('sour-taille', colonnes() % 3 + 1); peindreAccueil(); return }
  if (act === 'verrou') { if (verrouLocal()) return dire('Kamel a verrouillé ce réglage dans le mode admin.'); LS.set('sour-verrou', !LS.get('sour-verrou', false)); peindreAccueil(); dire(LS.get('sour-verrou') ? '🔒 Les applis ne bougent plus' : '✋ Maintenez une appli pour la déplacer'); return }
  const porteur = b.closest('[data-app],[data-tuile]');
  const id = porteur && (porteur.getAttribute('data-app') || porteur.getAttribute('data-tuile')); if (!id) return;
  const dansFiche = !!b.closest('#bfiche');
  const fermer = () => byId('bfiche')?.remove();
  const avant = JSON.stringify(state);
  if (act === 'gerer') fiche(id);
  else if (act === 'fermer') fermer();
  else if (act === 'ouvrir') { fermer(); ouvrir(id) }
  else if (act === 'nom') window.VOIX?.say(nomDe(id), 'fr');
  else if (act === 'installer') { const ok = await installer(id); if (!ok) { dire(verrouLocal() ? 'Kamel a verrouillé les installations. Il peut les autoriser dans le mode admin.' : nomDe(id) + ' n’est pas encore prête : Kamel doit la remplir.'); return; } favori(id, true); dire(nomDe(id) + ' est installée', avant); if (dansFiche) fiche(id) }
  else if (act === 'etoile') { basculerEtoile(id); if (dansFiche) fiche(id) }
  else if (act === 'accueil') { const on = !etat(id).favori; favori(id, on); dire(nomDe(id) + (on ? ' est sur l’accueil' : ' retirée de l’accueil'), avant); fermer() }
  else if (act === 'avancer') deplacer(id, -1);
  else if (act === 'reculer') deplacer(id, 1);
  else if (act === 'desinstaller') { const ok = await desinstaller(id); fermer(); dire(ok ? nomDe(id) + ' désinstallée (rien n’est effacé)' : verrouLocal() ? 'Kamel a verrouillé les désinstallations.' : 'Cette carte principale est protégée. Kamel peut la changer dans le mode admin.', ok ? avant : null) }
}

/* ---------- bibliothèque : une seule page, 3 applis par ligne ---------- */
let biblioY = 0, filtre = 'tout', selMode = false;
const selSet = new Set();
function peindreBiblio() {
  const liste = byId('biblio-liste'); if (!liste) return;
  const top3 = new Set(window.MAMA?.reglages?.().top3 || []);
  const tous = apps().filter(a => !a.transversal && !top3.has(a.id)).sort((x, y) => (CATS.indexOf(x.categorie) - CATS.indexOf(y.categorie)) || x.nom.fr.localeCompare(y.nom.fr, 'fr'));
  const puces = el('div', { className: 'bpuces' });
  [['tout', 'Tout'], ['etoiles', '⭐ Favoris'], ...CATS.map(c => [c, CAT_NOM[c]])].forEach(([k, nom]) => {
    const p = el('button', { type: 'button', textContent: nom, className: filtre === k ? 'on' : '' });
    p.setAttribute('data-filtre', k); puces.append(p);
  });
  const outils = el('div', { className: 'bpuces bsel' });
  if (!selMode) {
    outils.append(bouton('selmode', '☑ Choisir plusieurs', ''));
    if (state.retirees.length) outils.append(bouton('restaurer', '↩ Remettre les éliminées (' + state.retirees.length + ')', ''));
  } else {
    const n = selSet.size;
    const el1 = bouton('eliminer', '🗑 Éliminer définitivement (' + n + ')', 'danger'); if (!n) el1.disabled = true;
    outils.append(el1, bouton('toutsel', '☑ Tout choisir', ''), bouton('annulsel', '✖ Terminer', ''));
  }
  const blocs = [puces, outils];
  if (selMode) blocs.push(el('p', { className: 'lead', textContent: 'Touchez les applis à éliminer : elles se cochent. Puis touchez « Éliminer définitivement ».' }));
  CATS.forEach(cat => {
    const l = tous.filter(a => a.categorie === cat && (filtre === 'tout' || filtre === cat || (filtre === 'etoiles' && etat(a.id).etoile))); if (!l.length) return;
    const grille = el('div', { className: 'bgrille' });
    l.forEach(a => {
      const e = etat(a.id);
      const t = el('div', { className: 'btile' + (e.installe ? ' inst' : '') + (grisee(a.id) ? ' grisee' : '') + (selMode ? ' selmode' : '') + (selMode && selSet.has(a.id) ? ' sel' : '') });
      if (selMode) t.append(el('span', { className: 'selcase', textContent: selSet.has(a.id) ? '✔' : '' }));
      t.setAttribute('data-app', a.id);
      const haut = bouton('gerer', '', 'btile-haut', a.nom.fr + ' : en savoir plus');
      haut.append(el('span', { className: 'bico', textContent: a.icone || '📦' }), el('span', { className: 'bnom', textContent: a.nom.fr }));
      if (grisee(a.id)) haut.append(el('span', { className: 'gbadge', textContent: '🚧 À remplir' }));
      const action = e.installe ? bouton('ouvrir', '▶ Ouvrir', 'btile-act') : verrouLocal() ? bouton('verrou', '🔒 Admin', 'btile-act')
        : grisee(a.id) && !(window.SOURATES && window.SOURATES.adminActif) ? bouton('grisee', '🚧 À remplir', 'btile-act') : bouton('installer', '⬇ Installer', 'btile-act plein');
      if (['grisee', 'verrou'].includes(action.getAttribute('data-action'))) action.disabled = true;
      t.append(haut, ...(!verrouLocal() ? [bouton('etoile', e.etoile ? '★' : '☆', 'coin ht-etoile' + (e.etoile ? ' on' : ''), 'Favori : ' + a.nom.fr)] : []), action);
      grille.append(t);
    });
    blocs.push(el('h3', { className: 'bcat', textContent: CAT_NOM[cat] }), grille);
  });
  if (blocs.length === 1) blocs.push(el('p', { className: 'lead', textContent: 'Aucun favori pour le moment : touchez ☆ sur une appli.' }));
  liste.replaceChildren(...blocs);
}
function biblioOuvrir() {
  selMode = false; selSet.clear();
  peindreBiblio();
  window.APP.title('Bibliothèque');
  window.APP.show('v-biblio');
  stats('ouvre', 'bibliotheque');
}

/* ---------- Retour : bouton flottant et bouton « retour » d'Android ---------- */
const AVEC_DETAIL = ['coran-repeter', 'coran-indices', 'coran-sens', 'ecriture-guidee', 'invoc-moment', 'mots-maison', 'recettes-sante', 'dialogues', 'tajwid'];
let origine = 'accueil', detail = false, menuLangue = '';
const vueActive = () => document.querySelector('main .view.on')?.id || 'v-home';
const clic = id => { const b = byId(id); if (b) b.click(); return !!b };
function quitter() {
  if (origine === 'biblio') { origine = 'accueil'; biblioOuvrir(); scrollTo(0, biblioY) }
  else clic('home');
}
function retour() {
  const v = vueActive();
  try { window.VOIX?.stop(); window.CA?.stop(); window.__sourStopMedia?.(); (window.__sourStops || []).forEach(f => { try { f() } catch (e) {} }) } catch (e) {}
  if (v.startsWith('v-app-')) {
    if (detail) ouvrir(v.slice(6)); else quitter();
    return;
  }
  if (v === 'v-ex') { clic('exback'); return }
  if (v === 'v-mode') { clic('mback'); return }
  if (v === 'v-coran') { if (!(window.CN && CN.back())) quitter(); return }
  const lang = v.match(/^(fr|en|ar)-(n|voir|q|w|end)$/);
  if (lang) {
    const [, l, ecran] = lang;
    if (ecran === 'n') { if (!clic(l + '-back')) quitter() }
    else window.APP.show(ecran === 'end' ? l : (menuLangue.startsWith(l) ? menuLangue : l));
    return;
  }
  const corps = v.match(/^(sp|ki)-(.+)$/);
  if (corps && corps[2] !== 'home') { clic('go-' + corps[1]); return }
  quitter();
}
/* ce qui est ouvert par-dessus l'écran se ferme en premier */
function fermerDessus() {
  if (window.EPAULE?.actif()) { dire('Pour sortir, touchez « ✖ Quitter » en haut'); return true }
  if (glisse) { glisse.poser(); return true }
  const micro = document.querySelector('#micro-voile button'); if (micro) { micro.click(); return true }
  if (byId('au-rec')) { dire('Touchez « Envoyer » ou « Annuler »'); return true }
  const f = byId('bfiche'); if (f) { f.remove(); return true }
  return false;
}
let minuteurSortie = 0;
const armer = () => { if (!history.state || !history.state.sour) history.pushState({ sour: 1 }, '') };
function retourSysteme() {
  if (history.state && history.state.sour) return;
  if (byId('lock') && !byId('lock').hidden) return;
  clearTimeout(minuteurSortie);
  if (fermerDessus()) { armer(); return }
  if (vueActive() !== 'v-home') { retour(); armer(); return }
  dire('Touchez encore « retour » pour quitter');
  minuteurSortie = setTimeout(armer, 2500);
}

/* ---------- étoile d'en-tête ---------- */
function appDe(v) {
  if (v.startsWith('v-app-')) return v.slice(6);
  if (/^v-(coran|mode|ex)$/.test(v)) return 'coran';
  const l = v.match(/^(fr|en|ar)(-(n|voir|q|w|end))?$/); if (l) return { fr: 'francais', en: 'anglais', ar: 'arabe' }[l[1]];
  if (v.startsWith('sp-')) return 'bouger';
  if (v.startsWith('ki-')) return 'kine';
  return { 'v-audios': 'audios', 'argent-ecran': 'argent' }[v] || null;
}
function peindreEtoile() {
  const b = byId('etoile-tete'); if (!b) return;
  const id = appDe(vueActive());
  b.hidden = !id || !REG.has(id);
  if (b.hidden) return;
  const on = etat(id).etoile;
  b.textContent = on ? '★' : '☆';
  b.classList.toggle('on', on);
  b.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Mettre en favori');
}

function installerNavigation() {
  const fab = el('button', { type: 'button', id: 'retour-fab', textContent: '← Retour', hidden: true });
  fab.addEventListener('click', retour);
  document.body.append(fab);
  const et = el('button', { type: 'button', id: 'etoile-tete', textContent: '☆', hidden: true });
  et.addEventListener('click', () => { const id = appDe(vueActive()); if (id) basculerEtoile(id) });
  document.querySelector('header').append(et);
  const t = byId('tuiles');
  t.addEventListener('click', clic2);
  t.addEventListener('pointerdown', appui);
  t.addEventListener('contextmenu', e => e.preventDefault());
  t.addEventListener('dragstart', e => e.preventDefault());
  t.addEventListener('touchmove', e => { if (glisse) e.preventDefault() }, { passive: false });
  byId('biblio-liste')?.addEventListener('click', clic2);
  // Android : « retour » recule dans l'appli au lieu de la quitter (armé au premier toucher)
  addEventListener('popstate', retourSysteme);
  addEventListener('pointerup', armer, true);
  addEventListener('click', armer, true);
  let avant = 'v-home';
  new MutationObserver(() => {
    const v = vueActive(); if (v === avant) return;
    if (v.startsWith('v-app-') || v === 'v-coran' || v === 'fr' || v === 'en' || v === 'ar' || /^(sp|ki)-home$|^v-audios$|^argent-ecran$/.test(v)) {
      if (avant === 'v-biblio') origine = 'biblio';
      else if (avant === 'v-home') origine = 'accueil';
    }
    if (/^(fr|en|ar)(-n)?$/.test(v)) menuLangue = v;
    avant = v; fab.hidden = v === 'v-home';
    if (v === 'v-home') { origine = 'accueil'; peindreAccueil() }
    peindreEtoile();
  }).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  // mémorise la position dans la bibliothèque, et si une appli a ouvert un sous-écran
  document.addEventListener('click', e => {
    const v = vueActive();
    if (v === 'v-biblio') biblioY = scrollY;
    else if (v.startsWith('v-app-') && AVEC_DETAIL.includes(v.slice(6)) && e.target.closest('.card, .startg button')) detail = true;
  }, true);
}

/* ---------- modules existants + transversaux ---------- */
function regExistant(id, nom, icone, categorie, vueId, trigger, consigne, meta) {
  register({
    id, numero: null, nom: { fr: nom }, icone, categorie, vueId, consigne, meta,
    stockage: [],
    ouvrir() { const t = byId(trigger); if (t) t.click(); else window.APP.show(vueId) }
  });
}
function initModules() {
  if (!REG.has('coran')) regExistant('coran', 'Apprentissage du Coran', '📖', 'foi', 'v-coran', 'go-coran', 'Choisissez une sourate, puis un mode : recopier, de mémoire, ou plusieurs versets d\u2019un coup. Écrivez avec le stylet et touchez « Vérifier ».', 'Écrire les sourates avec le stylet');
  if (!REG.has('francais')) regExistant('francais', 'Apprentissage du français', '🇫🇷', 'langues', 'fr', 'go-fr', 'Choisissez une leçon. Écoutez, répétez à voix haute, puis écrivez. Touchez « Répéter » pour réentendre la consigne.', 'Écouter, lire et écrire le français');
  if (!REG.has('anglais')) regExistant('anglais', 'Apprentissage de l\u2019anglais', '🇬🇧', 'langues', 'en', 'go-en', 'Choisissez un thème. Écoutez le mot anglais, répétez, puis écrivez-le.', 'Écouter, répéter et écrire l\u2019anglais');
  if (!REG.has('arabe')) regExistant('arabe', 'Apprentissage de l\u2019arabe', '🌙', 'langues', 'ar', 'go-ar', 'Lettres, mots et phrases en arabe, une séance par jour.', 'Lettres, mots et phrases');
  if (!REG.has('bouger')) regExistant('bouger', 'Bouger chaque jour', '🧘‍♀️', 'sante', 'sp-home', 'go-sp', 'Choisissez un parcours doux. Suivez le personnage et respirez. Demandez à votre médecin si vous pouvez faire ces mouvements.', 'Mouvements doux guidés');
  if (!REG.has('kine')) regExistant('kine', 'Kiné douce', '🌿', 'sante', 'ki-home', 'go-ki', 'Exercices lents pour les jambes, le dos et les bras. Arrêtez dès que ça fait mal.', 'Exercices lents guidés');
  if (!REG.has('argent')) regExistant('argent', 'Argent', '💶', 'famille', 'argent-ecran', 'argent-carte', 'Le solde de vos comptes, lu à voix haute. Touchez « Masquer » pour cacher les montants.', 'Voir le solde des comptes');
  if (!REG.has('audios')) regExistant('audios', 'Mes audios', '🎧', 'famille', 'v-audios', 'au-carte-accueil', 'Touchez le gros bouton vert avec le micro, en bas de l\u2019accueil, pour enregistrer un message. Retrouvez vos messages ici.', 'Messages vocaux et leur texte');
}
const TRANSVERSAUX = [
  { id: 'focus', numero: 15, nom: { fr: 'Mode Focus' }, categorie: 'confort' },
  { id: 'regle-lecture', numero: 16, nom: { fr: 'Règle de lecture' }, categorie: 'confort' },
  { id: 'reglages-lecture', numero: 17, nom: { fr: 'Réglages de lecture' }, categorie: 'confort' },
  { id: 'assistance', numero: 28, nom: { fr: 'Assistance automatique' }, categorie: 'confort' },
  { id: 'suivi-kamel', numero: 30, nom: { fr: 'Suivi (Kamel)' }, categorie: 'confort' },
  { id: 'compagnon', numero: 55, nom: { fr: 'Compagnon animé' }, categorie: 'confort' },
  { id: 'themes', numero: 56, nom: { fr: 'Thèmes au choix' }, categorie: 'confort' },
  { id: 'commande-vocale', numero: 72, nom: { fr: 'Commander à la voix' }, categorie: 'confort' }
];

/* ---------- init ---------- */
function init() {
  services.voix = window.VOIX || null;
  initModules();
  TRANSVERSAUX.forEach(t => { if (!REG.has(t.id)) register(Object.assign({ transversal: true, nom: t.nom, categorie: t.categorie, ouvrir() {} }, t)) });
  // branchements globaux
  const homeBtn = byId('home'); if (homeBtn) homeBtn.setAttribute('data-role', 'retour');
  const gb = byId('go-biblio'); if (gb) gb.addEventListener('click', biblioOuvrir);
  const ga = byId('go-aide'); if (ga) ga.addEventListener('click', () => { window.APP.title('Aide'); window.APP.show('v-aide') });
  installerNavigation();
  // peindre l'accueil à chaque affichage de v-home
  const oshow = window.APP.show.bind(window.APP);
  window.APP.show = v => { oshow(v); if (v === 'v-home') peindreAccueil() };
  window.APP.home = accueil;
  peindreAccueil();
  peindreBiblio();
}

/* disposition officielle publiée par le mode admin */
function imposer(s) {
  const ret = Array.isArray(s.retirees) ? [...s.retirees] : [...(state.retirees || [])];
  const prochain = { v: 1, installees: s.installees.filter(x => !ret.includes(x)), favoris: s.favoris.filter(x => !ret.includes(x)), etoiles: (s.etoiles || []).filter(x => !ret.includes(x)), retirees: ret };
  const meme = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (state.v === 1 && meme(state.installees, prochain.installees) && meme(state.favoris, prochain.favoris) && meme(state.etoiles || [], prochain.etoiles) && meme(state.retirees || [], prochain.retirees)) return;
  state = prochain; save(); repeindre();
}
const disposition = () => JSON.parse(JSON.stringify(state));
const retirees = () => state.retirees.map(id => ({ id, nom: (REG.get(id) && REG.get(id).nom && REG.get(id).nom.fr) || id }));
window.SOURATES = { grisees, grisee, setGrisees, register, apps, ouvrir, accueil, installer, desinstaller, favori, etoile, etat, services, LS, imposer, disposition, retirees };
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', () => { services.voix = window.VOIX || services.voix; initModules(); peindreAccueil(); peindreBiblio(); });
})();
