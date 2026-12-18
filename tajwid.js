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

/* ===== Lot 8 (Mistral v2.1) : notions de tajwîd détaillées — formulations multiples,
   exemples du Coran avec lettres colorées, 4 jeux, progression (taj-notions).
   Extension non invasive : enveloppe l'ouverture de l'appli « tajwid ». */
(function () {
  const S = window.SOURATES; if (!S || !window.TAJWID_NOTIONS) return;
  const app = S.apps().find(a => a.id === 'tajwid'); if (!app) return;
  const LS = S.LS;
  const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
  const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
  const COUL = { bleu: '#1f4e8c', vert: '#2e7d4f', or: '#9a6b12', violet: '#6a3d9a' };
  const say = (t, l) => { const v = S.services.voix || window.VOIX; if (v) v.say(t, l || 'fr') };
  const NOTIONS = window.TAJWID_NOTIONS;
  const GHUNNA = { 'idgham-ghunnah': 1, 'ikhfa': 1, 'iqlab': 1, 'mim-ikhfa': 1, 'mim-idgham': 1 };

  document.head.append(el('style', { textContent: `
.appvue .tn-carte{border-top:12px solid var(--tn,var(--lapis))}
.appvue .tn-ex{border:3px solid var(--line);border-radius:20px;padding:12px;margin-top:14px;text-align:center;background:var(--paper)}
.appvue .tn-mots{font-size:44px!important;line-height:2.1}
.appvue .tn-cible{color:var(--tn);font-weight:700;border-bottom:6px solid var(--tn)}
.appvue .tn-suiv{font-weight:700;text-decoration:underline wavy var(--tn) 3px;text-underline-offset:8px}
.appvue .tn-ref{color:var(--soft);margin:6px 0}
.appvue .tn-jeu{border:3px dashed var(--gold);border-radius:22px;padding:16px;margin-top:14px}
.appvue .tn-choix{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-top:14px}
.appvue .tn-choix button{min-height:110px;font-size:30px!important;border-radius:22px;border:4px solid var(--line);background:var(--paper);color:var(--ink);font-weight:700}
.appvue .tn-lettres{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px}
.appvue .tn-lettres button{min-width:76px;min-height:76px;font-size:40px!important;font-family:"Amiri Quran",serif;border-radius:18px;border:3px solid var(--line);background:var(--paper)}
.appvue .tn-bon{background:#e3f1e8!important;border-color:var(--ok)!important}
.appvue .tn-prog{color:var(--soft)}
` }));

  /* progression Leitner par notion : clé 'taj-notions' = {id:{box,due,seen}} */
  const DAYS = [0, 1, 3, 7];
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10) };
  function prog() { return LS.get('taj-notions', {}) }
  function review(id, bon) {
    const p = prog(), w = p[id] || (p[id] = { box: 0, due: today(), seen: 0 });
    w.seen++; w.box = bon ? Math.min(3, w.box + 1) : 0; w.due = addDays(today(), DAYS[w.box]);
    LS.set('taj-notions', p);
    try { S.services.stats(bon ? 'reussit' : 'rate', 'tajwid', 1, id) } catch (e) {}
  }
  const installes = () => Object.values(prog()).filter(w => w.box >= 3).length;

  function motsDepuis(x) {
    const [s, v, d, f] = x.v, sourate = (window.CORAN || [])[s - 1];
    if (!sourate) return null;
    return { s, v, sourate, mots: sourate.v[v - 1].split(' ').slice(d, f + 1), k: x.k };
  }

  function renduMots(m, notion) {
    const p = el('p', { className: 'ar tn-mots', dir: 'rtl' });
    p.style.setProperty('--tn', COUL[notion.c] || 'var(--lapis)');
    m.mots.forEach((mot, wi) => {
      const span = el('span');
      for (let ci = 0; ci < mot.length; ci++) {
        let cls = '';
        if (m.k && wi === m.k[0] && ci === m.k[1]) cls = 'tn-cible';
        else if (m.k && wi === m.k[2] && ci === m.k[3]) cls = 'tn-suiv';
        span.append(el('span', { className: cls, textContent: mot[ci] }));
      }
      p.append(span, ' ');
    });
    return p;
  }

  function blocExemple(x, notion) {
    const m = motsDepuis(x); if (!m) return null;
    const boite = el('div', { className: 'tn-ex' });
    boite.style.setProperty('--tn', COUL[notion.c] || 'var(--lapis)');
    boite.append(renduMots(m, notion),
      el('p', { className: 'tn-ref', textContent: m.sourate.fr + ' · verset ' + m.v }));
    const acts = el('div', { className: 'tools' });
    acts.append(btn('🔊 Écouter le verset', 'primary', () => {
      try { window.CA && CA.play(m.s, [m.v - 1], { onerror: () => say('Le son demande internet.', 'fr') }) } catch (e) {}
    }));
    if (GHUNNA[notion.id]) {
      const points = el('div', { className: 'tj-points' });
      acts.append(btn('👃 Compter 2 temps', 'ghost', () => {
        points.replaceChildren(el('i'), el('i'));
        [...points.children].forEach((p, i) => setTimeout(() => p.classList.add('on'), 700 * (i + 1)));
      }));
      boite.append(acts, points);
    } else boite.append(acts);
    return boite;
  }

  /* ---------- écran d'une notion ---------- */
  let formIdx = {};
  function ecranNotion(corps, notion, services) {
    const carte = el('div', { className: 'tj-fiche tn-carte' });
    carte.style.setProperty('--tn', COUL[notion.c] || 'var(--lapis)');
    carte.append(el('h3', { textContent: notion.ico + ' ' + notion.nom }));
    if (notion.lettres) carte.append(el('p', { className: 'ar tj-ar', dir: 'rtl', textContent: notion.lettres }));
    const forms = notion.formulations || [[]];
    const fi = formIdx[notion.id] || 0;
    const form = forms[fi % forms.length];
    const zoneForm = el('div');
    form.forEach(l => zoneForm.append(el('p', { textContent: l })));
    carte.append(zoneForm);
    const acts = el('div', { className: 'tools' });
    acts.append(btn('🔊 Écouter l’explication', 'primary', () => say(form.join(' '), 'fr')));
    acts.append(btn('🔁 Expliquer autrement', 'ghost', () => {
      formIdx[notion.id] = (fi + 1) % forms.length;
      ecranNotion(corps, notion, services);
    }));
    carte.append(acts);
    const p = prog()[notion.id];
    carte.append(el('p', { className: 'tn-prog', textContent: p ? ('Vue ' + p.seen + ' fois · ' + (p.box >= 3 ? '⭐ bien installée' : 'boîte ' + p.box + ' sur 3')) : 'Pas encore travaillée' }));
    /* 3 exemples à la fois, puis « Encore des exemples » : l'écran reste court */
    const exs = notion.exemples || [], zoneEx = el('div');
    let montres = 0;
    const plus = btn('➕ Encore des exemples', 'ghost', () => montrer());
    function montrer() {
      exs.slice(montres, montres + 3).forEach(x => { const b = blocExemple(x, notion); if (b) zoneEx.append(b) });
      montres += 3; plus.hidden = montres >= exs.length;
    }
    montrer();
    carte.append(zoneEx, el('div', { className: 'tools' }, plus));
    carte.append(el('div', { className: 'tools' }, btn('🎮 Jouer avec cette règle', 'goldb', () => ecranJeux(corps, notion, services))));
    corps.replaceChildren(
      el('div', { className: 'tools' }, btn('◀ Toutes les règles', 'ghost', () => S.ouvrir('tajwid'))),
      carte);
    scrollTo(0, 0);
  }

  /* ---------- les 4 jeux ---------- */
  function tirer(notion) {
    const pool = notion ? [notion] : NOTIONS;
    const n = pool[Math.floor(Math.random() * pool.length)];
    const ex = (n.exemples || [])[Math.floor(Math.random() * (n.exemples || []).length)];
    return ex ? { notion: n, x: ex, m: motsDepuis(ex) } : null;
  }
  function feedback(corps, notion, bon, services, suite) {
    const z = el('div', { className: 'tn-jeu' });
    if (bon) {
      review(notion.id, true);
      z.append(el('p', { className: 'msg on good', textContent: '✅ Bravo, c’est juste !' }));
      say('Bravo, c’est juste !', 'fr');
    } else {
      review(notion.id, false);
      const forms = notion.formulations || [[]];
      const f = forms[Math.floor(Math.random() * forms.length)];
      z.append(el('p', { className: 'msg on try', textContent: 'Pas grave. Voici une autre explication :' }));
      f.forEach(l => z.append(el('p', { textContent: l })));
      say(f.join(' '), 'fr');
    }
    z.append(btn('▶ Continuer', 'primary', suite));
    corps.append(z);
    z.scrollIntoView({ block: 'center' });
  }
  function jeuQuelleRegle(corps, services) {
    const t = tirer(null); if (!t || !t.m) return;
    const z = el('div', { className: 'tn-jeu' });
    z.append(el('p', { textContent: 'Comment lit-on le N ou le M en couleur ?' }), renduMots(t.m, t.notion),
      el('p', { className: 'tn-ref', textContent: t.m.sourate.fr + ' · verset ' + t.m.v }));
    const choix = el('div', { className: 'tn-choix' });
    [['bleu', '🔊 Clair'], ['vert', '🔗 Collé'], ['or', '🔄 Devient M'], ['violet', '👃 Caché']].forEach(([c, txt]) => {
      const b = el('button', { type: 'button', textContent: txt });
      b.style.borderColor = COUL[c]; b.style.color = COUL[c];
      b.addEventListener('click', () => {
        choix.querySelectorAll('button').forEach(x => x.disabled = true);
        const bon = c === t.notion.c;
        if (bon) b.classList.add('tn-bon');
        feedback(corps, t.notion, bon, services, () => { z.remove(); jeuQuelleRegle(corps, services) });
      });
      choix.append(b);
    });
    z.append(choix, btn('🔊 Écouter le verset', 'ghost', () => { try { window.CA && CA.play(t.m.s, [t.m.v - 1], {}) } catch (e) {} }));
    corps.replaceChildren(el('div', { className: 'tools' }, btn('◀ Retour aux jeux', 'ghost', () => ecranJeux(corps, null, services))), z);
  }
  function jeuLettreDecide(corps, notion, services) {
    const t = tirer(notion); if (!t || !t.m || !t.m.k) return;
    const z = el('div', { className: 'tn-jeu' });
    z.append(el('p', { textContent: 'Touchez la lettre qui décide de la règle (celle qui suit le N ou le M).' }), renduMots(t.m, t.notion));
    const zone = el('div', { className: 'tn-lettres' });
    t.m.mots.forEach((mot, wi) => {
      for (let ci = 0; ci < mot.length; ci++) {
        if (!/[\u0621-\u064A]/.test(mot[ci])) continue;
        const b = el('button', { type: 'button', textContent: mot[ci] });
        b.addEventListener('click', () => {
          zone.querySelectorAll('button').forEach(x => x.disabled = true);
          const bon = wi === t.m.k[2] && ci === t.m.k[3];
          if (bon) b.classList.add('tn-bon');
          feedback(corps, t.notion, bon, services, () => { z.remove(); jeuLettreDecide(corps, notion, services) });
        });
        zone.append(b);
      }
    });
    z.append(zone);
    corps.replaceChildren(el('div', { className: 'tools' }, btn('◀ Retour aux jeux', 'ghost', () => ecranJeux(corps, notion, services))), z);
  }
  function jeuClairCache(corps, notion, services) {
    const pool = NOTIONS.filter(n => n.c === 'bleu' || n.c === 'violet');
    const n = pool[Math.floor(Math.random() * pool.length)];
    const ex = (n.exemples || [])[Math.floor(Math.random() * (n.exemples || []).length)];
    const m = motsDepuis(ex); if (!m) return;
    const z = el('div', { className: 'tn-jeu' });
    z.append(el('p', { textContent: 'Le N (ou le M) se lit-il clair ou caché ?' }), renduMots(m, n));
    const choix = el('div', { className: 'tn-choix' });
    [['bleu', '🔊 Clair'], ['violet', '👃 Caché']].forEach(([c, txt]) => {
      const b = el('button', { type: 'button', textContent: txt });
      b.style.borderColor = COUL[c]; b.style.color = COUL[c];
      b.addEventListener('click', () => {
        choix.querySelectorAll('button').forEach(x => x.disabled = true);
        const bon = c === n.c;
        if (bon) b.classList.add('tn-bon');
        feedback(corps, n, bon, services, () => { z.remove(); jeuClairCache(corps, notion, services) });
      });
      choix.append(b);
    });
    z.append(choix);
    corps.replaceChildren(el('div', { className: 'tools' }, btn('◀ Retour aux jeux', 'ghost', () => ecranJeux(corps, notion, services))), z);
  }
  function jeuCombienTemps(corps, notion, services) {
    const pool = NOTIONS.filter(n => GHUNNA[n.id]);
    const n = pool[Math.floor(Math.random() * pool.length)];
    const ex = (n.exemples || [])[Math.floor(Math.random() * (n.exemples || []).length)];
    const m = motsDepuis(ex); if (!m) return;
    const z = el('div', { className: 'tn-jeu' });
    z.append(el('p', { textContent: '👃 Combien de temps garde-t-on le son dans le nez ?' }), renduMots(m, n));
    const choix = el('div', { className: 'tn-choix' });
    [2, 4, 6].forEach(nb => {
      const b = el('button', { type: 'button', textContent: nb + ' temps' });
      b.addEventListener('click', () => {
        choix.querySelectorAll('button').forEach(x => x.disabled = true);
        const bon = nb === 2;
        if (bon) b.classList.add('tn-bon');
        feedback(corps, n, bon, services, () => { z.remove(); jeuCombienTemps(corps, notion, services) });
      });
      choix.append(b);
    });
    z.append(choix);
    corps.replaceChildren(el('div', { className: 'tools' }, btn('◀ Retour aux jeux', 'ghost', () => ecranJeux(corps, notion, services))), z);
  }
  function ecranJeux(corps, notion, services) {
    const z = el('div');
    z.append(el('h3', { textContent: '🎮 Les jeux de tajwîd' }),
      el('p', { className: 'lead', textContent: notion ? ('Avec la règle : ' + notion.nom) : 'Toutes les règles mélangées.' }));
    const gr = el('div', { className: 'cards' });
    const carte = (ico, t, fn) => { const b = el('button', { type: 'button', className: 'card' }); b.append(el('span', { className: 'ico', textContent: ico }), el('span', { className: 'fr', textContent: t })); b.addEventListener('click', fn); return b };
    gr.append(
      carte('🎨', 'Quelle règle ?', () => jeuQuelleRegle(corps, services)),
      carte('👆', 'Touche la lettre qui décide', () => jeuLettreDecide(corps, notion, services)),
      carte('🔊👃', 'Clair ou caché ?', () => jeuClairCache(corps, notion, services)),
      carte('👃', 'Combien de temps ?', () => jeuCombienTemps(corps, notion, services)));
    z.append(gr,
      el('p', { className: 'tn-prog', textContent: '⭐ Règles bien installées : ' + installes() + ' sur ' + NOTIONS.length }),
      el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => notion ? ecranNotion(corps, notion, services) : S.ouvrir('tajwid'))));
    corps.replaceChildren(z);
    scrollTo(0, 0);
  }

  /* ---------- section ajoutée à l'accueil de l'appli tajwîd ---------- */
  function accueilNotions(corps, services) {
    const z = el('div');
    z.append(el('h3', { className: 'bcat', textContent: '📖 Les règles en détail, avec des exemples du Coran' }),
      el('p', { className: 'lead', textContent: 'Touchez une règle : plusieurs explications, des exemples vrais, et des jeux.' }));
    const gr = el('div', { className: 'cards subj' });
    NOTIONS.forEach(n => {
      const b = el('button', { type: 'button', className: 'card tn-carte' });
      b.style.setProperty('--tn', COUL[n.c] || 'var(--lapis)');
      const w = prog()[n.id], arevoir = w && w.box < 3 && w.due <= today();
      b.append(el('span', { className: 'ico', textContent: n.ico }), el('span', { className: 'fr', textContent: n.nom }),
        el('span', { className: 'meta', textContent: (arevoir ? '🔁 À revoir aujourd’hui · ' : (w && w.box >= 3 ? '⭐ Bien installée · ' : '')) + (n.exemples || []).length + ' exemples du Coran' }));
      b.addEventListener('click', () => ecranNotion(corps, n, services));
      gr.append(b);
    });
    z.append(gr,
      el('p', { className: 'tn-prog', textContent: '⭐ Règles bien installées : ' + installes() + ' sur ' + NOTIONS.length }),
      el('div', { className: 'tools' }, btn('🎮 Tous les jeux', 'goldb', () => ecranJeux(corps, null, services))));
    corps.append(z);
  }

  const orig = app.ouvrir;
  app.ouvrir = function (vue, services) {
    orig.call(app, vue, services);
    const corps = vue.querySelector('.tj-corps');
    if (corps) accueilNotions(corps, services || {});
  };
})();
