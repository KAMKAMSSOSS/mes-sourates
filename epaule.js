/* « Sur l'épaule » : la séance guidée du jour. Tout le reste est caché, ce qu'il faut toucher s'allume en or,
   un compte à rebours tourne, et chaque réussite ou raté va dans « Ma feuille ».
   État : 'sour-epaule' = {jours:{date:{sec, fini, etapes:{id:[réussis, ratés]}, rates:[…]}}, revoir:{clé:poids}, acquis:{clé:réussites}, courant:{…}} */
(() => {
const S = window.SOURATES; if (!S) return;
const LS = S.LS;
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const byId = id => document.getElementById(id);
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); if (fn) b.addEventListener('click', fn); return b };
const aujourdhui = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const dire = (t, l) => { try { window.VOIX?.say(t, l || 'fr') } catch (e) {} };
const taire = () => { try { window.VOIX?.stop(); window.CA?.stop() } catch (e) {} };

document.head.append(el('style', { textContent: `
body.epaule header,body.epaule #retour-fab,body.epaule #au-fab,body.epaule #bulle,body.epaule #v-ex .top,body.epaule #nextbar{display:none!important}
body.epaule main{padding-top:150px}
#ep-barre{position:fixed;left:0;right:0;top:0;z-index:7;background:var(--lapis2);color:#fff;padding:10px 12px;box-shadow:0 4px 12px rgba(0,0,0,.3)}
#ep-barre .ep-l{display:flex;align-items:center;gap:10px;max-width:900px;margin:0 auto}
#ep-temps{font-size:34px;font-weight:700;font-variant-numeric:tabular-nums}
#ep-etape{flex:1;font-size:18px;line-height:1.2}
#ep-barre button{font:inherit;font-weight:700;min-height:64px;padding:6px 16px;border-radius:18px;border:2px solid #fff;background:transparent;color:#fff;cursor:pointer}
#ep-barre .ep-points{display:flex;gap:6px;max-width:900px;margin:8px auto 0}
#ep-barre .ep-points i{flex:1;height:10px;border-radius:6px;background:rgba(255,255,255,.3)}
#ep-barre .ep-points i.fait{background:#7fd39b}#ep-barre .ep-points i.ici{background:#ffd76a}
#ep-barre button.ep-suite{display:block;width:100%;max-width:900px;margin:8px auto 0;background:#ffd76a;color:#1d1b16;border-color:#ffd76a;font-size:24px}
body.epaule.ep-avec-suite main{padding-top:230px}
.ep-ici{outline:7px solid #e8a400!important;outline-offset:4px;animation:ep-bat 1.1s ease-in-out infinite;position:relative}
@keyframes ep-bat{50%{outline-color:#ffd76a;box-shadow:0 0 26px 10px rgba(232,164,0,.55)}}
@media(prefers-reduced-motion:reduce){.ep-ici{animation:none}}
#ep-carte{display:block;width:100%;margin:0 0 14px;text-align:center;font:inherit;border:4px solid var(--gold);border-radius:24px;background:var(--paper);color:var(--ink);padding:16px;cursor:pointer}
#ep-carte b{display:block;font-size:28px;color:var(--lapis2)}#ep-carte span{display:block;font-size:19px;color:var(--soft)}
#v-epaule .big{width:100%;margin-top:14px}
#v-epaule .ep-grand{font-size:46px;line-height:2;text-align:center;margin:8px 0}
#v-epaule .ep-consigne{font-size:24px;text-align:center;font-weight:700}
.ep-choix{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}
#v-epaule .ep-choix button{margin:0;min-height:110px;font-size:28px;color:#fff;border:0}
#v-epaule .ep-choix.ep-images button{background:var(--paper);border:3px solid var(--line);color:var(--ink);font-size:60px}
#v-epaule .ep-choix button.ep-bon{background:var(--ok);color:#fff}
#v-epaule .ep-choix button.ep-faux{background:var(--bad);color:#fff}
#ep-rond{width:220px;height:220px;border-radius:50%;background:#bfe0cc;margin:24px auto;transition:transform 4s ease-in-out;transform:scale(.55)}
.ep-jour{background:var(--paper);border:2px solid var(--line);border-radius:18px;padding:10px 14px;margin-top:10px}
.ep-jour p{margin:4px 0}
.ep-barre2{display:flex;height:16px;border-radius:8px;overflow:hidden;background:var(--line)}
.ep-barre2 i{display:block;background:var(--ok)}.ep-barre2 u{display:block;background:var(--bad)}
` }));

/* ---------- mémoire de la séance ---------- */
const lire = () => Object.assign({ jours: {}, revoir: {}, acquis: {}, courant: null }, LS.get('sour-epaule', {}));
const ecrire = d => LS.set('sour-epaule', d);
function duJour(d) { return d.jours[aujourdhui()] || (d.jours[aujourdhui()] = { sec: 0, fini: false, etapes: {}, rates: [] }) }
function noter(domaine, cle, libelle, ok) {
  const d = lire(), j = duJour(d);
  const e = j.etapes[domaine] || (j.etapes[domaine] = [0, 0]);
  e[ok ? 0 : 1]++;
  if (ok) { d.acquis[cle] = (d.acquis[cle] || 0) + 1; if (d.revoir[cle]) { d.revoir[cle]--; if (!d.revoir[cle]) delete d.revoir[cle] } }
  else { d.revoir[cle] = Math.min(3, (d.revoir[cle] || 0) + 1); delete d.acquis[cle]; if (!j.rates.includes(libelle)) j.rates.push(libelle) }
  ecrire(d);
  S.services.stats('epaule', domaine, ok ? 1 : 0, libelle);
}
/* les ratés reviennent d'abord, puis ce qui est le moins acquis */
function choisir(liste, n, cle) {
  const d = lire();
  return melange(liste).sort((a, b) => ((d.revoir[cle(b)] || 0) - (d.revoir[cle(a)] || 0)) || ((d.acquis[cle(a)] || 0) - (d.acquis[cle(b)] || 0))).slice(0, n);
}

/* ---------- le programme du jour ---------- */
function versetDuJour() {
  const prog = LS.get('sour-prog', {}), C = window.CORAN || [];
  for (const n of [1, 114, 113, 112, 111, 110, 109, 108, 107, 106, 105]) {
    const s = C[n - 1]; if (!s) continue;
    for (let i = 0; i < s.v.length; i++) { const p = prog[n]?.[i]; if (!(p && p.mem > 0)) return { n, i, copie: !(p && p.copy > 0) } }
  }
  return { n: 112, i: Math.floor(Math.random() * 4), copie: false };
}
function programme() {
  const v = versetDuJour();
  const sans = LS.get('sour-epaule-reglage', {}).sans || [];
  return [
    { id: 'ecoute', nom: 'Écouter et répéter', v },
    ...(v.copie ? [{ id: 'recopie', nom: 'Recopier le verset', v }] : []),
    { id: 'memoire', nom: 'Écrire de mémoire', v },
    { id: 'tajwid', nom: 'Tajwîd : quelle règle ?' },
    { id: 'francais', nom: 'Français : le bon dessin' },
    { id: 'anglais', nom: 'Anglais : le bon dessin' },
    { id: 'arabe', nom: 'Arabe : le bon dessin' },
    { id: 'asma', nom: 'Les noms d’Allah' },
    { id: 'souffle', nom: 'Respirer' }
  ].filter(e => !sans.includes(e.id));
}

/* ---------- la barre du haut : temps restant, étape, quitter ---------- */
let c = null, chrono = 0, attendu = 'v-epaule', veille = null, question = null;
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function sauver() { const d = lire(); d.courant = c; ecrire(d) }
function barre() {
  let b = byId('ep-barre');
  if (!b) { b = el('div', { id: 'ep-barre' }); document.body.append(b) }
  b.replaceChildren(
    el('div', { className: 'ep-l' }, el('span', { id: 'ep-temps', textContent: '⏳ ' + mmss(c.reste) }),
      el('span', { id: 'ep-etape', textContent: 'Étape ' + (c.i + 1) + ' sur ' + c.plan.length + ' · ' + c.plan[c.i].nom }),
      (() => { const q = el('button', { type: 'button', id: 'ep-quitter', textContent: '✖ Quitter' }); q.addEventListener('click', quitter); return q })()),
    el('div', { className: 'ep-points' }, ...c.plan.map((_, k) => el('i', { className: k < c.i ? 'fait' : k === c.i ? 'ici' : '' }))));
  document.body.classList.remove('ep-avec-suite');
}
function montrer(x) {
  document.querySelectorAll('.ep-ici').forEach(n => n.classList.remove('ep-ici'));
  if (x) { x.classList.add('ep-ici'); x.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
}
/* gros bouton « étape suivante » dans la barre, allumé quand l'étape est réussie */
function proposerSuite() {
  const b = byId('ep-barre'); if (!b || b.querySelector('.ep-suite')) return;
  const s = el('button', { type: 'button', className: 'ep-suite', textContent: c.i === c.plan.length - 1 || c.reste <= 0 ? '🏁 Terminer la séance' : '✅ Étape suivante ▶' });
  s.addEventListener('click', suivante);
  b.append(s);
  document.body.classList.add('ep-avec-suite');
  document.querySelectorAll('.ep-ici').forEach(n => n.classList.remove('ep-ici'));
  s.classList.add('ep-ici');
}
function tic() {
  if (document.hidden || !c) return;
  c.reste = Math.max(0, c.reste - 1);
  const d = lire(); duJour(d).sec++; d.courant = c; ecrire(d);
  const t = byId('ep-temps'); if (t) t.textContent = c.reste ? '⏳ ' + mmss(c.reste) : '⏰ Fini';
  if (c.reste === 0) proposerSuite();
}
function suivante() {
  taire();
  if (c.i >= c.plan.length - 1 || c.reste <= 0) return terminer();
  c.i++; sauver(); etape();
}

/* ---------- entrer, quitter, finir ---------- */
function commencer(minutes) {
  const d = lire(), jour = aujourdhui();
  c = d.courant && d.courant.date === jour && d.courant.reste > 0 ? d.courant : { date: jour, i: 0, reste: minutes * 60, plan: programme() };
  document.body.classList.add('epaule');
  clearInterval(chrono); chrono = setInterval(tic, 1000);
  navigator.wakeLock?.request('screen').then(w => veille = w).catch(() => {});
  sauver(); etape();
}
function sortir() {
  taire(); clearInterval(chrono); question = null;
  veille?.release().catch(() => {}); veille = null;
  document.body.classList.remove('epaule', 'ep-avec-suite');
  document.querySelectorAll('.ep-ici').forEach(n => n.classList.remove('ep-ici'));
  byId('ep-barre')?.remove();
  c = null;
}
function quitter() { sauver(); sortir(); S.accueil(); carte() }
function terminer() {
  const d = lire(); duJour(d).fini = true; d.courant = null; ecrire(d);
  sortir();
  feuille('Bravo ! La séance est finie. 🎉');
  dire('Bravo ! La séance est finie.');
  carte();
}

/* ---------- les étapes ---------- */
function ecran(...k) {
  attendu = 'v-epaule';
  byId('v-epaule').replaceChildren(...k.filter(Boolean));
  window.APP.show('v-epaule');
  scrollTo(0, 0);
}
function etape() {
  const e = c.plan[c.i];
  barre(); question = null;
  ({ ecoute, recopie: () => ecriture('copy'), memoire: () => ecriture('mem'), tajwid: quizTajwid, francais: () => quizMots('francais'), anglais: () => quizMots('anglais'), arabe: () => quizMots('arabe'), asma: quizAsma, souffle })[e.id](e);
}
function quizAsma() {
  const data = window.ASMA_DATA || []; if (data.length < 4) return proposerSuite();
  const d = lire();
  const appris = data.map((x, i) => ({ x, i })).filter(o => (d.acquis['asma:' + o.i] || 0) > 0);
  const pool = appris.length >= 4 ? appris : data.map((x, i) => ({ x, i }));
  const q = choisir(pool, 3, o => 'asma:' + o.i).map(o => {
    const autres = choisir(pool.filter(y => y.i !== o.i), 2, y => 'asma:' + y.i);
    return { cle: 'asma:' + o.i, libelle: 'Noms d’Allah : ' + o.x[1], consigne: 'Quel est le sens de ce nom ?', ar: o.x[0],
      son: () => dire(o.x[0], 'ar'),
      choix: melange([o, ...autres]).map(y => ({ txt: y.x[3] + ' ' + y.x[2], bon: y.i === o.i })) };
  });
  serie('asma', q);
  dire('Écoutez le nom, puis touchez son sens.');
}
function ecoute(e) {
  const s = window.CORAN[e.v.n - 1];
  let fois = 0;
  const compte = el('p', { className: 'ep-consigne', textContent: 'Écoutez, puis répétez. 0 sur 3' });
  const jouer = btn('🔊 Écouter', 'primary'), redit = btn('🗣️ J’ai répété', 'ghost');
  redit.disabled = true;
  jouer.addEventListener('click', () => {
    taire();
    const apres = () => { redit.disabled = false; montrer(redit) };
    CA.play(s.n, [e.v.i], { onend: apres, onerror: () => { compte.textContent = 'Pas de son sans internet : lisez le verset à voix haute.'; apres() } });
  });
  redit.addEventListener('click', () => {
    fois++; redit.disabled = true;
    compte.textContent = 'Écoutez, puis répétez. ' + fois + ' sur 3';
    if (fois < 3) montrer(jouer);
    else { jouer.disabled = true; noter('ecoute', 'ecoute:' + s.n + ':' + e.v.i, s.fr + ' verset ' + (e.v.i + 1), true); proposerSuite() }
  });
  ecran(el('p', { className: 'ep-consigne', textContent: s.fr + ', verset ' + (e.v.i + 1) }), el('p', { className: 'ar ep-grand', dir: 'rtl', textContent: s.v[e.v.i] }), compte, jouer, redit);
  montrer(jouer);
  dire('Touchez le bouton qui brille pour écouter, puis répétez.');
}
function ecriture(mode) {
  const e = c.plan[c.i];
  attendu = 'v-ex';
  LS.set('sour-last', Object.assign(LS.get('sour-last', {}), { mode }));
  window.CAPP.open(e.v.n, e.v.i, true);
  question = { type: 'ecriture', essais: 0, mode };
  setTimeout(() => montrer(byId('pad')), 400);
  dire(mode === 'copy' ? 'Recopiez le verset dans le cahier qui brille, puis touchez Vérifier.' : 'Écrivez le verset de mémoire, puis touchez Vérifier.');
}
function resultatEcriture(juste) {
  if (!c || question?.type !== 'ecriture') return;
  const e = c.plan[c.i], nom = (window.CORAN[e.v.n - 1]?.fr || e.v.n) + ' verset ' + (e.v.i + 1) + (question.mode === 'copy' ? ' (recopié)' : ' (de mémoire)');
  question.essais++;
  noter('ecriture', 'ecrit:' + e.v.n + ':' + e.v.i + ':' + question.mode, nom, juste);
  if (juste || question.essais >= 3) proposerSuite();
  else setTimeout(() => montrer(byId('eraser')), 200);
}

const REGLES = [['bleu', '🔊 Clair', '#1f4e8c'], ['vert', '🔗 Collé', '#2e7d4f'], ['or', '🔄 Devient M', '#9a6b12'], ['violet', '👃 Caché', '#6a3d9a']];
function exemplesTajwid() {
  const l = [];
  (window.TAJWID_COURS || []).forEach(cours => cours.chapitres.filter(ch => ch.id === 'noun').forEach(ch => ch.fiches.forEach(f => {
    if (f.c) (f.ex || []).forEach(x => { if (x.v) l.push({ regle: f.c, v: x.v }) });
  })));
  (window.TAJWID_NOTIONS || []).forEach(n => (n.exemples || []).forEach(x => { if (x.v) l.push({ regle: n.c, v: x.v }) }));
  return l;
}
/* série de questions : une bonne réponse parmi plusieurs gros boutons */
function serie(domaine, questions) {
  let k = 0;
  const poser = () => {
    if (k >= questions.length) return proposerSuite();
    const q = questions[k];
    const zone = el('div', { className: 'ep-choix' + (q.images ? ' ep-images' : '') });
    const suite = btn('Question suivante ▶', 'primary', () => { k++; if (k >= questions.length) { suite.remove(); proposerSuite() } else poser() });
    suite.hidden = true;
    let repondu = false;
    q.choix.forEach(ch => {
      const b = btn(ch.txt, 'ghost');
      if (ch.couleur) b.style.background = ch.couleur;
      b.addEventListener('click', () => {
        if (repondu) return;
        repondu = true;
        noter(domaine, q.cle, q.libelle, ch.bon);
        [...zone.children].forEach((x, i) => { if (q.choix[i].bon) { x.classList.add('ep-bon'); x.style.background = '' } else x.style.opacity = .35 });
        if (!ch.bon) { b.classList.add('ep-faux'); b.style.background = ''; b.style.opacity = 1 }
        suite.hidden = false; montrer(suite);
        dire(ch.bon ? 'Bravo !' : 'Regardez la bonne réponse en vert.');
      });
      zone.append(b);
    });
    const ecouter = btn('🔊 Écouter', 'ghost', () => { taire(); q.son(); montrer(zone) });
    ecran(el('p', { className: 'ep-consigne', textContent: q.consigne + ' (' + (k + 1) + ' sur ' + questions.length + ')' }),
      q.ar ? el('p', { className: 'ar ep-grand', dir: 'rtl', textContent: q.ar }) : null, ecouter, zone, suite);
    montrer(ecouter);
  };
  poser();
}
function quizTajwid() {
  const q = choisir(exemplesTajwid(), 5, x => 'taj:' + x.v.join('.')).map(x => {
    const [s, v, d, f] = x.v, sourate = window.CORAN[s - 1], mots = sourate.v[v - 1].split(' ').slice(d, f + 1).join(' ');
    return { cle: 'taj:' + x.v.join('.'), libelle: 'Tajwîd ' + REGLES.find(r => r[0] === x.regle)[1].slice(3) + ' (' + sourate.fr + ' ' + v + ')',
      consigne: 'Comment lit-on le N ?', ar: mots, son: () => CA.play(s, [v - 1], { onerror: () => {} }),
      choix: REGLES.map(([id, txt, couleur]) => ({ txt, couleur, bon: id === x.regle })) };
  });
  serie('tajwid', q);
  dire('Regardez le mot, puis touchez la bonne couleur.');
}
function motsDe(langue) {
  if (langue === 'francais') return (window.FR?._t?.NOTIONS || []).flatMap(t => t.items.filter(i => i.p && i.f.length < 24).map(i => ({ mot: i.f, img: i.p, l: 'fr' })));
  const items = (window.EN_DATA?.themes || []).filter(t => !/^abc/.test(t.id)).flatMap(t => t.items.filter(i => i.p && i.a));
  return items.map(i => langue === 'anglais' ? { mot: i.e, img: i.p, l: 'en' } : { mot: i.a, img: i.p, l: 'ar' });
}
function quizMots(langue) {
  const tous = motsDe(langue);
  if (tous.length < 3) return proposerSuite();
  /* le début de la liste d'abord : on élargit à mesure que les mots sont acquis */
  const d = lire(), acquis = Object.keys(d.acquis).filter(k => k.startsWith(langue + ':')).length;
  const lot = tous.slice(0, 12 + acquis);
  const q = choisir(lot, 4, x => langue + ':' + x.mot).map(x => ({
    cle: langue + ':' + x.mot, libelle: ({ francais: 'Français', anglais: 'Anglais', arabe: 'Arabe' })[langue] + ' : ' + x.mot, images: true,
    consigne: 'Touchez le bon dessin', son: () => dire(x.mot, x.l),
    choix: melange([x, ...melange(tous.filter(y => y.img !== x.img)).slice(0, 3)]).map(y => ({ txt: y.img, bon: y.img === x.img }))
  }));
  serie(langue, q);
  dire('Touchez écouter, puis le bon dessin.');
}
function souffle() {
  let tours = 0, parti = false;
  const rond = el('div', { id: 'ep-rond' }), texte = el('p', { className: 'ep-consigne', textContent: 'Assise tranquillement. 6 respirations douces.' });
  const go = btn('▶ Commencer', 'primary', () => {
    if (parti) return;
    parti = true; go.hidden = true; montrer(null);
    const respire = inspire => {
      if (!rond.isConnected) return;
      if (tours >= 6) { texte.textContent = 'C’est bien. 🌿'; noter('souffle', 'souffle', 'Respiration', true); return proposerSuite() }
      texte.textContent = inspire ? 'Inspirez…' : 'Soufflez…';
      rond.style.transform = inspire ? 'scale(1)' : 'scale(.55)';
      setTimeout(() => { if (!inspire) tours++; respire(!inspire) }, 4000);
    };
    respire(true);
  });
  ecran(texte, rond, go);
  montrer(go);
  dire('Respirez doucement avec le rond.');
}

/* ---------- ma feuille ---------- */
const NOMS = { ecoute: '🔊 Écoute', ecriture: '✍️ Écriture', tajwid: '🎨 Tajwîd', francais: '🇫🇷 Français', anglais: '🇬🇧 Anglais', arabe: '🌙 Arabe', souffle: '🌿 Respiration' };
const barreOk = (ok, ko) => { const t = Math.max(1, ok + ko), i = el('i'), u = el('u'); i.style.width = 100 * ok / t + '%'; u.style.width = 100 * ko / t + '%'; return el('div', { className: 'ep-barre2' }, i, u) };
function total(jours, domaine) { return jours.reduce((s, [, j]) => { const e = j.etapes[domaine]; return e ? [s[0] + e[0], s[1] + e[1]] : s }, [0, 0]) }
function feuille(message) {
  const d = lire(), jours = Object.entries(d.jours).sort((a, b) => b[0].localeCompare(a[0]));
  const ilya = n => { const x = new Date(Date.now() - n * 864e5); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') };
  const recent = jours.filter(([k]) => k > ilya(7)), avant = jours.filter(([k]) => k <= ilya(7) && k > ilya(14));
  let serieJ = 0;
  for (let n = d.jours[ilya(0)]?.fini ? 0 : 1; d.jours[ilya(n)]?.fini; n++) serieJ++;
  const domaines = Object.keys(NOMS).map(id => {
    const [ok, ko] = total(recent, id), [ok0, ko0] = total(avant, id);
    if (!ok && !ko) return null;
    const p = Math.round(100 * ok / (ok + ko)), p0 = ok0 + ko0 ? Math.round(100 * ok0 / (ok0 + ko0)) : null;
    return el('div', { className: 'ep-jour' }, el('p', { textContent: NOMS[id] + ' : ✅ ' + ok + '  ❌ ' + ko + '  (' + p + ' %' + (p0 == null ? '' : p > p0 ? ', en hausse ⬆' : p < p0 ? ', en baisse ⬇' : ', stable') + ')' }), barreOk(ok, ko));
  }).filter(Boolean);
  const historique = jours.slice(0, 30).map(([k, j]) => {
    const t = Object.values(j.etapes).reduce((s, e) => [s[0] + e[0], s[1] + e[1]], [0, 0]);
    return el('div', { className: 'ep-jour' },
      el('p', { textContent: (j.fini ? '🏁 ' : '◐ ') + new Date(k + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + Math.round(j.sec / 60) + ' min · ✅ ' + t[0] + '  ❌ ' + t[1] }),
      barreOk(t[0], t[1]), j.rates.length ? el('p', { textContent: 'À revoir : ' + j.rates.join(' ; ') }) : null);
  });
  attendu = 'v-epaule';
  window.APP.title('Ma feuille');
  ecran(message ? el('p', { className: 'msg on good', textContent: message }) : null,
    el('h2', { textContent: '📋 Ma feuille de progression' }),
    el('p', { className: 'ep-consigne', textContent: '🔥 ' + serieJ + ' jour(s) de suite · ✨ ' + Object.values(d.acquis).filter(n => n >= 3).length + ' chose(s) bien acquise(s) · 🔁 ' + Object.keys(d.revoir).length + ' à revoir' }),
    el('h3', { className: 'bcat', textContent: 'Ces 7 jours' }), ...(domaines.length ? domaines : [el('p', { textContent: 'Rien encore : faites une première séance.' })]),
    el('h3', { className: 'bcat', textContent: 'Jour après jour' }), ...historique);
}

/* ---------- la carte sur l'accueil et l'écran de départ ---------- */
function depart() {
  const d = lire(), reste = d.courant && d.courant.date === aujourdhui() && d.courant.reste > 0 ? d.courant : null;
  const plan = reste ? reste.plan : programme();
  window.APP.title('Sur l’épaule');
  const duree = LS.get('sour-epaule-reglage', {}).min || 15;
  const debut = reste ? btn('▶ Reprendre (' + Math.ceil(reste.reste / 60) + ' min restantes)', 'primary', () => commencer(duree)) : btn('▶ Commencer (' + duree + ' minutes)', 'primary', () => commencer(duree));
  ecran(el('h2', { textContent: '🎯 Sur l’épaule' }),
    el('p', { className: 'ep-consigne', textContent: 'Aujourd’hui : ' + plan.length + ' petites étapes. Touchez toujours ce qui brille.' }),
    el('ol', {}, ...plan.map((p, k) => el('li', { textContent: p.nom + (reste && k < reste.i ? ' ✅' : '') }))),
    debut,
    reste ? null : btn('Séance courte (10 minutes)', 'ghost', () => commencer(10)),
    reste ? null : btn('Séance longue (20 minutes)', 'ghost', () => commencer(20)),
    btn('📋 Ma feuille de progression', 'ghost', () => feuille()));
  montrer(debut);
}
function carte() {
  const b = byId('ep-carte'); if (!b) return;
  const d = lire(), j = d.jours[aujourdhui()];
  const reste = d.courant && d.courant.date === aujourdhui() && d.courant.reste > 0;
  b.replaceChildren(el('b', { textContent: '🎯 Sur l’épaule' }),
    el('span', { textContent: j?.fini ? '✅ Séance du jour faite. Bravo !' : reste ? '▶ Reprendre la séance du jour' : 'Ma séance du jour, guidée' }));
}

function init() {
  const main = document.querySelector('main');
  if (!byId('v-epaule')) main.append(el('section', { className: 'view', id: 'v-epaule' }));
  const tuiles = byId('tuiles');
  if (tuiles && !byId('ep-carte')) {
    const b = el('button', { type: 'button', id: 'ep-carte' });
    b.addEventListener('click', depart);
    tuiles.before(b);
    carte();
  }
  /* on écoute le résultat des écritures, sans rien changer à l'écran d'écriture */
  const stats = S.services.stats;
  S.services.stats = (type, app, n, ref) => {
    stats(type, app, n, ref);
    if (type === 'verif') setTimeout(() => resultatEcriture(String(ref).split(':')[2] === 'juste'), 50);
  };
  byId('v-ex')?.addEventListener('click', e => { if (e.target.id === 'selfok') resultatEcriture(true) });
  byId('pad')?.addEventListener('pointerup', () => { if (c && question?.type === 'ecriture' && !byId('ep-barre')?.querySelector('.ep-suite')) { document.querySelectorAll('.ep-ici').forEach(x => x.classList.remove('ep-ici')); byId('check').classList.add('ep-ici') } });
  /* en mode « Sur l'épaule », on reste sur l'étape en cours */
  new MutationObserver(() => {
    const v = main.querySelector('.view.on')?.id;
    if (c && v !== attendu && byId(attendu)) window.APP.show(attendu);
    if (v === 'v-home') carte();
  }).observe(main, { subtree: true, attributes: true, attributeFilter: ['class'] });
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
window.EPAULE = { depart, feuille, actif: () => !!c };
})();
