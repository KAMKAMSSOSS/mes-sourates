/* Appli « Mon Tajwîd » : les cours de tajwîd, une règle par écran. Contenu : tajwid-data.js.
   Position gardée dans 'taj-prog' = {"<cours>/<chapitre>": numéro de fiche}. */
(() => {
if (!window.SOURATES) return;
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const LS = window.SOURATES.LS;
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
const COUL = { bleu: '#1f4e8c', vert: '#2e7d4f', or: '#9a6b12', violet: '#6a3d9a' };

document.head.append(el('style', { textContent: `
.appvue .tj-fiche{background:var(--paper);border:2px solid var(--line);border-top:14px solid var(--tj,var(--lapis));border-radius:24px;padding:16px 18px}
.appvue .tj-fiche h3{margin:0 0 6px;font-size:32px!important;color:var(--tj,var(--lapis2));line-height:1.25}
.appvue .tj-fiche p{margin:10px 0;line-height:1.6}
.appvue .tj-ar.ar,.appvue .tj-ar.ar *{font-size:46px!important;line-height:2;text-align:center;margin:6px 0;white-space:pre-wrap}
.appvue .tj-nom.ar{font-size:34px!important;text-align:center;margin:0;color:var(--tj,var(--lapis2))}
.appvue .tj-dua.ar{font-size:38px!important;line-height:2.2;text-align:right}
.appvue .tj-ex{border:3px solid var(--line);border-radius:20px;padding:10px;margin-top:14px;text-align:center}
.appvue .tj-ex p{margin:0}
.appvue .tj-ex .tj-ref{color:var(--soft);margin-bottom:8px}
.appvue .tj-ex .big{width:100%}
.tj-points{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:12px 0}
.tj-points i{width:44px;height:44px;border-radius:50%;border:4px solid var(--tj,var(--lapis));background:transparent}
.tj-points i.on{background:var(--tj,var(--lapis))}
.appvue .tj-page{text-align:center;color:var(--soft);margin:14px 0 0}
.appvue .tj-doc{overflow:auto;border:2px solid var(--line);border-radius:14px;margin-top:14px;background:#fcfbf7}
.appvue .tj-doc img{display:block;width:100%;max-width:none}
.appvue .tj-doc.grand img{width:230%}
.appvue a.big{text-decoration:none;width:100%;margin-top:14px}
.appvue .tj-pdf{width:100%;margin-bottom:12px}
` }));

let minuteurs = [];
function taire() {
  minuteurs.forEach(clearTimeout); minuteurs = [];
  try { window.CA && CA.stop(); window.VOIX && VOIX.stop() } catch (e) {}
}

function exemple(x) {
  const boite = el('div', { className: 'tj-ex' });
  if (!x.v) {
    boite.append(el('p', { className: 'ar tj-ar', dir: 'rtl', textContent: x.ar }), el('p', { className: 'tj-ref', textContent: x.note || '' }));
    return boite;
  }
  const [s, v, d, f] = x.v;
  const sourate = (window.CORAN || [])[s - 1];
  if (!sourate) return boite;
  const mots = sourate.v[v - 1].split(' ').slice(d, f + 1).join(' ');
  const msg = el('p', { className: 'tj-ref', textContent: sourate.fr + ', verset ' + v });
  boite.append(el('p', { className: 'ar tj-ar', dir: 'rtl', textContent: mots }), msg,
    btn('🔊 Écouter le verset', 'primary', () => {
      taire();
      const panne = () => { msg.textContent = 'Le son demande internet.' };
      if (!window.CA) return panne();
      CA.play(s, [v - 1], { onerror: panne });
    }));
  return boite;
}

function compteur(n, points) {
  return btn('✋ Compter ' + n + ' temps', 'ghost', () => {
    taire();
    points.replaceChildren(...Array.from({ length: n }, () => el('i')));
    [...points.children].forEach((p, i) => minuteurs.push(setTimeout(() => p.classList.add('on'), 700 * (i + 1))));
  });
}

function chapitre(vue, cours, ch, voix) {
  const cle = cours.id + '/' + ch.id;
  const prog = LS.get('taj-prog', {});
  let i = Math.min(Math.max(prog[cle] || 0, 0), ch.fiches.length - 1);
  const zone = el('div');
  vue.querySelector('.tj-corps').replaceChildren(zone);
  const peindre = () => {
    taire();
    const x = ch.fiches[i];
    const carte = el('div', { className: 'tj-fiche' });
    if (x.c) carte.style.setProperty('--tj', COUL[x.c]);
    carte.append(el('h3', { textContent: (x.ico ? x.ico + ' ' : '') + x.t }));
    if (x.nom) carte.append(el('p', { className: 'ar tj-nom', dir: 'rtl', textContent: x.nom }));
    if (x.dua) carte.append(el('p', { className: 'ar tj-dua', dir: 'rtl', textContent: x.dua }));
    x.fr.forEach(l => carte.append(el('p', { textContent: l })));
    carte.append(el('div', { className: 'tools' }, btn('🔊 Lire en français', 'primary', () => { taire(); voix && voix.say(x.t + '. ' + x.fr.join(' '), 'fr') }),
      x.dua ? btn('🔊 Écouter en arabe', 'ghost', () => { taire(); voix && voix.say(x.dua, 'ar') }) : null));
    if (x.ar) carte.append(el('p', { className: 'ar tj-ar', dir: 'rtl', textContent: x.ar }));
    if (x.lettres) carte.append(el('p', { className: 'ar tj-ar', dir: 'rtl', textContent: x.lettres }));
    if (x.temps) {
      const points = el('div', { className: 'tj-points' });
      carte.append(el('div', { className: 'tools' }, ...x.temps.map(n => compteur(n, points))), points);
    }
    (x.ex || []).forEach(e => carte.append(exemple(e)));
    const avant = btn('◀ Avant', 'ghost', () => aller(-1)), apres = i < ch.fiches.length - 1
      ? btn('Après ▶', 'primary', () => aller(1))
      : btn('✔ Fini', 'primary', () => { noter(0); window.SOURATES.ouvrir('tajwid') });
    avant.disabled = i === 0;
    zone.replaceChildren(carte, el('p', { className: 'tj-page', textContent: 'Page ' + (i + 1) + ' sur ' + ch.fiches.length }), el('div', { className: 'tools' }, avant, apres));
  };
  const noter = n => { const p = LS.get('taj-prog', {}); p[cle] = n; LS.set('taj-prog', p) };
  const aller = pas => { i += pas; noter(i); peindre(); scrollTo(0, 0) };
  peindre();
  scrollTo(0, 0);
}

/* le document du cours, page par page (images : lisibles sur la tablette et sans internet) */
function document_(vue, cours) {
  taire();
  const docs = cours.pdf.pages.map((src, k) => el('div', { className: 'tj-doc' }, el('img', { src, alt: cours.titre + ', page ' + (k + 1) })));
  const loupe = btn('🔍 Agrandir', 'primary', () => {
    const g = !docs[0].classList.contains('grand');
    docs.forEach(d => d.classList.toggle('grand', g));
    loupe.textContent = g ? '🔍 Voir la page entière' : '🔍 Agrandir';
  });
  const lien = el('a', { className: 'big ghost', href: cours.pdf.fichier, textContent: '⬇ Garder le PDF' });
  lien.setAttribute('download', cours.titre + ' Tajwid.pdf');
  vue.querySelector('.tj-corps').replaceChildren(el('div', { className: 'tools' }, loupe), ...docs, lien);
  scrollTo(0, 0);
}

function accueil(vue, voix) {
  taire();
  const corps = vue.querySelector('.tj-corps');
  corps.replaceChildren();
  (window.TAJWID_COURS || []).forEach(cours => {
    corps.append(el('h3', { className: 'bcat', textContent: cours.titre + ' · ' + cours.date }));
    if (cours.pdf) {
      const p = el('button', { type: 'button', className: 'card tj-pdf' }, el('span', { className: 'ico', textContent: '📄' }), el('span', { className: 'fr', textContent: cours.pdf.nom || 'Le cours en PDF' }));
      p.addEventListener('click', () => document_(vue, cours));
      corps.append(el('div', { className: 'cards subj' }, p));
    }
    const grille = el('div', { className: 'cards subj' });
    grille.style.marginTop = '12px';
    cours.chapitres.forEach(ch => {
      const c = el('button', { type: 'button', className: 'card' }, el('span', { className: 'ico', textContent: ch.ico }), el('span', { className: 'fr', textContent: ch.titre }));
      c.addEventListener('click', () => chapitre(vue, cours, ch, voix));
      grille.append(c);
    });
    corps.append(grille);
  });
}

window.SOURATES.register({
  id: 'tajwid', numero: null, nom: { fr: 'Mon Tajwîd', ar: 'التَّجْوِيد' }, icone: '🎙️', categorie: 'foi',
  consigne: 'Touchez un dessin pour revoir la leçon.',
  meta: 'Mes cours de tajwîd, une règle par page',
  stockage: ['taj-prog'],
  ouvrir(vue, services) {
    vue.replaceChildren(el('h2', { textContent: '🎙️ Mon Tajwîd' }), el('div', { className: 'tj-corps' }));
    accueil(vue, services.voix || window.VOIX);
  }
});

/* ajouté une seule fois sur l'accueil ; ensuite il se retire ou se désinstalle comme les autres */
if (!LS.get('taj-ajoute', false)) { window.SOURATES.favori('tajwid', true); LS.set('taj-ajoute', true) }
})();
