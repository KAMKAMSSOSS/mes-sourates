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
const save = () => LS.set('sour-apps', state);

/* ---------- registre ---------- */
const REG = new Map();
function register(app) {
  if (!app || !app.id) return null;
  app.numeros = app.numeros || (app.numero != null ? [app.numero] : []);
  if (app.numero != null && !app.numeros.includes(app.numero)) app.numeros.push(app.numero);
  REG.set(app.id, app);
  return app;
}
const apps = () => [...REG.values()];
function etat(id) {
  const a = REG.get(id);
  if (!a) return { installe: false, favori: false };
  const inst = state.installees.includes(id);
  return { installe: inst, favori: inst && state.favoris.includes(id) };
}
async function installer(id) {
  if (!REG.has(id)) return false;
  if (!state.installees.includes(id)) { state.installees.push(id); save(); }
  peindreAccueil(); peindreBiblio();
  return true;
}
async function desinstaller(id) {
  // ne supprime JAMAIS les données de l'appli : seulement l'état d'installation
  state.installees = state.installees.filter(x => x !== id);
  state.favoris = state.favoris.filter(x => x !== id);
  save(); peindreAccueil(); peindreBiblio();
  return true;
}
function favori(id, on) {
  on = on !== false;
  if (on && !state.installees.includes(id)) state.installees.push(id);
  if (on) { if (!state.favoris.includes(id)) state.favoris.push(id) }
  else state.favoris = state.favoris.filter(x => x !== id);
  save(); peindreAccueil(); peindreBiblio();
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
  const log = LS.get('sour-suivi', []); log.push(ev); if (log.length > 200) log.splice(0, log.length - 200); LS.set('sour-suivi', log);
  try { fetch('/suivi/evenements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([ev]) }).catch(() => {}) } catch (e) {}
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
function ouvrir(id) {
  const a = REG.get(id);
  if (!a) return;
  if (window.__sourStopMedia) { try { window.__sourStopMedia() } catch (e) {} }
  const vue = assureVue(a);
  detail = false;
  try { if (a.ouvrir) a.ouvrir(vue, services) } catch (e) { console.warn('ouvrir ' + id, e) }
  barreConsigne(vue, a);
  window.APP.title(a.nom.fr);
  window.APP.show(vue.id);
  stats('ouvre', id);
  LS.set('sour-etat', { app: id, t: Date.now() });
}

/* ---------- accueil ---------- */
function tuiles() {
  return state.favoris.map(id => REG.get(id)).filter(a => a && !a.transversal && state.installees.includes(a.id));
}
function peindreAccueil() {
  const c = byId('tuiles'); if (!c) return;
  const l = tuiles();
  c.replaceChildren(...l.map(a => {
    const t = el('button', { type: 'button', className: 'card', textContent: '' });
    t.setAttribute('data-tuile', a.id);
    t.append(el('span', { className: 'ico', textContent: a.icone || '📦', 'aria-hidden': 'true' }),
      el('span', { className: 'fr', textContent: a.nom.fr }),
      el('span', { className: 'meta', textContent: a.meta || '' }));
    t.addEventListener('click', () => ouvrir(a.id));
    return t;
  }));
  const vide = byId('tuiles-vide'); if (vide) vide.hidden = l.length > 0;
}
function accueil() {
  peindreAccueil();
  window.APP.title('Mes sourates');
  window.APP.show('v-home');
  stats('ouvre', 'accueil');
}

/* ---------- bibliothèque : une seule page, 3 applis par ligne ---------- */
let biblioY = 0;
const bouton = (action, txt, cls) => { const b = el('button', { type: 'button', className: cls || '', textContent: txt }); b.setAttribute('data-action', action); return b };
function peindreBiblio() {
  const liste = byId('biblio-liste'); if (!liste) return;
  const tous = apps().filter(a => !a.transversal).sort((x, y) => (CATS.indexOf(x.categorie) - CATS.indexOf(y.categorie)) || x.nom.fr.localeCompare(y.nom.fr, 'fr'));
  const blocs = [];
  CATS.forEach(cat => {
    const l = tous.filter(a => a.categorie === cat); if (!l.length) return;
    const grille = el('div', { className: 'bgrille' });
    l.forEach(a => {
      const e = etat(a.id);
      const tuile = el('div', { className: 'btile' + (e.installe ? ' inst' : '') });
      tuile.setAttribute('data-app', a.id);
      const haut = bouton('gerer', '', 'btile-haut');
      haut.append(el('span', { className: 'bico', textContent: a.icone || '📦' }), el('span', { className: 'bnom', textContent: a.nom.fr }));
      haut.setAttribute('aria-label', a.nom.fr + ' : en savoir plus');
      tuile.append(haut, e.installe ? bouton('ouvrir', '▶ Ouvrir', 'btile-act') : bouton('installer', '⬇ Installer', 'btile-act plein'));
      grille.append(tuile);
    });
    blocs.push(el('h3', { className: 'bcat', textContent: CAT_NOM[cat] }), grille);
  });
  liste.replaceChildren(...blocs);
}
function fiche(id) {
  const a = REG.get(id); if (!a) return;
  byId('bfiche')?.remove();
  const e = etat(id);
  const acts = el('div', { className: 'tools' });
  if (e.installe) acts.append(bouton('ouvrir', '▶ Ouvrir', 'big primary'), bouton('favori', e.favori ? '★ Retirer de l\u2019accueil' : '★ Mettre sur l\u2019accueil', 'big ghost'), bouton('desinstaller', '🗑 Désinstaller', 'big ghost'));
  else acts.append(bouton('installer', '⬇ Installer', 'big primary'));
  acts.append(bouton('fermer', '✕ Fermer', 'big ghost'));
  const voile = el('div', { id: 'bfiche', className: 'voile' });
  const feuille = el('div', { className: 'feuille' }, el('h2', { textContent: (a.icone || '📦') + ' ' + a.nom.fr }), el('p', { textContent: a.meta || '' }),
    el('p', { className: 'betat', textContent: !e.installe ? 'Pas encore installée' : (e.favori ? 'Installée, sur l\u2019accueil' : 'Installée, pas sur l\u2019accueil') }), acts);
  feuille.setAttribute('data-app', id);
  voile.append(feuille);
  voile.addEventListener('click', ev => { if (ev.target === voile) voile.remove(); else clicBiblio(ev) });
  document.body.append(voile);
}
async function clicBiblio(ev) {
  const b = ev.target.closest('[data-action]'); if (!b) return;
  const act = b.getAttribute('data-action');
  const id = b.closest('[data-app]')?.getAttribute('data-app'); if (!id) return;
  const dansFiche = !!b.closest('#bfiche');
  const fermer = () => byId('bfiche')?.remove();
  if (act === 'gerer') fiche(id);
  else if (act === 'fermer') fermer();
  else if (act === 'ouvrir') { fermer(); ouvrir(id) }
  else if (act === 'installer') { await installer(id); favori(id, true); if (dansFiche) fiche(id) }
  else if (act === 'favori') { favori(id, !etat(id).favori); fiche(id) }
  else if (act === 'desinstaller') {
    if (b.dataset.arm) { await desinstaller(id); fiche(id); return }
    b.dataset.arm = '1'; b.textContent = '🗑 Toucher encore (rien n\u2019est effacé)';
    setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '🗑 Désinstaller' } }, 4000);
  }
}
function biblioOuvrir() {
  peindreBiblio();
  window.APP.title('Bibliothèque');
  window.APP.show('v-biblio');
  stats('ouvre', 'bibliotheque');
}

/* ---------- bouton Retour flottant : revient d'un écran en arrière partout ---------- */
const AVEC_DETAIL = ['coran-repeter', 'coran-indices', 'coran-sens', 'ecriture-guidee', 'invoc-moment', 'mots-maison', 'recettes-sante', 'dialogues'];
let origine = 'accueil', detail = false, menuLangue = '';
const vueActive = () => document.querySelector('main .view.on')?.id || 'v-home';
const clic = id => { const b = byId(id); if (b) b.click(); return !!b };
function quitter() {
  if (origine === 'biblio') { origine = 'accueil'; biblioOuvrir(); scrollTo(0, biblioY) }
  else clic('home');
}
function retour() {
  const v = vueActive();
  try { window.VOIX?.stop(); window.__sourStopMedia?.() } catch (e) {}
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
function installerRetour() {
  const fab = el('button', { type: 'button', id: 'retour-fab', textContent: '← Retour', hidden: true });
  fab.addEventListener('click', retour);
  document.body.append(fab);
  let avant = 'v-home';
  new MutationObserver(() => {
    const v = vueActive(); if (v === avant) return;
    if (v.startsWith('v-app-') || v === 'v-coran' || v === 'fr' || v === 'en' || v === 'ar' || /^(sp|ki)-home$|^v-audios$|^argent-ecran$/.test(v)) {
      if (avant === 'v-biblio') origine = 'biblio';
      else if (avant === 'v-home') origine = 'accueil';
    }
    if (/^(fr|en|ar)(-n)?$/.test(v)) menuLangue = v;
    if (v === 'v-home') origine = 'accueil';
    avant = v; fab.hidden = v === 'v-home';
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
  byId('biblio-liste')?.addEventListener('click', clicBiblio);
  installerRetour();
  // peindre l'accueil à chaque affichage de v-home
  const oshow = window.APP.show.bind(window.APP);
  window.APP.show = v => { oshow(v); if (v === 'v-home') peindreAccueil() };
  window.APP.home = accueil;
  peindreAccueil();
  peindreBiblio();
}

window.SOURATES = { register, apps, ouvrir, accueil, installer, desinstaller, favori, etat, services, LS };
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', () => { services.voix = window.VOIX || services.voix; initModules(); peindreAccueil(); peindreBiblio(); });
})();
