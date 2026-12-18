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
  ['epaule', 'Carte « Sur l’épaule »', '#ep-carte'], ['reprendre', '« Continuer »', '#tuiles .reprendre'], ['biblio', 'Bibliothèque', '#go-biblio'],
  ['horsligne', 'Hors connexion', '#go-hl'], ['aide', 'Aide', '#go-aide'], ['reglages', 'Réglages', '#opset'], ['progression', 'Progression', '#opsuivi'],
  ['micro', 'Micro « Mes audios »', '#au-fab,#au-carte-accueil'], ['zoom', 'Boutons A− A+', '#zm-h'], ['rangement', 'Taille et rangement des dessins', '#tuiles .houtils'],
  ['coins', 'Étoiles et ⋮ sur les applis', '#tuiles .coin,#etoile-tete']
];
const ETAPES = [['ecoute', 'Écouter et répéter'], ['recopie', 'Recopier'], ['memoire', 'Écrire de mémoire'], ['tajwid', 'Tajwîd'], ['francais', 'Français'], ['anglais', 'Anglais'], ['arabe', 'Arabe'], ['asma', 'Noms d’Allah'], ['souffle', 'Respirer']];
const ZOOMS = [80, 90, 100, 115, 130, 150, 175];

const masque = el('style');
document.head.append(masque, el('style', { textContent: `
#v-admin h3{margin:26px 0 8px;font-size:24px}
#v-admin .ad-l{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;border-bottom:2px solid var(--line);padding:6px 0}
#v-admin .ad-l span{flex:1 1 180px;font-size:19px;line-height:1.25}
#v-admin .ad-l button{font:inherit;font-size:22px;min-width:56px;min-height:56px;border-radius:14px;border:2px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer}
#v-admin .ad-l button.on{background:var(--lapis2);color:#fff;border-color:var(--lapis2)}
#v-admin .big{width:100%;margin-top:12px}
#v-admin input[type=password]{font:inherit;font-size:30px;width:100%;min-height:72px;text-align:center;border-radius:16px;border:3px solid var(--line)}
` }));

/* ---------- appliquer la disposition officielle ---------- */
const libre = () => LS.get('sour-libre', false);
function appliquer(o, force) {
  if (!o || !o.version || libre()) { masque.textContent = ''; return }
  /* verrouillé : pas d'étoiles, de ⋮ ni de rangement, pour que rien ne bouge par accident */
  const caches = [...(o.masques || []), ...(o.verrou ? ['coins', 'rangement'] : [])];
  masque.textContent = BOUTONS.filter(([k]) => caches.includes(k)).map(([, , sel]) => sel + '{display:none!important}').join('') +
    (o.verrou ? '#tuiles h3:has(+[data-zone="etoiles"] .hvide),#tuiles [data-zone="etoiles"]:has(.hvide){display:none}' : '');
  /* v2.0.17 : la disposition officielle ne s'applique QU'UNE FOIS par publication (verrouillée ou non).
     Avant, le verrou la réimposait à chaque ouverture et annulait les installations et suppressions faites sur l'appareil. */
  if (!force && LS.get('sour-officiel-v', 0) === o.version) return;
  if (o.applis) S.imposer(o.applis);
  if (o.taille) LS.set('sour-taille', o.taille);
  if (o.verrou) LS.set('sour-verrou', true); else if (LS.get('sour-officiel-v', 0) !== o.version) LS.set('sour-verrou', false);
  if (o.zoom) window.ZOOM?.apply(o.zoom);
  if (o.vitesse) LS.set('sour-voix', Object.assign(LS.get('sour-voix', {}), { r: o.vitesse }));
  if (o.epaule) LS.set('sour-epaule-reglage', o.epaule);
  const cfg = window.APP?.cfg?.();
  if (cfg && o.ecriture) {
    Object.assign(cfg, o.ecriture);
    LS.set('sour-cfg', Object.assign(LS.get('sour-cfg', {}), o.ecriture));
  }
  LS.set('sour-officiel-v', o.version);
  S.imposer(o.applis || S.disposition()); // repeint l'accueil avec les nouvelles tailles
}
async function synchroniser() {
  try {
    const r = await fetch(URL_, { cache: 'no-store' });
    if (r.ok) LS.set('sour-officiel', await r.json());
  } catch (e) { /* hors ligne : on garde la dernière reçue */ }
  appliquer(LS.get('sour-officiel', null));
}

/* ---------- l'écran admin ---------- */
let mdp = '', brouillon = null, message = '';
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
    mdp = champ.value; message = '';
    brouillon = depuis(j.officiel); peindre(); scrollTo(0, 0);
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
    vitesse: LS.get('sour-voix', {}).r || 1, masques: [], epaule: { min: 15, sans: [] }, ecriture: { eng: cfg.eng, finger: !!cfg.finger }
  };
  if (o && o.version) { const { version, date, ...reste } = o; return Object.assign(base, reste, { version }) }
  return base;
}
const ligne = (nom, ...boutons) => el('div', { className: 'ad-l' }, el('span', { textContent: nom }), ...boutons);
const rond = (txt, on, fn, label) => { const b = el('button', { type: 'button', textContent: txt, className: on ? 'on' : '' }); if (label) b.setAttribute('aria-label', label); b.addEventListener('click', () => { fn(); peindre() }); return b };
const bascule = (liste, v) => { const i = liste.indexOf(v); if (i < 0) liste.push(v); else liste.splice(i, 1) };
function peindre() {
  const a = brouillon.applis, toutes = S.apps().filter(x => !x.transversal);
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
  const publier = async () => {
    message = 'Envoi…'; peindre();
    try {
      const { version, ...officiel } = brouillon;
      const j = await envoyer({ mdp, officiel });
      if (!j.ok) throw new Error();
      brouillon = depuis(j.officiel); LS.set('sour-officiel', j.officiel); appliquer(j.officiel, true);
      message = '✅ Publié (version ' + j.officiel.version + '). Les autres appareils la prennent à leur prochaine ouverture.';
    } catch (e) { message = 'La publication n’a pas marché. Vérifiez internet et Tailscale.' }
    peindre();
  };
  montrer(el('h2', { textContent: '🔐 Mode admin' }),
    el('p', { textContent: 'Réglez ici, puis touchez « Publier » en bas. Rien ne change ailleurs avant.' }),
    el('h3', { textContent: 'Sur l’accueil : ' + sur.length + ' appli(s)' }), ...surLignes,
    el('h3', { textContent: 'Pas sur l’accueil' }), ...horsLignes,
    el('h3', { textContent: 'Affichage' }),
    ligne('Zoom : ' + brouillon.zoom + ' %', rond('−', false, () => zoom(-1), 'Plus petit'), rond('+', false, () => zoom(1), 'Plus grand')),
    ligne('Dessins par ligne', ...[1, 2, 3].map(n => rond(String(n), brouillon.taille === n, () => { brouillon.taille = n }))),
    ligne('Vitesse de la voix', ...[[0.7, '🐢'], [1, 'normale'], [1.2, '🐇']].map(([v, t]) => rond(t, brouillon.vitesse === v, () => { brouillon.vitesse = v }))),
    el('h3', { textContent: 'Boutons visibles (bleu = visible)' }),
    ...BOUTONS.map(([k, n]) => { const vu = !brouillon.masques.includes(k); return ligne(n, rond(vu ? 'Visible' : 'Caché', vu, () => bascule(brouillon.masques, k))) }),
    el('h3', { textContent: 'Sur l’épaule' }),
    ligne('Durée de la séance', ...[10, 15, 20, 30].map(n => rond(String(n), brouillon.epaule.min === n, () => { brouillon.epaule.min = n }))),
    ...ETAPES.map(([k, n]) => { const oui = !brouillon.epaule.sans.includes(k); return ligne(n, rond(oui ? 'Oui' : 'Non', oui, () => bascule(brouillon.epaule.sans, k))) }),
    el('h3', { textContent: 'Écriture' }),
    ligne('Lecture de l’écriture', rond('Google', brouillon.ecriture.eng !== 'gemini', () => { brouillon.ecriture.eng = 'google' }), rond('Gemini', brouillon.ecriture.eng === 'gemini', () => { brouillon.ecriture.eng = 'gemini' })),
    ligne('Écrire au doigt', rond(brouillon.ecriture.finger ? 'Oui' : 'Non', brouillon.ecriture.finger, () => { brouillon.ecriture.finger = !brouillon.ecriture.finger })),
    el('h3', { textContent: 'Protection' }),
    ligne('Les autres appareils ne peuvent pas changer la disposition', rond(brouillon.verrou ? 'Oui' : 'Non', brouillon.verrou, () => { brouillon.verrou = !brouillon.verrou })),
    ligne('Cet appareil-ci garde ses propres réglages', rond(libre() ? 'Oui' : 'Non', libre(), () => { LS.set('sour-libre', !libre()); appliquer(LS.get('sour-officiel', null), true) })),
    btn('✅ Publier pour tous les appareils', 'primary', publier),
    message ? el('p', { className: 'msg on info', textContent: message }) : null,
    btn('⚙️ Ouvrir les Réglages (Gemini, voix…)', 'ghost', () => byId('opset')?.click()),
    btn('📈 Voir la progression', 'ghost', () => byId('opsuivi')?.click()),
    btn('Sortir du mode admin', 'ghost', () => { mdp = ''; S.accueil() }));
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
  synchroniser();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !mdp) synchroniser() });
  addEventListener('load', () => appliquer(LS.get('sour-officiel', null)));
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.ADMIN = { synchroniser, appliquer };
})();
