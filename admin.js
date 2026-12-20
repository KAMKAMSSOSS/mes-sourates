/* Mode admin : on règle la disposition depuis n'importe quel appareil, puis « Publier » ; les autres la reprennent.
   Le mot de passe est vérifié sur PC1 (/suivi/officiel). Rien de secret ici.
   Local : 'sour-officiel' (dernière version reçue), 'sour-officiel-v' (appliquée), 'sour-libre' (cet appareil garde ses réglages). */
(() => {
const S = window.SOURATES; if (!S) return;
const LS = S.LS, URL_ = '/suivi/officiel';
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const byId = id => document.getElementById(id);
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };

/* ce qu'on peut cacher : [clé, nom, sélecteur] */
const BOUTONS = [
  ['epaule', 'Carte « Sur l’épaule »', '#ep-carte'], ['biblio', 'Bibliothèque', '#go-biblio'],
  ['horsligne', 'Hors connexion', '#go-hl'], ['aide', 'Aide', '#go-aide'], ['reglages', 'Réglages', '#opset'], ['progression', 'Progression', '#opsuivi'],
  ['micro', 'Micro « Mes audios »', '#au-fab,#au-carte-accueil'], ['zoom', 'Boutons A− A+', '#zm-h'],
  ['top3', 'Les 3 grosses cartes', '#mama-top3'], ['jauges', 'Les jauges du jour', '#mama-jauges'],
  ['dock', 'Le dock du bas', '#mama-dock'], ['assistance', 'Les boutons d’assistance et le voyant IA', '#mama-flottants,#mama-voyant']
];
const ETAPES = [['ecoute', 'Écouter et répéter'], ['recopie', 'Recopier'], ['memoire', 'Écrire de mémoire'], ['tajwid', 'Tajwîd'], ['francais', 'Français'], ['anglais', 'Anglais'], ['arabe', 'Arabe'], ['asma', 'Noms d’Allah'], ['souffle', 'Respirer']];
const ZOOMS = [80, 90, 100, 115, 130, 150, 175];
/* v2.0.20 : réglages du sport et de la kiné (clé 'sour-sport-reglage' lue par corps.js à chaque mouvement) */
const SPORT_DEF = { vitesse: 1.4, ampl: 1.3, style: 'dyn', rebond: 1, repos: 5, demo: 1, tenue: .7, reps: 0, voix: 'courte', rappels: true, respecter: false };
const SPORT_LIGNES = [
  ['vitesse', 'Vitesse des mouvements', [[.8, '🐢 lent'], [1, 'normal'], [1.4, '⚡ dynamique'], [1.8, '🚀 rapide']]],
  ['ampl', 'Grands gestes du personnage', [[1, 'normal'], [1.3, 'grand'], [1.6, 'très grand'], [1.9, 'maximum']]],
  ['style', 'Style de mouvement', [['doux', 'doux'], ['dyn', 'élan et rebond']]],
  ['rebond', 'Rebond et vie du personnage', [[0, 'aucun'], [.6, 'léger'], [1, 'normal'], [1.5, 'fort']]],
  ['repos', 'Repos entre deux mouvements (s)', [[0, 'aucun'], [3, '3'], [5, '5'], [8, '8'], [12, '12']]],
  ['demo', 'Démonstration avant de suivre', [[0, 'aucune'], [1, '1 fois'], [2, '2 fois']]],
  ['tenue', 'Durée des étirements tenus', [[.4, 'très courte'], [.7, 'courte'], [1, 'normale']]],
  ['reps', 'Répétitions par mouvement', [[0, 'réglage tablette'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12']]],
  ['voix', 'Voix du personnage', [['complete', 'complète'], ['courte', 'courte'], ['aucune', 'aucune']]],
  ['rappels', 'Écran de rappels (eau, chaise…)', [[true, 'oui'], [false, 'passer']]],
  ['respecter', 'Suivre « réduire les animations » de la tablette', [[false, 'non (dynamique)'], [true, 'oui']]]
];

const masque = el('style');
document.head.append(masque, el('style', { textContent: `
#v-admin h3{margin:26px 0 8px;font-size:24px}
#v-admin .ad-l{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;border-bottom:2px solid var(--line);padding:6px 0}
#v-admin .ad-l span{flex:1 1 180px;font-size:19px;line-height:1.25}
#v-admin .ad-l button{font:inherit;font-size:22px;min-width:56px;min-height:56px;border-radius:14px;border:2px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer}
#v-admin .ad-l button.on{background:var(--lapis2);color:#fff;border-color:var(--lapis2)}
#v-admin .big{width:100%;margin-top:12px}
#admin-bandeau{position:fixed;left:0;right:0;bottom:0;z-index:9990;background:#b3261e;color:#fff;font-size:19px;line-height:1.3;padding:10px 16px 10px 250px;box-shadow:0 -3px 12px rgba(0,0,0,.35)}
#admin-bandeau[hidden]{display:none}
#admin-bandeau strong{font-size:21px}
#v-admin input[type=password]{font:inherit;font-size:30px;width:100%;min-height:72px;text-align:center;border-radius:16px;border:3px solid var(--line)}
@media(max-width:600px){#admin-bandeau{padding:10px 12px;font-size:16px}#admin-bandeau strong{font-size:18px}}
` }));

/* ---------- appliquer la disposition officielle ---------- */
const libre = () => LS.get('sour-libre', false);
function appliquer(o, force) {
  if (!o || !o.version) { masque.textContent = ''; return }
  // « Cet appareil garde ses réglages » reste possible ; « Forcer maintenant » passe outre une fois.
  if (libre() && !force) { masque.textContent = ''; return }
  const caches = [...(o.masques || []), ...(o.verrou ? ['coins', 'rangement'] : [])];
  masque.textContent = BOUTONS.filter(([k]) => caches.includes(k)).map(([, , sel]) => sel + '{display:none!important}').join('');
  if (Array.isArray(o.grisees)) S.setGrisees(o.grisees);
  const changeVersion = LS.get('sour-officiel-v', 0) !== o.version;
  // v2.1 : en mode verrouillé, l'admin est bien la source définitive. Sinon, on préserve la liberté locale entre deux publications.
  if (force || changeVersion || o.verrou) {
    if (o.applis) S.imposer(o.applis);
    if (o.taille) LS.set('sour-taille', o.taille);
    LS.set('sour-verrou', !!o.verrou);
  }
  // Ces réglages sont réappliqués À CHAQUE sync : un ancien cache ne peut plus tamponner la version sans les écrire.
  if (o.zoom) window.ZOOM?.apply(o.zoom);
  if (o.vitesse) LS.set('sour-voix', Object.assign(LS.get('sour-voix', {}), { r: o.vitesse }));
  if (o.epaule) LS.set('sour-epaule-reglage', o.epaule);
  if (o.sport) LS.set('sour-sport-reglage', o.sport);
  const cfg = window.APP?.cfg?.();
  if (cfg && o.ecriture) {
    Object.assign(cfg, o.ecriture);
    LS.set('sour-cfg', Object.assign(LS.get('sour-cfg', {}), o.ecriture));
  }
  if (window.MAMA) window.MAMA.appliquerOfficiel(o); // Top 3, dock, jauges, eau et outils, après la disposition
  LS.set('sour-officiel-v', o.version);
}
async function synchroniser(force) {
  try {
    const r = await fetch(URL_, { cache: 'no-store' });
    if (r.ok) LS.set('sour-officiel', await r.json());
  } catch (e) { /* hors ligne : on garde la dernière reçue */ }
  const o = LS.get('sour-officiel', null);
  appliquer(o, !!force);
  return o;
}

/* ---------- l'écran admin ---------- */
let mdp = '', brouillon = null, message = '', statut = '';
let accuses = [], historique = LS.get('sour-admin-historique', []);
/* v2.0.18 : bandeau « mode admin actif » toujours visible, et publication automatique à chaque réglage */
const bandeau = el('div', { id: 'admin-bandeau', hidden: true });
bandeau.setAttribute('role', 'status');
function majBandeau() {
  document.body.classList.toggle('mama-admin-on', !!mdp);
  S.adminActif = !!mdp && !window.MAMA?.apercu?.();
  if (!mdp) { bandeau.hidden = true; return }
  bandeau.hidden = false;
  bandeau.replaceChildren(el('strong', { textContent: '🔐 MODE ADMIN ACTIF' }), el('span', { textContent: ' — ce que vous réglez est publié tout de suite sur TOUS les appareils. ' + statut }));
}
let minuteur = 0;
const nomsElim = {};
function auto() {
  if (!mdp) return;
  statut = '⏳ Envoi…'; majBandeau();
  clearTimeout(minuteur); minuteur = setTimeout(publierBrouillon, 1000);
}
async function publierBrouillon() {
  if (!mdp || !brouillon) return;
  statut = '⏳ Envoi…'; message = 'Envoi…'; majBandeau();
  try {
    const { version, ...officiel } = brouillon;
    const j = await envoyer({ mdp, officiel });
    if (!j.ok) throw new Error();
    historique = historique.concat([{ date: Date.now(), officiel: j.officiel }]).slice(-20);
    LS.set('sour-admin-historique', historique);
    brouillon = depuis(j.officiel); LS.set('sour-officiel', j.officiel); appliquer(j.officiel, true);
    statut = '✅ Publié (version ' + j.officiel.version + ').';
    message = '✅ Publié (version ' + j.officiel.version + '). Les autres appareils la prennent dans la minute, ou à leur prochaine ouverture.';
  } catch (e) { statut = '⚠ La publication n’a pas marché (internet ou Tailscale).'; message = statut }
  majBandeau();
  if (vue() && vue().classList.contains('on')) peindre();
  actualiserAccuses();
}
const vue = () => byId('v-admin');
function montrer(...k) { vue().replaceChildren(...k.filter(Boolean)); window.APP.title('Mode admin'); window.APP.show('v-admin') }
async function envoyer(corps) {
  const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  return r.json();
}
function porte(erreur) {
  const champ = el('input', { type: 'password', inputMode: 'numeric', autocomplete: 'off' });
  champ.setAttribute('aria-label', 'Mot de passe admin');
  const entrer = async () => {
    let j;
    try { j = await envoyer({ mdp: champ.value }) } catch (e) { return porte('PC1 ne répond pas. Vérifiez internet et Tailscale.') }
    if (!j.ok) return porte(j.code === 'attendre' ? 'Trop d’essais : attendez une demi-minute.' : 'Mot de passe faux.');
    mdp = champ.value; message = ''; statut = 'Rien n’est encore publié.';
    brouillon = depuis(j.officiel); majBandeau(); peindre(); scrollTo(0, 0);
  };
  champ.addEventListener('keydown', e => { if (e.key === 'Enter') entrer() });
  montrer(el('h2', { textContent: '🔐 Mode admin' }), el('p', { textContent: 'Réservé à la personne qui installe l’appli.' }), champ, btn('Entrer', 'primary', entrer),
    erreur ? el('p', { className: 'msg on try', textContent: erreur }) : null);
}
/* le brouillon part de la dernière publication, sinon de ce que montre cet appareil */
function depuis(o) {
  const cfg = window.APP.cfg();
  const base = {
    applis: S.disposition(), taille: LS.get('sour-taille', 2), verrou: true, zoom: window.ZOOM?.get() || 100,
    vitesse: LS.get('sour-voix', {}).r || 1, masques: [], epaule: { min: 15, sans: [] }, ecriture: { eng: cfg.eng, finger: !!cfg.finger },
    sport: Object.assign({}, SPORT_DEF, LS.get('sour-sport-reglage', {})),
    grisees: S.grisees()
  };
  Object.assign(base, window.MAMA?.adminBase?.() || {}); // Top 3, dock, jauges, eau et outils
  /* les applis : toujours celles de CET appareil (ce que l'admin voit et règle), pas l'ancienne publication */
  let r = base;
  if (o && o.version) { const { version, date, ...reste } = o; r = Object.assign(base, reste, { version, applis: S.disposition() }); }
  r.sport = Object.assign({}, SPORT_DEF, r.sport || {});
  const C = window.MamaCore;
  if (C) {
    const valides = new Set(S.apps().filter(a => !a.transversal).map(a => a.id));
    const installes = r.applis.installees.filter(id => valides.has(id) && !S.grisee(id));
    Object.assign(r, C.normaliserReglages({ top3: r.top3, dock: r.dock, jauges: r.jauges, outils: r.outils, yeux: r.yeux, eau: r.eau }, installes, r.applis.favoris));
  }
  return r;
}
const ligne = (nom, ...boutons) => el('div', { className: 'ad-l' }, el('span', { textContent: nom }), ...boutons);
const rond = (txt, on, fn, label) => { const b = el('button', { type: 'button', textContent: txt, className: on ? 'on' : '' }); if (label) b.setAttribute('aria-label', label); b.addEventListener('click', () => { fn(); auto(); peindre() }); return b };
const bascule = (liste, v) => { const i = liste.indexOf(v); if (i < 0) liste.push(v); else liste.splice(i, 1) };
async function actualiserAccuses() {
  let nouveaux = [];
  try {
    const r = await fetch('/suivi/stats', { cache: 'no-store' });
    if (!r.ok) throw 0;
    nouveaux = (await r.json()).appareils || [];
  } catch (e) { nouveaux = []; }
  const change = JSON.stringify(accuses) !== JSON.stringify(nouveaux);
  accuses = nouveaux;
  if (change && mdp && vue()?.classList.contains('on')) { const y = scrollY; peindre(); scrollTo(0, y); }
}
async function testerDiffusion() {
  if (!mdp) return;
  message = '⏳ Test de bout en bout : publication, reception sur cet appareil, puis accusé sur PC1…'; peindre();
  await publierBrouillon();
  const officiel = LS.get('sour-officiel', null);
  await synchroniser(true);
  if (window.SUIVI) await window.SUIVI.envoyer();
  await actualiserAccuses();
  const id = LS.get('sour-appareil', null), appareil = accuses.find(a => a.id === id);
  const etat = window.MamaCore?.accusReception(appareil, officiel?.version, byId('ver')?.textContent);
  message = etat === 'applique' ? '✅ Test réussi : la publication est appliquée et PC1 a reçu l’accusé de cet appareil.'
    : etat === 'ancienne' ? '⚠ Cet appareil a reçu les réglages, mais PC1 voit encore une ancienne version de l’appli.'
    : '⏳ Publication appliquée ici, mais l’accusé PC1 n’est pas encore visible. Vérifiez Tailscale et réessayez dans une minute.';
  peindre();
}
async function restaurerPublication(h) {
  if (!window.confirm('Restaurer les réglages du ' + new Date(h.date).toLocaleString('fr-FR') + ' ?\n\nCela crée une NOUVELLE publication ; l’historique n’est pas effacé.')) return;
  brouillon = depuis(h.officiel);
  if (h.officiel.applis) brouillon.applis = JSON.parse(JSON.stringify(h.officiel.applis));
  await publierBrouillon();
}
function peindre() {
  const a = brouillon.applis; a.retirees = a.retirees || [];
  const toutes = S.apps().filter(x => !x.transversal && !a.retirees.includes(x.id));
  const nom = x => (x.icone || '📦') + ' ' + x.nom.fr;
  const sur = a.favoris.map(id => toutes.find(x => x.id === id)).filter(Boolean);
  const hors = toutes.filter(x => !a.favoris.includes(x.id)).sort((x, y) => x.nom.fr.localeCompare(y.nom.fr, 'fr'));
  const deplacer = (id, pas) => { const i = a.favoris.indexOf(id), j = i + pas; if (j >= 0 && j < a.favoris.length) [a.favoris[i], a.favoris[j]] = [a.favoris[j], a.favoris[i]] };
  const surLignes = sur.map(x => ligne(nom(x),
    rond(a.etoiles.includes(x.id) ? '★' : '☆', a.etoiles.includes(x.id), () => bascule(a.etoiles, x.id), 'Favori'),
    rond('▲', false, () => deplacer(x.id, -1), 'Monter'), rond('▼', false, () => deplacer(x.id, 1), 'Descendre'),
    rond('✕', false, () => { bascule(a.favoris, x.id); a.etoiles = a.etoiles.filter(y => y !== x.id) }, 'Retirer de l’accueil')));
  const horsLignes = hors.map(x => ligne(nom(x), rond('➕', false, () => { a.favoris.push(x.id); if (!a.installees.includes(x.id)) a.installees.push(x.id) }, 'Mettre sur l’accueil')));
  const zoom = d => { const i = ZOOMS.indexOf(brouillon.zoom); brouillon.zoom = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + d))] };
  const publier = publierBrouillon;
  const desi = toutes.filter(x => !a.installees.includes(x.id));
  const normaliserChoix = () => {
    const C = window.MamaCore; if (!C) return;
    const ids = toutes.filter(x => !a.retirees.includes(x.id) && !brouillon.grisees.includes(x.id) && a.installees.includes(x.id)).map(x => x.id);
    brouillon.top3 = C.normaliserTop3(brouillon.top3, ids, a.favoris);
    brouillon.dock = C.normaliserDock(brouillon.dock, ids);
  };
  const connus = Object.fromEntries((S.retirees ? S.retirees() : []).map(x => [x.id, x.nom]));
  const elim = a.retirees.map(id => ({ id, nom: nomsElim[id] || connus[id] || id }));
  /* v2.0.19 : éliminer pour de bon (pour TOUS les appareils) les applis désinstallées ; reste réversible */
  const eliminer = ids => {
    ids.forEach(id => {
      const x = toutes.find(y => y.id === id); if (x) nomsElim[id] = (x.icone || '📦') + ' ' + x.nom.fr;
      if (!a.retirees.includes(id)) a.retirees.push(id);
      a.installees = a.installees.filter(y => y !== id); a.favoris = a.favoris.filter(y => y !== id); a.etoiles = a.etoiles.filter(y => y !== id);
      brouillon.top3 = (brouillon.top3 || []).filter(y => y !== id); brouillon.dock = (brouillon.dock || []).filter(y => y !== id);
    });
    normaliserChoix();
  };
  const sur1 = x => rond('🗑 Éliminer', false, () => { if (window.confirm('Éliminer « ' + x.nom.fr + ' » pour TOUS les appareils ?\n\nElle disparaît de l’accueil et de la Bibliothèque partout. Le travail déjà fait est gardé. Vous pourrez la remettre depuis cet écran.')) eliminer([x.id]); else { /* rien */ } }, 'Éliminer pour tous : ' + x.nom.fr);
  const toutDesi = () => btn('🗑 Éliminer pour tous les appareils les ' + desi.length + ' applis désinstallées', 'ghost', () => {
    if (!window.confirm('Éliminer ' + desi.length + ' applis désinstallées pour TOUS les appareils ?\n\n' + desi.slice(0, 8).map(x => x.nom.fr).join(', ') + (desi.length > 8 ? '…' : '') + '\n\nVous pourrez les remettre depuis cet écran.')) return;
    eliminer(desi.map(x => x.id)); auto(); peindre();
  });
  const officielActuel = LS.get('sour-officiel', null), versionApp = byId('ver')?.textContent || '';
  const lignesAccuses = accuses.map(appareil => {
    const etat = window.MamaCore?.accusReception(appareil, officielActuel?.version, versionApp);
    const texte = etat === 'applique' ? '✅ réglages ' + officielActuel?.version + ' appliqués · appli ' + (appareil.version || '?')
      : etat === 'ancienne' ? '⚠ ancienne appli ' + (appareil.version || '?') : '⏳ en attente (réglages v' + (appareil.instantane?.admin?.officiel ?? '?') + ')';
    return ligne(appareil.nom + ' · vu ' + new Date(appareil.vu || 0).toLocaleString('fr-FR'), el('span', { textContent: texte }));
  });
  const lignesHistorique = historique.slice().reverse().map(h => ligne('Version ' + h.officiel.version + ' · ' + new Date(h.date).toLocaleString('fr-FR'),
    btn('↩ Restaurer', 'ghost', () => restaurerPublication(h))));
  montrer(el('h2', { textContent: '🔐 Mode admin' }),
    el('p', { className: 'msg on try', textContent: '🔐 Vous êtes en mode admin. Chaque réglage est publié automatiquement et appliqué sur TOUS les appareils (la tablette de votre mère le reprend dans la minute).' }),
    ...(window.MAMA ? window.MAMA.adminRows({ brouillon, ligne, rond, el, changed: () => { auto(); peindre(); } }) : [
      el('h3', { textContent: 'Sur l’accueil : ' + sur.length + ' appli(s)' }), ...surLignes,
      el('h3', { textContent: 'Pas sur l’accueil' }), ...horsLignes]),
    el('h3', { textContent: 'Désinstallées : ' + desi.length + ' (éliminables pour tous)' }),
    ...(desi.length ? [...desi.map(x => ligne(nom(x), sur1(x))), toutDesi()] : [el('p', { textContent: 'Aucune.' })]),
    el('h3', { textContent: 'Éliminées pour tous les appareils : ' + elim.length }),
    ...(elim.length ? elim.map(x => ligne('🗑 ' + x.nom, rond('↩ Remettre', false, () => { a.retirees = a.retirees.filter(y => y !== x.id) }, 'Remettre ' + x.nom))) : [el('p', { textContent: 'Aucune.' })]),
    el('h3', { textContent: 'Applis grisées : ' + brouillon.grisees.filter(id => toutes.some(x => x.id === id)).length + ' (pas encore remplies)' }),
    el('p', { textContent: 'Une appli grisée garde son dessin mais est pâle, avec « À remplir » : votre mère la voit vide et ne peut pas l’ouvrir. Vous, en mode admin, pouvez toujours l’ouvrir.' }),
    ...toutes.slice().sort((x, y) => x.nom.fr.localeCompare(y.nom.fr, 'fr')).map(x => ligne(nom(x),
      rond('🚧 Grisée', brouillon.grisees.includes(x.id), () => { if (!brouillon.grisees.includes(x.id)) brouillon.grisees.push(x.id); normaliserChoix(); }, 'Griser ' + x.nom.fr),
      rond('✅ Normale', !brouillon.grisees.includes(x.id), () => { brouillon.grisees = brouillon.grisees.filter(y => y !== x.id); normaliserChoix(); }, 'Dégriser ' + x.nom.fr))),
    el('h3', { textContent: 'Affichage' }),
    ligne('Zoom : ' + brouillon.zoom + ' %', rond('−', false, () => zoom(-1), 'Plus petit'), rond('+', false, () => zoom(1), 'Plus grand')),
    ligne('Vitesse de la voix', ...[[0.7, '🐢'], [1, 'normale'], [1.2, '🐇']].map(([v, t]) => rond(t, brouillon.vitesse === v, () => { brouillon.vitesse = v }))),
    el('h3', { textContent: 'Boutons visibles (bleu = visible)' }),
    ...BOUTONS.map(([k, n]) => { const vu = !brouillon.masques.includes(k); return ligne(n, rond(vu ? 'Visible' : 'Caché', vu, () => bascule(brouillon.masques, k))) }),
    el('h3', { textContent: '♻️ Boutons flottants (jetés sur cet appareil)' }),
    btn('♻️ Gérer / réafficher les boutons flottants', 'ghost', () => window.FLOTTANTS?.ouvrirGestion?.()),
    el('h3', { textContent: 'Sur l’épaule' }),
    ligne('Durée de la séance', ...[10, 15, 20, 30].map(n => rond(String(n), brouillon.epaule.min === n, () => { brouillon.epaule.min = n }))),
    ...ETAPES.map(([k, n]) => { const oui = !brouillon.epaule.sans.includes(k); return ligne(n, rond(oui ? 'Oui' : 'Non', oui, () => bascule(brouillon.epaule.sans, k))) }),
    el('h3', { textContent: 'Sport et kiné : dynamisme (pris tout de suite)' }),
    ...SPORT_LIGNES.map(([k, nomL, choix]) => ligne(nomL, ...choix.map(([v, t]) => rond(t, brouillon.sport[k] === v, () => { brouillon.sport[k] = v })))),
    el('h3', { textContent: 'Écriture' }),
    ligne('Lecture de l’écriture', rond('Google', brouillon.ecriture.eng !== 'gemini', () => { brouillon.ecriture.eng = 'google' }), rond('Gemini', brouillon.ecriture.eng === 'gemini', () => { brouillon.ecriture.eng = 'gemini' })),
    ligne('Écrire au doigt', rond(brouillon.ecriture.finger ? 'Oui' : 'Non', brouillon.ecriture.finger, () => { brouillon.ecriture.finger = !brouillon.ecriture.finger })),
    el('h3', { textContent: '👁 Contrôle et diffusion garantie' }),
    btn(window.MAMA?.apercu?.() ? '↩ Quitter l’aperçu maman' : '👁 Voir comme maman', 'ghost', () => {
      const on = window.MAMA?.apercuMaman?.(); message = on ? 'Aperçu de l’écran de votre mère. Les protections sont actives.' : 'Retour à l’écran admin.'; majBandeau(); peindre();
    }),
    btn('🔄 Forcer maintenant sur cet appareil', 'ghost', async () => {
      await synchroniser(true); if (window.SUIVI) await window.SUIVI.envoyer();
      message = '✅ Dernière publication relue et appliquée sur cet appareil.'; await actualiserAccuses(); peindre();
    }),
    btn('🧪 Tester la diffusion de bout en bout', 'primary', testerDiffusion),
    el('h3', { textContent: '📡 Accusés de réception par appareil' }),
    ...(lignesAccuses.length ? lignesAccuses : [el('p', { textContent: 'Aucun accusé pour le moment. Lancez le test de diffusion ou actualisez.' })]),
    btn('🔄 Actualiser les accusés', 'ghost', actualiserAccuses),
    ...(lignesHistorique.length ? [el('h3', { textContent: '🕘 Historique des publications (restauration en nouvelle version)' }), ...lignesHistorique] : []),
    el('h3', { textContent: 'Protection' }),
    ligne('Les autres appareils ne peuvent pas changer la disposition', rond(brouillon.verrou ? 'Oui' : 'Non', brouillon.verrou, () => { brouillon.verrou = !brouillon.verrou })),
    ligne('Cet appareil-ci garde ses propres réglages', rond(libre() ? 'Oui' : 'Non', libre(), () => { LS.set('sour-libre', !libre()); appliquer(LS.get('sour-officiel', null), true) })),
    btn('✅ Publier pour tous les appareils', 'primary', publier),
    message ? el('p', { className: 'msg on info', textContent: message }) : null,
    btn('⚙️ Ouvrir les Réglages (Gemini, voix…)', 'ghost', () => byId('opset')?.click()),
    btn('📈 Voir la progression', 'ghost', () => byId('opsuivi')?.click()),
    btn('Sortir du mode admin', 'ghost', () => { clearTimeout(minuteur); mdp = ''; statut = ''; majBandeau(); S.accueil() }));
}

function init() {
  const main = document.querySelector('main');
  if (!vue()) main.append(el('section', { className: 'view', id: 'v-admin' }));
  const pied = document.querySelector('#v-home p.ver');
  if (pied && !byId('opadmin')) {
    const b = el('button', { type: 'button', id: 'opadmin', className: 'ghost', textContent: '🔐 Admin' });
    b.style.cssText = 'font:inherit;font-size:15px;border-radius:10px;padding:6px 12px';
    b.addEventListener('click', () => mdp ? (peindre(), scrollTo(0, 0)) : porte());
    pied.append(' ', b);
  }
  document.body.append(bandeau);
  synchroniser(); actualiserAccuses();
  setInterval(() => { if (!document.hidden) { if (!mdp) synchroniser(); else actualiserAccuses(); } }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (!mdp) synchroniser(); else actualiserAccuses(); } });
  addEventListener('load', () => appliquer(LS.get('sour-officiel', null)));
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.ADMIN = { synchroniser, appliquer, testerDiffusion, actualiserAccuses };
})();
