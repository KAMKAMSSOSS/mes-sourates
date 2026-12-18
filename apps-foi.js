/* Applis « Foi » et « Langues » v2.0.0 — numéros 9, 10, 11, 12, 13, 18, 20, 21, 47, 48, 50, 64, 65.
   Hors ligne d'abord ; Gemini (relais PC1 ou clé des Réglages) uniquement en option, jamais bloquant. */
(() => {
if (!window.SOURATES) return;
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const REG = a => window.SOURATES.register(a);
const SURAHS = () => window.CORAN || [];
const S = () => window.SOURATES;
const say = (s, v) => { const vo = (window.SOURATES.services.voix || window.VOIX); if (vo) vo.say(s, v || 'fr') };
const bigBtn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
const cardBtn = (ico, fr, meta, fn) => { const b = el('button', { type: 'button', className: 'card' }); b.append(el('span', { className: 'ico', textContent: ico, 'aria-hidden': 'true' }), el('span', { className: 'fr', textContent: fr }), el('span', { className: 'meta', textContent: meta || '' })); b.addEventListener('click', fn); return b };
const titre = (vue, t) => { vue.replaceChildren(el('h2', { textContent: t })) };
const note = (vue, t, cls) => vue.append(el('p', { className: 'msg on ' + (cls || 'info'), textContent: t }));
const SURAH_NOM = n => { const s = SURAHS().find(x => x.n === n); return s ? s.fr + ' — ' + s.ar : ('Sourate ' + n) };

/* ---------- 9 · Répéter après le récitant ---------- */
REG({
  id: 'coran-repeter', numero: 9, nom: { fr: 'Répéter le Coran', ar: 'تَكْرَارُ الْقُرْآن' }, icone: '🔁', categorie: 'foi',
  consigne: 'Choisissez une sourate, puis un verset : écoutez le récitant, puis répétez à voix haute.',
  meta: 'Écouter un verset et le répéter',
  stockage: ['sour-prog'],
  ouvrir(vue) {
    titre(vue, '🔁 Répéter après le récitant');
    const zone = el('div'); vue.append(zone);
    const liste = SURAHS();
    const gr = el('div', { className: 'cards subj' });
    liste.forEach(s => gr.append(cardBtn('📖', s.n + '. ' + s.fr, s.ar, () => {
      zone.replaceChildren();
      const vgr = el('div', { className: 'cards' });
      s.v.forEach((v, i) => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { className: 'ar', textContent: v, dir: 'rtl' }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter le verset ' + (i + 1), 'primary', () => {
          try { window.CA && CA.play(s.n, [i], { onerror: () => say('Le son demande une connexion internet, ou gardez le son de la sourate sur la tablette.', 'fr') }) } catch (e) { say('Écoute indisponible.', 'fr') }
        }));
        acts.append(bigBtn('🎤 Je répète', 'ghost', async () => {
          const r = await S().services.micro.enregistrer(30000);
          if (!r) { say('Le micro est bloqué. Autorisez-le puis réessayez.', 'fr'); return }
          say('À vous : répétez le verset.', 'fr');
          const au = new Audio(URL.createObjectURL(r.blob)); au.play().catch(() => {});
        }));
        row.append(acts); vgr.append(row);
      });
      zone.append(vgr);
    })));
    zone.append(gr);
  }
});

/* ---------- 10 · Mémoriser pas à pas (indices) ---------- */
REG({
  id: 'coran-indices', numero: 10, nom: { fr: 'Mémoriser pas à pas', ar: 'حِفْظٌ خُطْوَةً بِخُطْوَة' }, icone: '👁️', categorie: 'foi',
  consigne: 'Choisissez un verset : des mots sont cachés. Touchez un « … » pour le montrer, puis dites le verset de mémoire.',
  meta: 'Verset avec indices, mot par mot',
  stockage: ['sour-prog'],
  ouvrir(vue) {
    titre(vue, '👁️ Mémoriser pas à pas');
    const zone = el('div'); vue.append(zone);
    const gr = el('div', { className: 'cards subj' });
    SURAHS().forEach(s => gr.append(cardBtn('📖', s.n + '. ' + s.fr, s.ar, () => {
      zone.querySelectorAll('.cards').forEach(x => x.remove());
      const vgr = el('div', { className: 'cards' });
      s.v.forEach((v, i) => {
        const mots = v.split(' ');
        const caches = mots.map((_, k) => k % 2 === 1 && mots.length > 3);
        const row = el('div', { className: 'brow' });
        const pv = el('p', { className: 'ar', dir: 'rtl' });
        mots.forEach((m, k) => {
          const w = el('span', { className: 'w', textContent: caches[k] ? '…' : m });
          if (caches[k]) { w.style.cursor = 'pointer'; w.addEventListener('click', () => { w.textContent = m; w.classList.add('ok') }) }
          pv.append(w, ' ');
        });
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter', 'primary', () => { try { window.CA && CA.play(s.n, [i], {}) } catch (e) {} }));
        acts.append(bigBtn('👁 Tout montrer', 'ghost', () => { pv.querySelectorAll('.w').forEach(w => { w.textContent = w.classList.contains('ok') || !caches[mots.indexOf(w.textContent)] ? w.textContent : w.textContent; }) ; pv.querySelectorAll('.w').forEach((w, k) => { w.textContent = mots[k]; w.classList.add('ok') }) }));
        acts.append(bigBtn('✍️ Je l\u2019écris de mémoire', 'ghost', () => { if (window.CAPP) CAPP.open(s.n, i, true) }));
        row.append(pv, acts); vgr.append(row);
      });
      zone.append(vgr);
    })));
    zone.append(gr);
  }
});

/* ---------- 11 · Mes 3 versets du jour ---------- */
REG({
  id: 'coran-revision', numero: 11, nom: { fr: 'Mes 3 versets du jour', ar: 'آيَاتُ الْيَوْم' }, icone: '⭐', categorie: 'foi',
  consigne: 'Voici jusqu\u2019à trois versets que vous avez déjà écrits de mémoire. Touchez « Réviser » pour les revoir aujourd\u2019hui.',
  meta: 'Révision des versets appris',
  stockage: ['sour-prog'],
  ouvrir(vue) {
    titre(vue, '⭐ Mes 3 versets du jour');
    const prog = LS.get('sour-prog', {});
    const jour = new Date().toISOString().slice(0, 10);
    const graine = [...jour].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
    const melange = l => l.map((x, k) => [((graine ^ (k * 2654435761)) >>> 0) % 100003, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let choix = [];
    for (const s of SURAHS()) {
      const p = prog[s.n] || {};
      s.v.forEach((v, i) => { if (p[i] && p[i].mem > 0) choix.push({ n: s.n, i }) });
    }
    let nouveaux = false;
    if (!choix.length) {
      nouveaux = true;
      [1, 112, 113, 114, 108, 103].forEach(n => { const s = SURAHS().find(x => x.n === n); if (s) s.v.forEach((v, i) => choix.push({ n, i })) });
      note(vue, 'Vous n\u2019avez pas encore de verset écrit de mémoire. Voici trois versets courts pour commencer aujourd\u2019hui : écoutez-les, puis apprenez-les.', 'info');
      if (!choix.length) return;
    }
    choix = melange(choix);
    const l = el('div', { className: 'cards' });
    choix.slice(0, 3).forEach(c => {
      const s = SURAHS().find(x => x.n === c.n);
      const row = el('div', { className: 'brow' });
      row.append(el('p', { textContent: SURAH_NOM(c.n) + ' · verset ' + (c.i + 1) }));
      row.append(el('p', { className: 'ar', dir: 'rtl', textContent: s.v[c.i] }));
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn(nouveaux ? '✍️ Apprendre ce verset' : '✍️ Réviser ce verset', 'primary', () => { if (window.CAPP) { if (nouveaux) CAPP.open(c.n, c.i); else CAPP.open(c.n, c.i, true) } }));
      acts.append(bigBtn('🔊 L\u2019écouter', 'ghost', () => { try { window.CA && CA.play(c.n, [c.i], {}) } catch (e) {} }));
      row.append(acts); l.append(row);
    });
    vue.append(l);
  }
});

/* ---------- 12 · Heures de prière ---------- */
REG({
  id: 'prieres', numero: 12, nom: { fr: 'Heures de prière', ar: 'أَوْقَاتُ الصَّلَاة' }, icone: '🕌', categorie: 'foi',
  consigne: 'Les heures de prière de votre ville seront réglées par Kamel. En attendant, demandez-les à Kamel ou regardez le calendrier de la mosquée.',
  meta: 'Horaires de prière (ville à régler)',
  stockage: ['sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '🕌 Heures de prière');
    services.reglages().then(r => {
      if (r && r.ville) note(vue, 'Ville réglée : ' + r.ville + '. Les horaires exacts seront ajoutés par Kamel.', 'info');
      else note(vue, 'Kamel doit d\u2019abord régler la ville et la méthode de calcul (réglages PC1). En attendant, demandez les horaires à Kamel.', 'info');
    });
    note(vue, 'Rappel : la prière du vendredi (Jumu\u2019a) se fait à la mosquée.', 'try');
    vue.append(el('h3', { textContent: 'Les 5 prières de la journée' }));
    const P5 = [['🌄', 'Fajr, à l\u2019aube', 'صَلَاةُ الْفَجْرِ', 2], ['☀️', 'Dhuhr, à midi', 'صَلَاةُ الظُّهْرِ', 4], ['🌤️', 'Asr, l\u2019après-midi', 'صَلَاةُ الْعَصْرِ', 4], ['🌇', 'Maghrib, au coucher du soleil', 'صَلَاةُ الْمَغْرِبِ', 3], ['🌙', 'Isha, la nuit', 'صَلَاةُ الْعِشَاءِ', 4]];
    const gr = el('div', { className: 'cards subj' });
    P5.forEach(p => gr.append(cardBtn(p[0], p[1], p[3] + ' rak\u2019a · touchez pour entendre le nom en arabe', () => say(p[2], 'ar'))));
    vue.append(gr);
  }
});

/* ---------- invocations (contenu standard, à valider par Kamel) ---------- */
const ADHKAR = [
  { fr: 'Au nom de Dieu, le Clément, le Miséricordieux', ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
  { fr: 'Louange à Dieu', ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ' },
  { fr: 'Gloire à Dieu', ar: 'سُبْحَانَ اللَّهِ' },
  { fr: 'Je demande pardon à Dieu', ar: 'أَسْتَغْفِرُ اللَّهَ' },
  { fr: 'Il n\u2019y a de force ni de puissance que par Dieu', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ' },
  { fr: 'Que Dieu te bénisse (en réponse à un merci)', ar: 'بَارَكَ اللَّهُ فِيكِ' },
  { fr: 'Que la paix soit sur vous', ar: 'السَّلَامُ عَلَيْكُمْ' },
  { fr: 'Si Dieu le veut', ar: 'إِنْ شَاءَ اللَّهُ' },
  { fr: 'Grâce à Dieu (tout va bien)', ar: 'الْحَمْدُ لِلَّهِ' },
  { fr: 'Que Dieu te guérisse', ar: 'شَافَاكِ اللَّهُ' }
];
ADHKAR.push(...((window.CONTENU_PLUS || {}).adhkar || []));

/* ---------- 13 · Invocations du jour ---------- */
REG({
  id: 'invocations', numero: 13, nom: { fr: 'Invocations du jour', ar: 'أَذْكَارُ الْيَوْم' }, icone: '📿', categorie: 'foi',
  consigne: 'Touchez une invocation pour l\u2019entendre en arabe, puis répétez-la.',
  meta: 'Invocations à écouter, répéter et compter',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '📿 Invocations du jour');
    const cpt = el('div'); vue.append(cpt);
    const jour = new Date().toISOString().slice(0, 10);
    const compter = a => {
      const total = a.n || 33;
      const st = LS.get('sour-dhikr', {}); if (st.jour !== jour) { st.jour = jour; st.c = {} }
      cpt.replaceChildren();
      const row = el('div', { className: 'brow' });
      const nb = el('p', { style: 'font-size:64px;font-weight:800;text-align:center;margin:8px 0' });
      const maj = () => { nb.textContent = (st.c[a.ar] || 0) + ' / ' + total };
      row.append(el('h3', { textContent: '📿 Mon chapelet' }), el('p', { className: 'ar', dir: 'rtl', textContent: a.ar }), el('p', { textContent: a.fr }), nb);
      const acts = el('div', { className: 'tools' });
      const gros = bigBtn('👆 Je touche à chaque fois', 'primary', () => {
        st.c[a.ar] = (st.c[a.ar] || 0) + 1; LS.set('sour-dhikr', st); maj();
        try { if (navigator.vibrate) navigator.vibrate(30) } catch (e) {}
        if (st.c[a.ar] === total) say('Bravo, ' + total + ' fois. Que Dieu accepte.', 'fr');
      });
      gros.style.minHeight = '140px';
      acts.append(gros, bigBtn('🔊 Écouter', 'ghost', () => say(a.ar, 'ar')), bigBtn('↺ Recommencer', 'ghost', () => { st.c[a.ar] = 0; LS.set('sour-dhikr', st); maj() }), bigBtn('✖ Fermer', 'ghost', () => cpt.replaceChildren()));
      row.append(acts); cpt.append(row); maj();
      try { cpt.scrollIntoView({ behavior: 'smooth', block: 'start' }) } catch (e) {}
    };
    const l = el('div', { className: 'cards' });
    ADHKAR.forEach(a => {
      const row = el('div', { className: 'brow' });
      row.append(el('p', { textContent: a.fr }), el('p', { className: 'ar', dir: 'rtl', textContent: a.ar }));
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🔊 Écouter en arabe', 'primary', () => say(a.ar, 'ar')));
      acts.append(bigBtn('🔊 Lire en français', 'ghost', () => say(a.fr, 'fr')));
      acts.append(bigBtn('📿 Compter (' + (a.n || 33) + ' fois)', 'ghost', () => compter(a)));
      row.append(acts); l.append(row);
    });
    vue.append(l);
  }
});

/* ---------- 65 · L'invocation du moment ---------- */
const MOMENTS = [
  { m: '🍽️ Avant de manger', fr: 'Au nom de Dieu', ar: 'بِسْمِ اللَّهِ', av: 'Avant de manger', h: [11, 13] },
  { m: '🏠 En sortant de la maison', fr: 'Au nom de Dieu, je place ma confiance en Dieu, il n\u2019y a de force que par Dieu', ar: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', av: 'En sortant' },
  { m: '😴 Avant de dormir', fr: 'En Ton nom, ô Dieu, je meurs et je vis', ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', av: 'Avant de dormir', h: [21, 24] },
  { m: '☀️ En se réveillant', fr: 'Louange à Dieu qui nous a rendus la vie', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', av: 'Au réveil', h: [4, 5] },
  { m: '🚗 En voyage', fr: 'Gloire à Celui qui a mis ceci à notre service', ar: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ', av: 'En voyage' },
  { m: '🤒 En cas de maladie', fr: 'Ô Dieu, Seigneur des gens, enlève le mal et guéris, c\u2019est Toi qui guéris', ar: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي', av: 'Maladie' }
];
MOMENTS.push(...((window.CONTENU_PLUS || {}).moments || []));
REG({
  id: 'invoc-moment', numero: 65, nom: { fr: 'L\u2019invocation du moment', ar: 'دُعَاءُ الْمُنَاسَبَة' }, icone: '🤲', categorie: 'foi',
  consigne: 'Où en êtes-vous ? Touchez le moment, puis écoutez l\u2019invocation en arabe et répétez-la.',
  meta: 'L\u2019invocation adaptée au moment',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '🤲 L\u2019invocation du moment');
    const montrer = mo => {
      let zone = vue.querySelector('.moment-zone'); if (!zone) { zone = el('div', { className: 'moment-zone' }); vue.querySelector('h2').after(zone) }
      zone.replaceChildren();
      const row = el('div', { className: 'brow' });
      row.append(el('h3', { textContent: mo.m }), el('p', { textContent: mo.fr }), el('p', { className: 'ar', dir: 'rtl', textContent: mo.ar }));
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🔊 Écouter en arabe', 'primary', () => say(mo.ar, 'ar')));
      acts.append(bigBtn('🐢 Écouter lentement', 'ghost', () => { const vo = window.VOIX; if (vo) vo.say(mo.ar, 'ar', { slow: true }); else say(mo.ar, 'ar') }));
      acts.append(bigBtn('🔊 Lire en français', 'ghost', () => say(mo.fr, 'fr')));
      row.append(acts); zone.append(row);
      try { zone.scrollIntoView({ behavior: 'smooth', block: 'start' }) } catch (e) {}
    };
    const h = new Date().getHours();
    const now = MOMENTS.filter(mo => mo.h && h >= mo.h[0] && h < mo.h[1]);
    if (now.length) {
      const top = el('div', { className: 'tools' });
      now.forEach(mo => top.append(bigBtn('🕐 En ce moment : ' + mo.m, 'primary', () => montrer(mo))));
      vue.append(top);
    }
    const gr = el('div', { className: 'cards subj' });
    MOMENTS.forEach(mo => gr.append(cardBtn(mo.m.split(' ')[0], mo.m.slice(mo.m.indexOf(' ') + 1), mo.fr, () => montrer(mo))));
    vue.append(gr);
  }
});

/* ---------- 47 · Histoires des prophètes ---------- */
const PROPHETES = ['Adam', 'Nuh (Noé)', 'Ibrahim', 'Ismaël', 'Isaac', 'Yaqub (Jacob)', 'Yusuf (Joseph)', 'Musa (Moïse)', 'Harun (Aaron)', 'Dawud (David)', 'Sulayman (Salomon)', 'Yunus (Jonas)', 'Isa (Jésus)', 'Muhammad ﷺ'];
REG({
  id: 'histoires-prophetes', numero: 47, nom: { fr: 'Histoires des prophètes', ar: 'قِصَصُ الْأَنْبِيَاء' }, icone: '📚', categorie: 'foi',
  consigne: 'Les histoires audio seront ajoutées par Kamel après validation des sources. En attendant, touchez un nom pour l\u2019entendre.',
  meta: 'Histoires en audio (sources à valider)',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '📚 Histoires des prophètes');
    const gr = el('div', { className: 'cards subj' });
  const EPISODES = [
        { t: '🌊 Nuh et l’arche', ar: 'نُوحٌ وَالسَّفِينَةُ', txt: 'Nuh a construit une grande arche, comme Allah le lui avait demandé. Les croyants sont montés dedans. Puis le déluge est venu, et l’arche a flotté sur l’eau. Allah a sauvé ceux qui croyaient.' },
        { t: '🔥 Ibrahim et le feu', ar: 'إِبْرَاهِيمُ وَالنَّارُ', txt: 'Ibrahim ne voulait adorer qu’Allah seul. On l’a jeté dans un grand feu. Mais Allah a dit au feu : « Sois frais et paisible pour Ibrahim. » Et le feu ne l’a pas brûlé.' },
        { t: '👦 Yusuf et ses frères', ar: 'يُوسُفُ وَإِخْوَتُهُ', txt: 'Les frères de Yusuf étaient jaloux de lui. Ils l’ont jeté dans un puits. Puis Yusuf est devenu un grand responsable en Égypte. Il a pardonné à ses frères.' },
        { t: '🌿 Musa et le buisson', ar: 'مُوسَىٰ وَالشَّجَرَةُ', txt: 'Musa a vu un buisson qui brûlait sans se consumer. Allah lui a parlé depuis le buisson. Il lui a dit d’aller parler à Pharaon, avec douceur.' },
        { t: '🐋 Yunus et le grand poisson', ar: 'يُونُسُ وَالْحُوتُ', txt: 'Yunus est parti sans la permission d’Allah. Un grand poisson l’a avalé. Dans le ventre du poisson, il a invoqué Allah. Puis Allah l’a sauvé.' },
        { t: '📖 La première révélation', ar: 'أَوَّلُ الْوَحْيِ', txt: 'Dans la grotte de Hira, l’ange Jibrîl est venu vers le Prophète Muhammad ﷺ. Il lui a dit : « Lis ! » C’était le début de la révélation du Coran.' }
      ];
      /* Les 6 récits ci-dessus sont résumés de mémoire (Mistral v2.1) : masqués tant que Kamel n'a pas validé une source.
         Pour les montrer : localStorage 'sour-histoires-ok' = true (réglage à ajouter avec la source). */
      if (!LS.get('sour-histoires-ok', false)) {
        note(vue, 'Kamel ajoute ici les histoires, une fois les sources validées. En attendant, touchez un nom pour l\u2019entendre.', 'info');
        PROPHETES.forEach(p => gr.append(cardBtn('🌟', p, '', () => say(p, 'fr'))));
        vue.append(gr); return;
      }
      const faits = LS.get('sour-histoires', []);
      note(vue, 'Histoires courtes à écouter.', 'info');
      EPISODES.forEach((e, k) => {
        const fait = faits.includes(k);
        const b = cardBtn(e.t.split(' ')[0], e.t.slice(e.t.indexOf(' ') + 1), (fait ? '✔ Lu' : 'À écouter'), () => {
          let zone = vue.querySelector('.histo-zone'); if (!zone) { zone = el('div', { className: 'histo-zone' }); vue.append(zone) }
          zone.replaceChildren();
          const row = el('div', { className: 'brow' });
          row.append(el('h3', { textContent: e.t }), el('p', { className: 'ar', dir: 'rtl', textContent: e.ar }), el('p', { textContent: e.txt }));
          const acts = el('div', { className: 'tools' });
          acts.append(bigBtn('🔊 Écouter l’histoire', 'primary', () => say(e.t + '. ' + e.txt, 'fr')));
          acts.append(bigBtn(fait ? '✔ Déjà lu' : '✅ J’ai écouté', 'ghost', () => { if (!faits.includes(k)) { faits.push(k); LS.set('sour-histoires', faits) } say('Bravo !', 'fr'); window.SOURATES.ouvrir('histoires-prophetes') }));
          row.append(acts); zone.append(row);
        });
        gr.append(b);
      });
    vue.append(gr);
  }
});

/* ---------- 64 · Comprendre ses sourates ---------- */
REG({
  id: 'coran-sens', numero: 64, nom: { fr: 'Comprendre mes sourates', ar: 'فَهْمُ سُورَتِي' }, icone: '🔍', categorie: 'foi',
  consigne: 'Choisissez une sourate et un verset : touchez chaque mot arabe pour l\u2019entendre. Le sens mot à mot sera ajouté par Kamel après validation de la source.',
  meta: 'Le sens mot à mot (source à valider)',
  stockage: ['sour-prog'],
  ouvrir(vue) {
    titre(vue, '🔍 Comprendre mes sourates');
    note(vue, 'Kamel validera la source du sens mot à mot. En attendant, vous pouvez écouter chaque mot.', 'info');
    const zone = el('div'); vue.append(zone);
    const gr = el('div', { className: 'cards subj' });
    SURAHS().forEach(s => gr.append(cardBtn('📖', s.n + '. ' + s.fr, s.ar, () => {
      const vgr = el('div', { className: 'cards' });
      s.v.forEach((v, i) => {
        const row = el('div', { className: 'brow' });
        const pv = el('p', { className: 'ar', dir: 'rtl' });
        v.split(' ').forEach(m => { const w = el('span', { className: 'w', textContent: m }); w.style.cursor = 'pointer'; w.addEventListener('click', () => say(m, 'ar')); pv.append(w, ' ') });
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter le verset ' + (i + 1), 'primary', () => { try { window.CA && CA.play(s.n, [i], {}) } catch (e) {} }));
        row.append(pv, acts); vgr.append(row);
      });
      zone.replaceChildren(vgr);
    })));
    zone.append(gr);
  }
});

/* ---------- 18 · Écrire pas à pas (lettres arabes) ---------- */
const LETTRES = [
  ['ا', 'Alif'], ['ب', 'Ba'], ['ت', 'Ta'], ['ث', 'Tha'], ['ج', 'Jim'], ['ح', 'Ha'], ['خ', 'Kha'],
  ['د', 'Dal'], ['ذ', 'Dhal'], ['ر', 'Ra'], ['ز', 'Zay'], ['س', 'Sin'], ['ش', 'Shin'], ['ص', 'Sad'],
  ['ض', 'Dad'], ['ط', 'Ta emphatique'], ['ظ', 'Za emphatique'], ['ع', 'Ayn'], ['غ', 'Ghayn'], ['ف', 'Fa'],
  ['ق', 'Qaf'], ['ك', 'Kaf'], ['ل', 'Lam'], ['م', 'Mim'], ['ن', 'Nun'], ['ه', 'Ha'], ['و', 'Waw'], ['ي', 'Ya']
];
REG({
  id: 'ecriture-guidee', numero: 18, nom: { fr: 'Écrire pas à pas', ar: 'الْكِتَابَةُ خُطْوَةً بِخُطْوَة' }, icone: '✍️', categorie: 'langues',
  consigne: 'Touchez une lettre pour l\u2019entendre, puis entraînez-vous à l\u2019écrire dans le cadre avec le stylet.',
  meta: 'Lettres arabes guidées au stylet',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '✍️ Écrire pas à pas');
    const zone = el('div'); vue.append(zone);
    const gr = el('div', { className: 'startg', style: 'grid-template-columns:repeat(auto-fill,minmax(84px,1fr))' });
    LETTRES.forEach(([l, nom]) => {
      const b = el('button', { type: 'button', textContent: l, style: 'font-family:"Amiri Quran",serif;font-size:34px;min-height:84px' });
      b.addEventListener('click', () => {
        zone.replaceChildren();
        const row = el('div', { className: 'brow' });
        row.append(el('p', { className: 'ar', dir: 'rtl', textContent: l, style: 'font-size:64px;text-align:center' }));
        row.append(el('p', { textContent: 'Lettre « ' + nom + ' » —écoutez :' }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter la lettre', 'primary', () => say(l, 'ar')));
        row.append(acts);
        const pad = el('div', { className: 'pad' });
        const cv = el('canvas'); pad.append(cv);
        const ctx = cv.getContext('2d');
        const fit = () => { cv.width = Math.min(560, vue.clientWidth - 40) * (devicePixelRatio || 1); cv.height = 260 * (devicePixelRatio || 1); cv.style.height = '260px'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d1b16' };
        fit();
        let cur = null;
        cv.addEventListener('pointerdown', e => { e.preventDefault(); cur = [e.offsetX, e.offsetY]; ctx.fillStyle = '#1d1b16'; ctx.beginPath(); ctx.arc(e.offsetX, e.offsetY, 3, 0, 7); ctx.fill() });
        cv.addEventListener('pointermove', e => { if (!cur) return; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cur[0], cur[1]); ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); cur = [e.offsetX, e.offsetY] });
        cv.addEventListener('pointerup', () => { cur = null });
        const acts2 = el('div', { className: 'tools' });
        acts2.append(bigBtn('🧽 Effacer', 'ghost', () => { ctx.clearRect(0, 0, cv.width, cv.height) }));
        zone.append(row, pad, acts2);
      });
      gr.append(b);
    });
    zone.append(gr);
  }
});

/* ---------- 20 · Mots de la maison ---------- */
const MOTS = [
  ['🚪', 'la porte', 'الْبَاب'], ['🪑', 'la chaise', 'الْكُرْسِي'], ['🛏️', 'le lit', 'السَّرِير'], ['🪟', 'la fenêtre', 'النَّافِذَة'],
  ['🚿', 'la douche', 'الْحَمَّام'], ['🍽️', 'l\u2019assiette', 'الطَّبَق'], ['🥄', 'la cuillère', 'الْمِلْعَقَة'], ['🍞', 'le pain', 'الْخُبْز'],
  ['💧', 'l\u2019eau', 'الْمَاء'], ['🧂', 'le sel', 'الْمِلْح'], ['🍚', 'le riz', 'الْأَرُزّ'], ['🐔', 'le poulet', 'الدَّجَاج'],
  ['🐟', 'le poisson', 'السَّمَك'], ['🥛', 'le lait', 'الْحَلِيب'], ['🍎', 'la pomme', 'التُّفَّاحَة'], ['🍌', 'la banane', 'الْمَوْزَة'],
  ['🍊', 'l\u2019orange', 'الْبُرْتُقَالَة'], ['🥕', 'la carotte', 'الْجَزَرَة'], ['🍅', 'la tomate', 'الطَّمَاطِم'], ['🧅', 'l\u2019oignon', 'الْبَصَل'],
  ['🥔', 'la pomme de terre', 'الْبَطَاطَا'], ['🧀', 'le fromage', 'الْجُبْن'], ['🍯', 'le miel', 'الْعَسَل'], ['☕', 'le café', 'الْقَهْوَة'],
  ['🫖', 'le thé', 'الشَّاي'], ['🚽', 'les toilettes', 'الْمِرْحَاض'], ['🧴', 'le savon', 'الصَّابُون'], ['🪞', 'le miroir', 'الْمِرْآة'],
  ['📺', 'la télévision', 'التِّلْفَاز'], ['📱', 'le téléphone', 'الْهَاتِف'], ['🗝️', 'la clé', 'الْمِفْتَاح'], ['👞', 'les chaussures', 'الْأَحْذِيَة'],
  ['🧥', 'le manteau', 'الْمِعْطَف'], ['🧣', 'l\u2019écharpe', 'الْوِشَاح'], ['🧤', 'les gants', 'الْقُفَّازَات'], ['🧺', 'le panier', 'السَّلَّة']
];
REG({
  id: 'mots-maison', numero: 20, nom: { fr: 'Mots de la maison', ar: 'كَلِمَاتُ الْبَيْت' }, icone: '🏠', categorie: 'langues',
  consigne: 'Touchez un objet pour apprendre son nom en français et en arabe. « J\u2019ai appris » le mémorise pour demain.',
  meta: 'Les objets de la maison en images',
  stockage: ['sour-mots'],
  ouvrir(vue, services) {
    titre(vue, '🏠 Mots de la maison');
    const zone = el('div'); vue.append(zone);
    const persos = LS.get('sour-mots-maison', []);
    const tous = MOTS.map(m => ({ ico: m[0], fr: m[1], ar: m[2] })).concat(persos);
    const gr = el('div', { className: 'cards subj' });
    tous.forEach(m => gr.append(cardBtn(m.ico, m.fr, m.ar, () => {
      zone.querySelectorAll('.detail').forEach(x => x.remove());
      const row = el('div', { className: 'brow detail' });
      row.append(el('p', { textContent: m.ico, style: 'font-size:54px;text-align:center' }));
      row.append(el('p', { textContent: m.fr }));
      row.append(el('p', { className: 'ar', dir: 'rtl', textContent: m.ar }));
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🔊 Écouter en arabe', 'primary', () => say(m.ar, 'ar')));
      acts.append(bigBtn('✅ J\u2019ai appris', 'ghost', () => {
        const l = LS.get('sour-mots', []);
        l.push({ fr: m.fr, ar: m.ar, date: new Date().toISOString().slice(0, 10) });
        LS.set('sour-mots', l);
        say('Bravo, mot appris !', 'fr');
      }));
      row.append(acts); zone.prepend(row);
    })));
    const actsTop = el('div', { className: 'tools' });
    actsTop.append(bigBtn('📷 Ajouter un objet en photo', 'primary', async () => {
      const img = await services.photos.prendre();
      if (!img) { say('La caméra est bloquée. Demandez à Kamel.', 'fr'); return }
      const r = await services.gemini('mots-maison', [{ text: 'Décris en UNE ligne, en français puis en arabe, l\u2019objet principal de cette photo. Format JSON : {"fr":"...","ar":"..."}' }, { mime: 'image/jpeg', data: img.split(',')[1] }], true);
      let fr = 'Objet', ar = '';
      try { const o = JSON.parse(r.texte || '{}'); fr = o.fr || fr; ar = o.ar || '' } catch (e) {}
      const l = LS.get('sour-mots-maison', []); l.push({ ico: '📷', fr, ar }); LS.set('sour-mots-maison', l);
      if (window.SOURATES) window.SOURATES.ouvrir('mots-maison');
    }));
    zone.append(actsTop, gr);
  }
});

/* ---------- 21 · Ma séance du jour ---------- */
REG({
  id: 'ma-seance', numero: 21, nom: { fr: 'Ma séance du jour', ar: 'حِصَّتِي الْيَوْم' }, icone: '📅', categorie: 'langues',
  consigne: 'Une petite séance chaque jour, étape par étape : un mot en arabe, un mot en français, une invocation, un nom de Dieu et un verset. Touchez « C\u2019est fait » après chaque étape.',
  meta: 'La séance quotidienne guidée',
  stockage: ['sour-mots'],
  ouvrir(vue) {
    titre(vue, '📅 Ma séance du jour');
    const jour = new Date().toISOString().slice(0, 10);
    const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const graine = [...jour].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const choisir = (l, k) => l[(graine + k * 7919) % l.length];
    const m1 = choisir(MOTS, 1), m2 = choisir(MOTS, 2), dh = choisir(ADHKAR, 3);
    const as = (window.ASMA_DATA && window.ASMA_DATA.length) ? choisir(window.ASMA_DATA, 4) : null;
    const ETAPES = [
      { k: 'ar', t: '🌙 Un mot en arabe', img: m1[0], fr: m1[1], ar: m1[2], mot: { fr: m1[1], ar: m1[2] } },
      { k: 'fr', t: '🇫🇷 Un mot en français', img: m2[0], fr: m2[1], ar: m2[2], mot: { fr: m2[1], ar: m2[2] }, frFort: true },
      { k: 'dh', t: '📿 Une invocation', fr: dh.fr, ar: dh.ar },
      as ? { k: 'as', t: '✨ Un nom de Dieu', img: as[3], fr: as[1] + ' : ' + as[2], ar: as[0] } : null,
      { k: 'co', t: '📖 Un verset du Coran', fr: 'Réviser ou découvrir trois versets aujourd\u2019hui.', coran: true }
    ].filter(Boolean);
    const etapes = el('div'); vue.append(etapes);
    const peindre = () => {
      const st0 = LS.get('sour-seance', {}); const st = st0.jour === jour ? st0 : { jour, fait: [] };
      const serie = LS.get('sour-seance-serie', { last: '', n: 0 });
      const nf = ETAPES.filter(e => st.fait.includes(e.k)).length;
      etapes.replaceChildren();
      etapes.append(el('p', { className: 'msg on ' + (nf === ETAPES.length ? 'good' : 'info'), textContent: (nf === ETAPES.length ? '🎉 Séance terminée ! ' : 'Étapes faites aujourd\u2019hui : ' + nf + ' sur ' + ETAPES.length + '. ') + (serie.n > 1 && (serie.last === jour || serie.last === hier) ? '🔥 ' + serie.n + ' jours de suite.' : '') }));
      ETAPES.forEach(e => {
        const fait = st.fait.includes(e.k);
        const row = el('div', { className: 'brow' });
        if (fait) row.style.opacity = .6;
        row.append(el('h3', { textContent: (fait ? '✅ ' : '') + e.t }));
        if (e.img) row.append(el('p', { textContent: e.img, style: 'font-size:54px;text-align:center;margin:4px 0' }));
        row.append(el('p', { textContent: e.fr, style: e.frFort ? 'font-size:1.6em;font-weight:800;text-align:center' : '' }));
        if (e.ar) row.append(el('p', { className: 'ar', dir: 'rtl', textContent: e.ar }));
        const acts = el('div', { className: 'tools' });
        if (e.ar && !e.frFort) acts.append(bigBtn('🔊 Écouter en arabe', 'primary', () => say(e.ar, 'ar')));
        if (e.frFort) acts.append(bigBtn('🔊 Écouter en français', 'primary', () => say(e.fr, 'fr')), bigBtn('🔊 Le sens en arabe', 'ghost', () => say(e.ar, 'ar')));
        if (e.k === 'ar') acts.append(bigBtn('🔊 Le mot en français', 'ghost', () => say(e.fr, 'fr')));
        if (e.coran) acts.append(bigBtn('⭐ Mes 3 versets du jour', 'primary', () => S().ouvrir('coran-revision')));
        if (!fait) acts.append(bigBtn('✅ C\u2019est fait', 'ghost', () => {
          st.fait.push(e.k); LS.set('sour-seance', st);
          if (e.mot) { const l = LS.get('sour-mots', []); l.push({ fr: e.mot.fr, ar: e.mot.ar, date: jour }); LS.set('sour-mots', l.slice(-300)) }
          if (ETAPES.every(x => st.fait.includes(x.k)) && serie.last !== jour) {
            LS.set('sour-seance-serie', { last: jour, n: serie.last === hier ? serie.n + 1 : 1 });
            say('Bravo, la séance du jour est terminée !', 'fr');
          } else say('Bravo !', 'fr');
          peindre();
        }));
        row.append(acts); etapes.append(row);
      });
    };
    peindre();
    vue.append(el('h3', { textContent: 'Pour aller plus loin' }));
    const gr = el('div', { className: 'cards' });
    gr.append(cardBtn('🌙', 'Un mot arabe', 'Ouvrir l\u2019apprentissage de l\u2019arabe', () => window.SOURATES.ouvrir('arabe')));
    gr.append(cardBtn('🇫🇷', 'Un mot français', 'Ouvrir l\u2019apprentissage du français', () => window.SOURATES.ouvrir('francais')));
    gr.append(cardBtn('📖', 'Un verset du Coran', 'Ouvrir l\u2019apprentissage du Coran', () => window.SOURATES.ouvrir('coran')));
    vue.append(gr);
  }
});

/* ---------- 48 · Parler en vrai (dialogues) ---------- */
const DIALOGUES = [
  { t: '🥖 À la boulangerie', l: [
    { fr: 'Bonjour, une baguette s\u2019il vous plaît.', ar: 'السَّلَامُ عَلَيْكُمْ، أُرِيدُ رَغِيفَ خُبْزٍ مِنْ فَضْلِكَ' },
    { fr: 'C\u2019est combien ?', ar: 'بِكَمْ هَذَا؟' },
    { fr: 'Merci, au revoir.', ar: 'شُكْراً، إِلَى اللِّقَاءِ.' } ] },
  { t: '🏥 Chez le médecin', l: [
    { fr: 'Bonjour docteur, j\u2019ai mal ici.', ar: 'السَّلَامُ عَلَيْكُمْ يَا دُكْتُور، أَشْعُرُ بِأَلَمٍ هُنَا.' },
    { fr: 'Depuis quand ?', ar: 'مُنْذُ مَتَى؟' },
    { fr: 'Merci docteur.', ar: 'شُكْراً يَا دُكْتُور.' } ] },
  { t: '💊 À la pharmacie', l: [
    { fr: 'Bonjour, avez-vous ce médicament ?', ar: 'السَّلَامُ عَلَيْكُمْ، هَلْ لَدَيْكُمْ هَذَا الدَّوَاءُ؟' },
    { fr: 'À quelle heure le prendre ?', ar: 'فِي أَيِّ سَاعَةٍ آخُذُهُ؟' },
    { fr: 'Merci beaucoup.', ar: 'شُكْرًا جَزِيلًا.' } ] },
  { t: '🛒 Au marché', l: [
    { fr: 'Bonjour, ces tomates sont à combien le kilo ?', ar: 'السَّلَامُ عَلَيْكُمْ، بِكَمِ الْكِيلُو مِنَ الطَّمَاطِمِ؟' },
    { fr: 'Je voudrais deux kilos.', ar: 'أُرِيدُ ٢ كِيلُو' },
    { fr: 'C\u2019est tout, merci.', ar: 'هَذَا كُلُّ شَيْءٍ، شُكْراً.' } ] },
  { t: '👨‍👩‍👦 En famille', l: [
    { fr: 'Bonjour maman, comment vas-tu ?', ar: 'السَّلَامُ عَلَيْكِ يَا أُمِّي، كَيْفَ حَالُكِ؟' },
    { fr: 'J\u2019ai bien mangé aujourd\u2019hui.', ar: 'أَكَلْتُ جَيِّداً الْيَوْمَ.' },
    { fr: 'À bientôt, je t\u2019aime.', ar: 'إِلَى اللِّقَاءِ، أُحِبُّكِ.' } ] },
  { t: '🚌 Dans le bus', l: [
    { fr: 'Excusez-moi, ce siège est libre ?', ar: 'عُذْراً، هَلْ هَذَا الْمَقْعَدُ فَارِغٌ؟' },
    { fr: 'Où est l\u2019arrêt de la mosquée ?', ar: 'أَيْنَ مَوْقِفُ الْمَسْجِدِ؟' },
    { fr: 'Merci, au revoir.', ar: 'شُكْراً، إِلَى اللِّقَاءِ.' } ] }
];
((window.CONTENU_PLUS || {}).dialogues || []).forEach(x => { const d = DIALOGUES.find(y => y.t === x.t); if (d) x.l.forEach(p => { if (!d.l.some(q => q.fr === p.fr)) d.l.push(p) }); else DIALOGUES.push(x) });
REG({
  id: 'dialogues', numero: 48, nom: { fr: 'Parler en vrai', ar: 'الْحِوَارُ فِي الْحَيَاة' }, icone: '💬', categorie: 'langues',
  consigne: 'Choisissez une situation de la vraie vie. Écoutez chaque phrase en arabe, puis entraînez-vous à répondre avec le micro.',
  meta: 'Dialogues du quotidien (marché, médecin…)',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '💬 Parler en vrai');
    const zone = el('div'); vue.append(zone);
    const gr = el('div', { className: 'cards subj' });
    DIALOGUES.forEach(d => gr.append(cardBtn(d.t.split(' ')[0], d.t.slice(d.t.indexOf(' ') + 1), (LS.get('sour-dialogues', []).includes(d.t) ? '✔ fait · ' : '') + d.l.length + ' phrases', () => {
      zone.querySelectorAll('.dlg').forEach(x => x.remove());
      const box = el('div', { className: 'dlg' });
      d.l.forEach(p => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: p.fr }), el('p', { className: 'ar', dir: 'rtl', textContent: p.ar }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter en arabe', 'primary', () => say(p.ar, 'ar')));
        acts.append(bigBtn('🔊 En français', 'ghost', () => say(p.fr, 'fr')));
        row.append(acts); box.append(row);
      });
      const tout = (k) => { const vo = window.VOIX; if (!vo || k >= d.l.length) return; vo.say(d.l[k].fr, 'fr', { onend: () => vo.say(d.l[k].ar, 'ar', { onend: () => setTimeout(() => tout(k + 1), 600) }) }) };
      const top = el('div', { className: 'tools' });
      top.append(bigBtn('▶ Écouter tout le dialogue', 'primary', () => tout(0)));
      box.prepend(el('h3', { textContent: d.t }), top);
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🎤 Je réponds à voix haute', 'ghost', async () => {
        const r = await S().services.micro.enregistrer(15000);
        if (r && r.blob && r.blob.size > 3000) { const f = LS.get('sour-dialogues', []); if (!f.includes(d.t)) { f.push(d.t); LS.set('sour-dialogues', f) } }
        if (!r) { say('Le micro est bloqué.', 'fr'); return }
        new Audio(URL.createObjectURL(r.blob)).play().catch(() => {});
      }));
      box.append(acts); zone.prepend(box);
    })));
    zone.append(gr);
  }
});

/* ---------- 50 · Mes mots d'hier ---------- */
REG({
  id: 'revoir-demain', numero: 50, nom: { fr: 'Mes mots d\u2019hier', ar: 'كَلِمَاتُ الْأَمْس' }, icone: '🔁', categorie: 'langues',
  consigne: 'Voici les mots que vous avez appris hier. Touchez « Voir l\u2019arabe » pour les revoir, puis écoutez-les.',
  meta: 'Révision des mots appris la veille',
  stockage: ['sour-mots'],
  ouvrir(vue) {
    titre(vue, '🔁 Mes mots d\u2019hier');
    const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const tous = LS.get('sour-mots', []);
    let mots = tous.filter(m => m.date === hier);
    if (!mots.length) {
      const vus = new Set(); mots = tous.slice().reverse().filter(m => !vus.has(m.fr) && vus.add(m.fr)).slice(0, 8);
      if (!mots.length) {
        note(vue, 'Aucun mot appris pour le moment. Faites « Ma séance du jour » ou « Mots de la maison » : vos mots reviendront ici le lendemain.', 'info');
        const a0 = el('div', { className: 'tools' }); a0.append(bigBtn('📅 Faire ma séance du jour', 'primary', () => S().ouvrir('ma-seance')), bigBtn('🏠 Mots de la maison', 'ghost', () => S().ouvrir('mots-maison'))); vue.append(a0);
        return;
      }
      note(vue, 'Pas de mot appris hier. Voici vos derniers mots appris, pour les revoir.', 'info');
    }
    const gr = el('div', { className: 'cards' });
    mots.forEach(m => {
      const row = el('div', { className: 'brow' });
      row.append(el('p', { textContent: m.fr }));
      const ar = el('p', { className: 'ar', dir: 'rtl', textContent: '…', style: 'display:none' });
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('👁 Voir l\u2019arabe', 'primary', () => { ar.style.display = ''; ar.textContent = m.ar }));
      acts.append(bigBtn('🔊 Écouter', 'ghost', () => say(m.ar, 'ar')));
      row.append(ar, acts); gr.append(row);
    });
    vue.append(gr);
  }
});
})();
