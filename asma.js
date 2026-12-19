/* Appli « Les noms d'Allah » (lot 8 bis, Mistral v2.1) — apprentissage actif des 99 noms :
   écouter et répéter, quel est le sens ?, trouve le nom, écrire au stylet, invoquer, chapelet.
   Groupes de 5 noms, révision espacée (asma-prog, boîtes de Leitner). Hors ligne complet. */
(function () {
  const S = window.SOURATES; if (!S || !window.ASMA_DATA) return;
  const DATA = window.ASMA_DATA;
  const LS = S.LS;
  const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
  const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
  const say = (t, l) => { const v = S.services.voix || window.VOIX; if (v) v.say(t, l || 'fr') };
  /* v2.0.21 : voix arabe enregistrée pour chacun des 99 noms (asma-audio/NNN.mp3), la voix de la tablette sert de secours */
  let auAsma = null;
  const stopAsma = () => { if (auAsma) { try { auAsma.pause() } catch (e) {} auAsma = null } };
  (window.__sourStops = window.__sourStops || []).push(stopAsma);
  const dire = d => {
    const i = DATA.findIndex(x => x[0] === d[0]);
    if (i < 0) return say(d[0], 'ar');
    const v = S.services.voix || window.VOIX; if (v && v.stop) v.stop();
    stopAsma();
    fetch('asma-audio/' + String(i + 1).padStart(3, '0') + '.mp3').then(r => { if (!r.ok) throw 0; return r.blob() })
      .then(b => { const a = new Audio(URL.createObjectURL(b)); auAsma = a; a.onended = () => { URL.revokeObjectURL(a.src); if (auAsma === a) auAsma = null }; return a.play() })
      .catch(() => say(d[0], 'ar'));
  };
  const melange = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

  /* progression Leitner : 'asma-prog' = {indice:{box,due,seen}} */
  const DAYS = [0, 1, 3, 7];
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10) };
  const prog = () => LS.get('asma-prog', {});
  function review(i, bon) {
    const p = prog(), w = p[i] || (p[i] = { box: 0, due: today(), seen: 0 });
    w.seen++; w.box = bon ? Math.min(3, w.box + 1) : 0; w.due = addDays(today(), DAYS[w.box]);
    LS.set('asma-prog', p);
    try { S.services.stats(bon ? 'reussit' : 'rate', 'asma-husna', 1, 'n' + i) } catch (e) {}
  }
  /* écouter ou invoquer compte comme « vu », pas comme réussi : seuls les jeux font monter un nom */
  function vu(i) { const p = prog(), w = p[i] || (p[i] = { box: 0, due: today(), seen: 0 }); w.seen++; LS.set('asma-prog', p) }
  const acquis = () => Object.values(prog()).filter(w => w.box >= 3).length;
  /* v2.0.18 : nombre de noms par séance au choix (5, 10, 20, 33 ou les 99) */
  const N = () => { const n = LS.get('asma-taille', 5); return [5, 10, 20, 33, 99].includes(n) ? n : 5 };
  /* groupe du jour : N noms dus (box<3 et due<=aujourd'hui), sinon les 5 premiers non acquis */
  function groupeDuJour() {
    const p = prog();
    const dus = DATA.map((x, i) => i).filter(i => { const w = p[i]; return !w || (w.box < 3 && w.due <= today()) });
    const choix = dus.length ? dus : DATA.map((x, i) => i).filter(i => !(p[i] && p[i].box >= 3));
    return (choix.length ? choix : DATA.map((x, i) => i)).slice(0, N());
  }
  const vocatif = ar => 'يَا ' + ar.replace(/^\u0627\u0644/, '').replace(/\u064F$/, '\u064F');

  document.head.append(el('style', { textContent: `
.appvue .as-carte{background:var(--paper);border:2px solid var(--line);border-radius:24px;padding:18px;margin-bottom:16px;text-align:center}
.appvue .as-nom{font-size:52px!important;line-height:2;color:var(--lapis2)}
.appvue .as-tr{color:var(--soft);font-size:26px!important}
.appvue .as-sens{font-size:30px!important;font-weight:700}
.appvue .as-choix{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));margin-top:14px}
.appvue .as-choix button{min-height:110px;font-size:28px!important;border-radius:22px;border:4px solid var(--line);background:var(--paper);color:var(--ink);font-weight:700}
.appvue .as-bon{background:#e3f1e8!important;border-color:var(--ok)!important}
.appvue .as-pad{border:3px solid var(--gold);border-radius:20px;background:var(--paper);touch-action:none;margin-top:12px}
.appvue .as-pad canvas{display:block;width:100%;touch-action:none}
` }));

  function carteNom(i, avecActions) {
    const d = DATA[i];
    const c = el('div', { className: 'as-carte' });
    c.append(el('p', { className: 'ar as-nom', dir: 'rtl', textContent: d[0] }),
      el('p', { className: 'as-tr', textContent: d[1] }),
      el('p', { className: 'as-sens', textContent: d[3] + ' ' + d[2] }));
    if (avecActions) {
      const acts = el('div', { className: 'tools' });
      acts.append(btn('🔊 Écouter en arabe', 'primary', () => dire(d)),
        btn('🔊 Le sens en français', 'ghost', () => say(d[2], 'fr')),
        btn('🗣️ J’ai répété', 'ghost', () => { vu(i); say('Bravo !', 'fr'); }));
      c.append(acts);
    }
    return c;
  }

  function ecranAccueil(vue) {
    const p = prog();
    vue.replaceChildren(
      el('h2', { textContent: '🌟 Les noms d’Allah' }),
      el('p', { className: 'lead', textContent: '99 noms à apprendre, ' + N() + ' par séance. Déjà bien installés : ' + acquis() + ' sur 99.' }));
    const gr = el('div', { className: 'cards' });
    const carte = (ico, t, meta, fn) => { const b = el('button', { type: 'button', className: 'card' }); b.append(el('span', { className: 'ico', textContent: ico }), el('span', { className: 'fr', textContent: t }), el('span', { className: 'meta', textContent: meta })); b.addEventListener('click', fn); return b };
    gr.append(
      carte('📜', 'Les 99 noms', 'Tous les noms, du 1 au 99', () => ecranListe(vue)),
      carte('📖', 'Écouter et répéter', 'Les ' + N() + ' noms du jour', () => ecranEcouter(vue)),
      carte('❓', 'Quel est le sens ?', 'Le nom → le bon sens', () => ecranSens(vue)),
      carte('🔍', 'Trouve le nom', 'Le sens → le bon nom', () => ecranTrouve(vue)),
      carte('✍️', 'Écrire le nom', 'Au stylet, avec puis sans modèle', () => ecranEcrire(vue)),
      carte('🤲', 'Invoquer', 'Une invocation avec ce nom', () => ecranInvoquer(vue)),
      carte('📿', 'Mon chapelet', 'Défiler les noms appris', () => ecranChapelet(vue)));
    vue.append(gr);
    vue.append(el('h3', { textContent: 'Combien de noms par séance ?' }));
    const tailles = el('div', { className: 'tools' });
    [5, 10, 20, 33, 99].forEach(n => { const b = btn(n === 99 ? 'Les 99' : String(n), N() === n ? 'primary' : 'ghost', () => { LS.set('asma-taille', n); ecranAccueil(vue) }); tailles.append(b) });
    vue.append(tailles);
    const g = groupeDuJour();
    vue.append(el('h3', { textContent: '📅 Les ' + g.length + ' noms du jour' }));
    g.forEach(i => vue.append(carteNom(i, true)));
  }

  /* v2.0.18 : la liste complète des 99 noms */
  function ecranListe(vue) {
    const p = prog();
    vue.replaceChildren(el('h2', { textContent: '📜 Les 99 noms d’Allah' }),
      el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
      el('p', { className: 'lead', textContent: 'Touchez un nom pour l’entendre. ✔ = déjà bien installé.' }));
    DATA.forEach((d, i) => {
      const c = el('div', { className: 'as-carte' });
      c.append(el('p', { className: 'as-tr', textContent: (i + 1) + ' / 99' + (p[i] && p[i].box >= 3 ? '  ✔' : '') }),
        el('p', { className: 'ar as-nom', dir: 'rtl', textContent: d[0] }),
        el('p', { className: 'as-tr', textContent: d[1] }),
        el('p', { className: 'as-sens', textContent: d[3] + ' ' + d[2] }));
      const acts = el('div', { className: 'tools' });
      acts.append(btn('🔊 Écouter en arabe', 'primary', () => dire(d)), btn('🔊 Le sens', 'ghost', () => say(d[2], 'fr')));
      c.append(acts); vue.append(c);
    });
    scrollTo(0, 0);
  }

  function ecranEcouter(vue) {
    const g = groupeDuJour();
    vue.replaceChildren(el('h2', { textContent: '📖 Écouter et répéter' }),
      el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
      el('p', { className: 'lead', textContent: 'Écoutez le nom en arabe, répétez-le, puis touchez « J’ai répété ».' }));
    g.forEach(i => vue.append(carteNom(i, true)));
  }

  function questionSens(vue, i, suite) {
    const d = DATA[i];
    const autres = melange(DATA.map((x, k) => k).filter(k => k !== i && DATA[k][2] !== d[2])).slice(0, 2);
    const choix = melange([i, ...autres]);
    vue.replaceChildren(el('h2', { textContent: '❓ Quel est le sens ?' }),
      el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
      el('p', { className: 'ar as-nom', dir: 'rtl', textContent: d[0], style: 'text-align:center' }),
      el('div', { className: 'tools' }, btn('🔊 Écouter le nom', 'primary', () => dire(d))));
    const z = el('div', { className: 'as-choix' });
    choix.forEach(k => {
      const b = el('button', { type: 'button', textContent: DATA[k][3] + ' ' + DATA[k][2] });
      b.addEventListener('click', () => {
        z.querySelectorAll('button').forEach(x => x.disabled = true);
        const bon = k === i;
        if (bon) b.classList.add('as-bon');
        review(i, bon);
        const msg = el('p', { className: 'msg on ' + (bon ? 'good' : 'try'), textContent: bon ? '✅ Bravo, c’est juste !' : 'Pas grave : le bon sens est « ' + d[2] + ' ».' });
        vue.append(msg);
        if (bon) say('Bravo !', 'fr'); else say(d[2], 'fr');
        vue.append(btn('▶ Question suivante', 'primary', suite));
      });
      z.append(b);
    });
    vue.append(z);
  }
  function ecranSens(vue) {
    const g = groupeDuJour();
    let k = 0;
    const suite = () => { k++; if (k < g.length) questionSens(vue, g[k], suite); else { vue.append(el('p', { className: 'msg on good', textContent: '🎉 Groupe terminé !' })); vue.append(btn('◀ Retour', 'primary', () => ecranAccueil(vue))) } };
    questionSens(vue, g[0], suite);
  }

  function ecranTrouve(vue) {
    const g = groupeDuJour();
    let k = 0;
    const poser = () => {
      if (k >= g.length) { vue.replaceChildren(el('h2', { textContent: '🎉 Groupe terminé !' }), btn('◀ Retour', 'primary', () => ecranAccueil(vue))); return }
      const i = g[k], d = DATA[i];
      const autres = melange(DATA.map((x, j) => j).filter(j => j !== i && DATA[j][2] !== DATA[i][2])).slice(0, 2);
      const choix = melange([i, ...autres]);
      vue.replaceChildren(el('h2', { textContent: '🔍 Trouve le nom' }),
        el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
        el('p', { className: 'lead', textContent: 'Écoutez le sens, puis touchez le bon nom écrit.' }),
        el('div', { className: 'tools' }, btn('🔊 Écouter le sens', 'primary', () => say(d[2], 'fr'))),
        el('p', { className: 'as-sens', textContent: d[3] + ' ' + d[2], style: 'text-align:center' }));
      const z = el('div', { className: 'as-choix' });
      choix.forEach(j => {
        const b = el('button', { type: 'button', textContent: DATA[j][0], style: 'font-family:"Amiri Quran",serif;font-size:40px' });
        b.addEventListener('click', () => {
          z.querySelectorAll('button').forEach(x => x.disabled = true);
          const bon = j === i;
          if (bon) b.classList.add('as-bon');
          review(i, bon);
          vue.append(el('p', { className: 'msg on ' + (bon ? 'good' : 'try'), textContent: bon ? '✅ Bravo !' : 'C’était : ' + d[0] + ' (' + d[1] + ')' }));
          k++; vue.append(btn('▶ Suivant', 'primary', poser));
        });
        z.append(b);
      });
      vue.append(z);
    };
    poser();
  }

  function ecranEcrire(vue) {
    const g = groupeDuJour();
    let k = 0, avecModele = true;
    const poser = () => {
      if (k >= g.length) { vue.replaceChildren(el('h2', { textContent: '🎉 Groupe terminé !' }), btn('◀ Retour', 'primary', () => ecranAccueil(vue))); return }
      const i = g[k], d = DATA[i];
      vue.replaceChildren(el('h2', { textContent: '✍️ Écrire le nom' }),
        el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
        el('p', { className: 'lead', textContent: avecModele ? 'Recopiez le nom dans le cadre, avec le stylet.' : 'Maintenant sans modèle : écrivez le nom de mémoire.' }),
        el('p', { className: 'ar as-nom', dir: 'rtl', textContent: avecModele ? d[0] : '…', style: 'text-align:center' }),
        el('div', { className: 'tools' }, btn('🔊 Écouter', 'ghost', () => dire(d))));
      const pad = el('div', { className: 'as-pad' });
      const cv = el('canvas'); pad.append(cv);
      const ctx = cv.getContext('2d');
      const fit = () => { cv.width = Math.min(600, vue.clientWidth - 40) * (devicePixelRatio || 1); cv.height = 220 * (devicePixelRatio || 1); cv.style.height = '220px'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d1b16' };
      fit();
      let cur = null;
      cv.addEventListener('pointerdown', e => { e.preventDefault(); cur = [e.offsetX, e.offsetY]; ctx.fillStyle = '#1d1b16'; ctx.beginPath(); ctx.arc(e.offsetX, e.offsetY, 3, 0, 7); ctx.fill() });
      cv.addEventListener('pointermove', e => { if (!cur) return; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cur[0], cur[1]); ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); cur = [e.offsetX, e.offsetY] });
      cv.addEventListener('pointerup', () => { cur = null });
      const acts = el('div', { className: 'tools' });
      acts.append(btn('🧽 Effacer', 'ghost', () => ctx.clearRect(0, 0, cv.width, cv.height)));
      if (avecModele) acts.append(btn('▶ Sans modèle', 'primary', () => { avecModele = false; poser() }));
      else acts.append(btn('✅ J’ai écrit', 'primary', () => { review(i, true); avecModele = true; k++; poser() }));
      vue.append(pad, acts);
    };
    poser();
  }

  function ecranInvoquer(vue) {
    const g = groupeDuJour();
    let k = 0;
    const poser = () => {
      if (k >= g.length) { vue.replaceChildren(el('h2', { textContent: '🎉 Groupe terminé !' }), btn('◀ Retour', 'primary', () => ecranAccueil(vue))); return }
      const i = g[k], d = DATA[i];
      const invAr = vocatif(d[0]);
      const invFr = 'Ô Toi qui es ' + d[2].toLowerCase() + ', exauce mon invocation.';
      vue.replaceChildren(el('h2', { textContent: '🤲 Invoquer' }),
        el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))),
        el('p', { className: 'ar as-nom', dir: 'rtl', textContent: invAr, style: 'text-align:center' }),
        el('p', { className: 'as-sens', textContent: invFr, style: 'text-align:center' }),
        el('div', { className: 'tools' },
          btn('🔊 Dire l’invocation en arabe', 'primary', () => say(invAr, 'ar')),
          btn('🔊 Dire en français', 'ghost', () => say(invFr, 'fr')),
          btn('✅ J’ai invoqué', 'ghost', () => { vu(i); k++; poser() })));
    };
    poser();
  }

  function ecranChapelet(vue) {
    const p = prog();
    const appris = DATA.map((x, i) => i).filter(i => p[i] && p[i].seen > 0);
    vue.replaceChildren(el('h2', { textContent: '📿 Mon chapelet des noms' }),
      el('div', { className: 'tools' }, btn('◀ Retour', 'ghost', () => ecranAccueil(vue))));
    if (!appris.length) { vue.append(el('p', { className: 'lead', textContent: 'Aucun nom appris pour le moment : commencez par « Écouter et répéter ».' })); return }
    let k = 0, compte = 0;
    const zone = el('div', { className: 'as-carte' });
    const compteur = el('p', { className: 'as-sens', textContent: '0 nom récité' });
    const poser = () => {
      const i = appris[k % appris.length], d = DATA[i];
      zone.replaceChildren(el('p', { className: 'ar as-nom', dir: 'rtl', textContent: d[0] }),
        el('p', { className: 'as-tr', textContent: d[1] + ' — ' + d[2] }));
      dire(d);
    };
    const acts = el('div', { className: 'tools' });
    acts.append(btn('📿 Nom suivant', 'primary', () => { compte++; k++; compteur.textContent = compte + ' nom' + (compte > 1 ? 's' : '') + ' récité' + (compte > 1 ? 's' : ''); poser() }));
    vue.append(zone, compteur, acts);
    poser();
  }

  S.register({
    id: 'asma-husna', numero: null, nom: { fr: 'Les noms d’Allah', ar: 'أَسْمَاءُ اللَّهِ الْحُسْنَى' }, icone: '🌟', categorie: 'foi',
    consigne: 'Les 99 noms d’Allah, 5, 10, 20, 33 ou les 99 par séance : écoutez, trouvez le sens, écrivez, invoquez. Votre progression est gardée.',
    meta: 'Les 99 noms, liste complète et jeux',
    stockage: ['asma-prog'],
    ouvrir(vue, services) { ecranAccueil(vue) }
  });
  if (!LS.get('asma-ajoute', false)) { S.favori('asma-husna', true); LS.set('asma-ajoute', true) }
})();
