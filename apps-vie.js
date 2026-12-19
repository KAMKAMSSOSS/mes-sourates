/* Applis « Vie quotidienne » v2.0.0 — numéros 25, 29, 31, 32, 33, 35, 36, 40, 41, 43, 44, 45, 52, 54, 67, 99.
   Hors ligne d'abord ; Gemini (relais PC1 / clé des Réglages) en option, jamais bloquant.
   Santé : aucun conseil de traitement, aucune interprétation sans les seuils du médecin saisis par Kamel. */
(() => {
if (!window.SOURATES) return;
const el = (t, p, ...k) => { const e = document.createElement(t); Object.entries(p || {}).forEach(([key, value]) => { if (key === 'role' || key.startsWith('data-') || key.startsWith('aria-')) e.setAttribute(key, String(value)); else e[key] = value; }); e.append(...k.filter(x => x != null && x !== false)); return e };
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const REG = a => window.SOURATES.register(a);
const S = () => window.SOURATES;
const say = (s, v) => { const vo = (window.SOURATES.services.voix || window.VOIX); if (vo) vo.say(s, v || 'fr') };
const bigBtn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
const cardBtn = (ico, fr, meta, fn) => { const b = el('button', { type: 'button', className: 'card' }); b.append(el('span', { className: 'ico', textContent: ico, 'aria-hidden': 'true' }), el('span', { className: 'fr', textContent: fr }), el('span', { className: 'meta', textContent: meta || '' })); b.addEventListener('click', fn); return b };
const titre = (vue, t) => { vue.replaceChildren(el('h2', { textContent: t })) };
const note = (vue, t, cls) => vue.append(el('p', { className: 'msg on ' + (cls || 'info'), textContent: t }));
const Aujourdhui = () => new Date().toISOString().slice(0, 10);

/* petite base IndexedDB pour les audios locaux (cahier de recettes, défis) */
function idb(nom) {
  let base;
  const ouvrir = () => base || (base = new Promise((ok, ko) => { const r = indexedDB.open(nom, 1); r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { base = null; ko(r.error) } }));
  const op = async (mode, fn) => { const d = await ouvrir(); return new Promise((ok, ko) => { const t = d.transaction('a', mode), r = fn(t.objectStore('a')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error) }) };
  return {
    tous: async () => (await op('readonly', s => s.getAll())).sort((a, b) => b.date - a.date),
    mettre: a => op('readwrite', s => s.put(a)),
    enlever: id => op('readwrite', s => s.delete(id))
  };
}
const b64 = blob => new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.onerror = ko; f.readAsDataURL(blob) });

/* ---------- 25 · Mes boutons WhatsApp ---------- */
REG({
  id: 'whatsapp-raccourcis', numero: 25, nom: { fr: 'Mes boutons WhatsApp', ar: 'أَزْرَارُ وَاتْسَاب' }, icone: '💬', categorie: 'famille',
  consigne: 'Touchez un contact : WhatsApp s\u2019ouvre avec la conversation. Le message n\u2019est jamais envoyé tout seul.',
  meta: 'Ouvrir WhatsApp (contacts de Kamel)',
  stockage: ['sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '💬 Mes boutons WhatsApp');
    services.reglages().then(r => {
      const cs = (r && r.contacts) || [];
      if (!cs.length) { note(vue, 'Kamel ajoute d\u2019abord les contacts WhatsApp dans les réglages PC1 (nom + numéro).', 'info'); return }
      const gr = el('div', { className: 'cards' });
      cs.forEach(c => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: c.nom || 'Contact' }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('💬 Ouvrir la conversation', 'primary', () => {
          if (c.num) location.href = 'https://wa.me/' + encodeURIComponent(c.num) + '?text=' + encodeURIComponent('Assalamou alaykoum');
        }));
        row.append(acts); gr.append(row);
      });
      vue.append(gr);
    });
  }
});

/* ---------- 29 · Mon jardin ---------- */
REG({
  id: 'jardin', numero: 29, nom: { fr: 'Mon jardin', ar: 'حَدِيقَتِي' }, icone: '🌱', categorie: 'confort',
  consigne: 'Chaque verset réussi fait pousser une fleur. Continuez l\u2019apprentissage du Coran pour faire grandir le jardin !',
  meta: 'Un jardin qui grandit avec les progrès',
  stockage: ['sour-prog'],
  ouvrir(vue) {
    titre(vue, '🌱 Mon jardin');
    const prog = LS.get('sour-prog', {});
    let etoiles = 0;
    for (const s in prog) for (const v in prog[s]) if (prog[s][v] && prog[s][v].mem > 0) etoiles++;
    const niveau = Math.min(8, Math.floor(etoiles / 3));
    const restant = etoiles % 3;
    note(vue, '⭐ ' + etoiles + ' versets réussis de mémoire · Fleur niveau ' + niveau + (restant ? ' · encore ' + (3 - restant) + ' ⭐ pour la fleur suivante' : ''), 'good');
    const svg = el('div', { style: 'text-align:center;font-size:90px' });
    svg.textContent = ['🌱', '🌿', '🪴', '🌷', '🌻', '🌳', '🌳', '🌴', '🌵'][niveau] || '🌱';
    vue.append(svg);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('📖 Aller au Coran', 'primary', () => window.SOURATES.ouvrir('coran')));
    vue.append(acts);
  }
});

/* ---------- 31 · Mes courses ---------- */
const PRODUITS = [
  ['🥖', 'Pain'], ['🥛', 'Lait'], ['🧀', 'Fromage'], ['🧈', 'Beurre'], ['🥚', 'Œufs'], ['🍚', 'Riz'], ['🍝', 'Pâtes'],
  ['🍅', 'Tomates'], ['🧅', 'Oignons'], ['🥕', 'Carottes'], ['🥔', 'Pommes de terre'], ['🍎', 'Pommes'], ['🍌', 'Bananes'],
  ['🍊', 'Oranges'], ['🐔', 'Poulet'], ['🐟', 'Poisson'], ['🥩', 'Viande'], ['🧂', 'Sel'], ['🫙', 'Huile'],
  ['🍞', 'Baguettes'], ['☕', 'Café'], ['🫖', 'Thé'], ['🍯', 'Miel'], ['🧼', 'Savon'], ['🧻', 'Papier toilette'],
  ['💧', 'Eau'], ['🍫', 'Chocolat'], ['🍪', 'Biscuits'], ['🍓', 'Fraises'], ['🥒', 'Concombres'], ['🥗', 'Salade'],
  ['🫘', 'Haricots'], ['🧄', 'Ail'], ['🍋', 'Citrons'], ['🥜', 'Amandes']
];
PRODUITS.push(...((window.CONTENU_PLUS || {}).produits || []));
REG({
  id: 'courses', numero: 31, nom: { fr: 'Mes courses', ar: 'قَائِمَةُ الْمُشْتَرَيَات' }, icone: '🛒', categorie: 'cuisine',
  consigne: 'Touchez un produit pour le cocher (ou le décocher). Dites un produit à voix haute avec le micro pour l\u2019ajouter en haut.',
  meta: 'La liste de courses en images',
  stockage: ['sour-courses', 'sour-courses-persos'],
  ouvrir(vue, services) {
    titre(vue, '🛒 Mes courses');
    const coche = LS.get('sour-courses', {});
    const persos = LS.get('sour-courses-persos', []);
    const zone = el('div'); vue.append(zone);
    const peindre = () => {
      zone.replaceChildren();
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🎤 Dire un produit à ajouter', 'primary', async () => {
        const r = await services.micro.enregistrer(10000);
        if (!r) { say('Le micro est bloqué. Autorisez-le puis réessayez.', 'fr'); return }
        say('J\u2019ai entendu…', 'fr');
        const data = await b64(r.blob);
        const g = await services.gemini('courses', [{ text: 'Transcris ce nom de produit de courses dit en français (ou arabe) en un seul mot ou deux, en français. Réponds uniquement le texte du produit, rien d\u2019autre.' }, { mime: 'audio/webm', data }], false);
        const t = (g && g.ok && g.texte || '').trim().slice(0, 40);
        if (t) { const l = LS.get('sour-courses-persos', []); l.unshift({ ico: '🗣️', fr: t }); LS.set('sour-courses-persos', l.slice(0, 30)); peindre() }
      }));
      acts.append(bigBtn('🗑 Tout décocher', 'ghost', () => { LS.set('sour-courses', {}); peindre() }));
      const gr = el('div', { className: 'cards subj' });
      persos.forEach((p, k) => {
        const b = cardBtn(p.ico, p.fr, coche['p' + k] ? '✔ Coché' : '', () => { coche['p' + k] = !coche['p' + k]; LS.set('sour-courses', coche); peindre() });
        if (coche['p' + k]) b.style.opacity = .55;
        gr.append(b);
      });
      PRODUITS.forEach((p, k) => {
        const b = cardBtn(p[0], p[1], coche[k] ? '✔ Coché' : '', () => { coche[k] = !coche[k]; LS.set('sour-courses', coche); peindre() });
        if (coche[k]) b.style.opacity = .55;
        gr.append(b);
      });
      zone.append(acts, gr);
    };
    peindre();
  }
});

/* ---------- 32 · Recettes santé pas à pas ---------- */
const RECETTES = [
  { t: '🥗 Salade de lentilles', e: ['Rincez 200 g de lentilles cuites.', 'Coupez une tomate, un concombre et un oignon en petits morceaux.', 'Mélangez le tout avec du jus de citron, de l\u2019huile d\u2019olive, du sel.', 'Laissez reposer 10 minutes avant de servir.'] },
  { t: '🐟 Poisson au four avec légumes', e: ['Préchauffez le four à 180 degrés.', 'Mettez le poisson dans un plat avec carottes et pommes de terre.', 'Ajoutez citron, huile d\u2019olive, sel et herbes.', 'Enfournez 25 à 30 minutes.'] },
  { t: '🍲 Soupe de légumes', e: ['Épluchez et coupez les légumes : carottes, courgettes, oignon.', 'Faites-les revenir 5 minutes dans un peu d\u2019huile.', 'Couvrez d\u2019eau et laissez cuire 30 minutes.', 'Mixez si vous aimez la soupe veloutée.'] },
  { t: '🍗 Poulet rôti aux herbes', e: ['Préchauffez le four à 200 degrés.', 'Posez le poulet dans un plat, arrosez d\u2019huile.', 'Salez, poivrez, ajoutez du thym.', 'Enfournez 1 heure en arrosant de temps en temps.'] },
  { t: '🥙 Galette de blé aux légumes', e: ['Étalez la pâte dans un plat.', 'Garnissez de légumes coupés en lamelles.', 'Pliez les bords et enfournez 20 minutes à 180 degrés.'] },
  { t: '🍎 Compote de pommes sans sucre ajouté', e: ['Épluchez et coupez 4 pommes.', 'Mettez-les dans une casserole avec un fond d\u2019eau.', 'Laissez cuire 20 minutes à feu doux.', 'Écrasez à la fourchette. C\u2019est prêt.'] }
];
RECETTES.push(...((window.CONTENU_PLUS || {}).recettes || []));
REG({
  id: 'recettes-sante', numero: 32, nom: { fr: 'Recettes santé', ar: 'وَصَفَاتٌ صِحِّيَّة' }, icone: '🍲', categorie: 'cuisine',
  consigne: 'Choisissez une recette : elle se lit étape par étape, à voix haute si vous voulez. Recettes à faire valider par le médecin.',
  meta: 'Recettes adaptées, lues pas à pas',
  stockage: [],
  ouvrir(vue) {
    titre(vue, '🍲 Recettes santé');
    note(vue, 'Ces recettes sont à faire valider par le médecin.', 'try');
    const zone = el('div'); vue.append(zone);
    const gr = el('div', { className: 'cards subj' });
    RECETTES.forEach(r => gr.append(cardBtn(r.t.split(' ')[0], r.t.slice(r.t.indexOf(' ') + 1), r.e.length + ' étapes', () => {
      zone.querySelectorAll('.recette').forEach(x => x.remove());
      const box = el('div', { className: 'recette' });
      box.append(el('h3', { textContent: r.t }));
      r.e.forEach((s, i) => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: 'Étape ' + (i + 1) + ' : ' + s }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Écouter cette étape', 'primary', () => say(s, 'fr')));
        row.append(acts); box.append(row);
      });
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('🔊 Lire toute la recette', 'ghost', () => say(r.t + '. ' + r.e.join(' '), 'fr')));
      box.append(acts); zone.prepend(box);
    })));
    zone.append(gr);
  }
});

/* ---------- 33 · Mon cahier de recettes (dictée) ---------- */
REG({
  id: 'cahier-recettes', numero: 33, nom: { fr: 'Mon cahier de recettes', ar: 'دَفْتَرُ وَصَفَاتِي' }, icone: '📓', categorie: 'cuisine',
  consigne: 'Touchez « Enregistrer » et dictez votre recette à voix haute. Le texte s\u2019écrit tout seul (clé Gemini dans les Réglages). Vous pouvez tout relire, écouter et supprimer ici.',
  meta: 'Ses recettes dictées, enregistrées ici',
  stockage: ['sour-cahier'],
  ouvrir(vue, services) {
    titre(vue, '📓 Mon cahier de recettes');
    const db = idb('sour-cahier');
    const zone = el('div'); vue.append(zone);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('🎤 Enregistrer une recette', 'primary', async () => {
      const r = await services.micro.enregistrer(120000);
      if (!r) { say('Le micro est bloqué. Autorisez-le puis réessayez.', 'fr'); return }
      const a = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), date: Date.now(), duree: r.duree, blob: r.blob, texte: '', etat: 'attente' };
      try { await db.mettre(a) } catch (e) { say('Mémoire pleine.', 'fr'); return }
      peindre();
      const data = await b64(r.blob);
      const g = await services.gemini('cahier-recettes', [{ text: 'C\u2019est une recette de cuisine dictée à voix haute, en français ou arabe. Réécris-la proprement en français : titre, ingrédients, étapes. Uniquement le texte de la recette.' }, { mime: 'audio/webm', data }], false);
      if (g && g.ok && g.texte) { a.texte = g.texte.slice(0, 4000); a.etat = 'ok'; try { await db.mettre(a) } catch (e) {} }
      else { a.etat = 'erreur'; try { await db.mettre(a) } catch (e) {} }
      peindre();
    }));
    vue.append(acts, zone);
    async function peindre() {
      let l; try { l = await db.tous() } catch (e) { note(vue, 'Stockage indisponible sur cet appareil.', 'try'); return }
      zone.replaceChildren(...l.map(a => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: new Date(a.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + Math.round(a.duree) + ' s' }));
        if (a.texte) row.append(el('p', { textContent: a.texte, style: 'white-space:pre-wrap' }));
        else row.append(el('p', { className: 'betat', textContent: a.etat === 'attente' ? '✍️ J\u2019écris le texte…' : 'Le texte n\u2019a pas pu être écrit : touchez « Écrire le texte ».' }));
        const aa = el('div', { className: 'tools' });
        aa.append(bigBtn('▶ Écouter', 'primary', () => { new Audio(URL.createObjectURL(a.blob)).play().catch(() => {}) }));
        if (!a.texte) aa.append(bigBtn('✍️ Écrire le texte', 'ghost', async () => {
          const data = await b64(a.blob);
          const g = await services.gemini('cahier-recettes', [{ text: 'Recette dictée : réécris-la proprement en français (titre, ingrédients, étapes).' }, { mime: 'audio/webm', data }], false);
          if (g && g.ok && g.texte) { a.texte = g.texte.slice(0, 4000); a.etat = 'ok'; try { await db.mettre(a) } catch (e) {} peindre() }
        }));
        aa.append(bigBtn('🗑 Supprimer', 'ghost', () => {
          const c = bigBtn('Oui, supprimer', 'bad', async () => { await db.enlever(a.id); peindre() });
          const n = bigBtn('Non, garder', 'primary', () => peindre());
          aa.replaceChildren(el('strong', { textContent: 'Supprimer cette recette pour toujours ?' }), c, n);
        }));
        row.append(aa); return row;
      }));
      if (!l.length) zone.append(el('p', { className: 'lead', textContent: 'Aucune recette pour le moment. Touchez « Enregistrer une recette » et dictez.' }));
    }
    peindre();
  }
});

/* ---------- 35 · Temps et vêtement ---------- */
REG({
  id: 'meteo', numero: 35, nom: { fr: 'Temps et vêtement', ar: 'الطَّقْسُ وَاللِّبَاس' }, icone: '🌦️', categorie: 'maison',
  consigne: 'Dites-moi quel temps il fait, et je vous dis quel vêtement mettre. La météo automatique arrive quand Kamel aura réglé la ville.',
  meta: 'La météo parlée et le conseil vêtement',
  stockage: ['sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '🌦️ Temps et vêtement');
    services.reglages().then(r => {
      if (r && r.ville) note(vue, 'Ville : ' + r.ville + '. La météo en ligne arrivera avec la connexion internet.', 'info');
    });
    const gr = el('div', { className: 'cards subj' });
    const choix = [
      ['☀️', 'Il fait soleil', 'Mettez un vêtement léger, et un chapeau si vous sortez.'],
      ['🌧️', 'Il pleut', 'Prenez un imperméable ou un parapluie, et des chaussures fermées.'],
      ['❄️', 'Il fait froid', 'Mettez un manteau, une écharpe et des gants.'],
      ['🌬️', 'Il y a du vent', 'Couvrez-vous bien, le vent refroidit.'],
      ['⛈️', 'Il y a de l\u2019orage', 'Restez à l\u2019intérieur si possible.']
    ];
    choix.forEach(([ico, t, conseil]) => gr.append(cardBtn(ico, t, conseil, () => {
      note(vue, conseil, 'good'); say(t + '. ' + conseil, 'fr');
    })));
    vue.append(gr);
  }
});

/* ---------- 36 · Mes appareils ---------- */
REG({
  id: 'appareils', numero: 36, nom: { fr: 'Mes appareils', ar: 'أَجْهِزَتِي' }, icone: '📱', categorie: 'maison',
  consigne: 'Kamel filme les modes d\u2019emploi de vos appareils et les dépose ici. En attendant, prenez une photo de l\u2019appareil pour la montrer à Kamel.',
  meta: 'Modes d\u2019emploi parlés de ses appareils',
  stockage: ['sour-appareils'],
  ouvrir(vue, services) {
    titre(vue, '📱 Mes appareils');
    note(vue, 'Kamel ajoute ici les vidéos des modes d\u2019emploi filmés à la maison.', 'info');
    const zone = el('div'); vue.append(zone);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('📷 Photographier un appareil', 'primary', async () => {
      const img = await services.photos.prendre();
      if (!img) { say('La caméra est bloquée. Demandez à Kamel.', 'fr'); return }
      const l = LS.get('sour-appareils', []); l.unshift({ id: 'a' + Date.now(), date: Date.now(), img }); LS.set('sour-appareils', l.slice(0, 20));
      peindre();
    }));
    vue.append(acts, zone);
    function peindre() {
      const l = LS.get('sour-appareils', []);
      zone.replaceChildren(...l.map(a => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: new Date(a.date).toLocaleDateString('fr-FR') }));
        row.append(el('img', { src: a.img, alt: 'Photo de l\u2019appareil', style: 'max-width:100%;border-radius:14px' }));
        const aa = el('div', { className: 'tools' });
        aa.append(bigBtn('🗑 Supprimer', 'ghost', () => { LS.set('sour-appareils', LS.get('sour-appareils', []).filter(x => x.id !== a.id)); peindre() }));
        row.append(aa); return row;
      }));
    }
    peindre();
  }
});

/* ---------- 40 · Mes rendez-vous ---------- */
REG({
  id: 'rendez-vous', numero: 40, nom: { fr: 'Mes rendez-vous', ar: 'مَوَاعِيدِي' }, icone: '📅', categorie: 'sante',
  consigne: 'Vos prochains rendez-vous, notés par Kamel. Touchez « Dire » pour entendre la date à voix haute.',
  meta: 'Rendez-vous annoncés',
  stockage: ['sour-rappels', 'sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '📅 Mes rendez-vous');
    const maintenant = Date.now();
    const imminents = services.rappels.tous().filter(x => !x.fait && x.quand && x.quand > maintenant - 3600e3 && x.quand - maintenant < 864e5);
    if (imminents.length) {
      const x = imminents[0], quand = new Date(x.quand);
      note(vue, '🔔 ' + (x.quoi || 'Rendez-vous') + ' — ' + quand.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), 'try');
      say((x.quoi || 'Rendez-vous') + ', le ' + quand.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), 'fr');
    }
    const r = services.rappels.tous().filter(x => !x.fait).sort((a, b) => (a.quand || 0) - (b.quand || 0));
    services.reglages().then(reg => {
      const rdv = (reg && reg.rendezvous) || [];
      if (!r.length && !rdv.length) { note(vue, 'Aucun rendez-vous pour le moment. Kamel peut en ajouter dans les réglages PC1.', 'info'); return }
      const gr = el('div', { className: 'cards' });
      rdv.forEach(x => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: '📌 ' + (x.quoi || 'Rendez-vous') }));
        if (x.quand) row.append(el('p', { textContent: new Date(x.quand).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('🔊 Dire à voix haute', 'primary', () => say((x.quoi || 'Rendez-vous') + (x.quand ? ', le ' + new Date(x.quand).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : ''), 'fr')));
        row.append(acts); gr.append(row);
      });
      r.forEach(x => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: '🔔 ' + (x.quoi || 'Rappel') }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('✔ C\u2019est fait', 'primary', () => { services.rappels.basculer(x.id); window.SOURATES.ouvrir('rendez-vous') }));
        acts.append(bigBtn('🔊 Dire', 'ghost', () => say(x.quoi || 'Rappel', 'fr')));
        row.append(acts); gr.append(row);
      });
      vue.append(gr);
    });
  }
});

/* ---------- 41 · Mes verres d'eau — historique additif et objectif réglable (v2.1.0) ---------- */
REG({
  id: 'verres-eau', numero: 41, nom: { fr: 'Mes verres d\u2019eau', ar: 'أَكْوَابُ الْمَاء' }, icone: '💧', categorie: 'sante',
  consigne: 'Chaque verre bu fait avancer le compteur et le graphique. L\u2019objectif indicatif est réglable par Kamel et peut être adapté avec votre médecin.',
  meta: 'Verres du jour, objectif, bouteille de 1,5 L et graphique sur 7 jours',
  stockage: ['sour-verres', 'sour-eau-historique', 'sour-mama-reglages'],
  ouvrir(vue, services) {
    const C = window.MamaCore;
    titre(vue, '💧 Mes verres d\u2019eau');
    if (!C) { // repli de sécurité si le nouveau noyau n'a pas chargé
      const today = Aujourdhui(); let st = LS.get('sour-verres', { date: today, n: 0 });
      if (st.date !== today) st = { date: today, n: 0 };
      const zone = el('div'); vue.append(zone);
      const peindre = () => { zone.replaceChildren(el('p', { textContent: st.n + ' verre(s) aujourd’hui' }),
        bigBtn('🥛 +1 verre bu', 'primary', () => { st.n++; LS.set('sour-verres', st); peindre(); }),
        bigBtn('➖ Retirer un verre', 'ghost', () => { st.n = Math.max(0, st.n - 1); LS.set('sour-verres', st); peindre(); })); };
      return peindre();
    }
    const today = C.dateLocale(new Date());
    let courant = LS.get('sour-verres', { date: today, n: 0 });
    let historique = C.migrerEau(courant, LS.get('sour-eau-historique', {}));
    courant = { date: today, n: Number(historique[today]) || 0 };
    LS.set('sour-verres', courant); LS.set('sour-eau-historique', historique);
    const zone = el('div'); vue.append(zone);
    const cfg = () => C.normaliserEau(window.MAMA?.reglages?.().eau || LS.get('sour-eau-reglage', {}));
    const peindre = () => {
      const reg = cfg(), r = C.resumeEau(historique, courant, today, reg.objectif, reg.volume);
      const barre = el('div', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': r.objectif, 'aria-valuenow': r.n,
        style: 'height:28px;border-radius:16px;background:var(--line);overflow:hidden;margin:14px 0' });
      const remplissage = el('i', { style: `display:block;height:100%;width:${r.pourcentage}%;background:${r.pourcentage >= 100 ? 'var(--gold)' : 'var(--ok)'}` });
      barre.append(remplissage);
      const graph = el('div', { 'aria-label': 'Graphique des 7 derniers jours', style: 'display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:220px;padding:14px 8px;background:var(--paper);border:2px solid var(--line);border-radius:20px' });
      r.jours.forEach(j => {
        const h = Math.max(4, Math.min(150, Math.round(150 * j.n / Math.max(1, j.objectif))));
        const col = el('div', { style: 'display:flex;flex-direction:column;justify-content:end;align-items:center;gap:5px;height:100%;font-size:15px;text-align:center' });
        col.append(el('span', { textContent: String(j.n) }),
          el('i', { title: j.date + ' : ' + j.n + ' / ' + j.objectif, style: `display:block;width:100%;max-width:42px;height:${h}px;border-radius:10px 10px 4px 4px;background:${j.atteint ? 'var(--gold)' : j.n ? 'var(--lapis)' : '#d8d8d8'}` }),
          el('span', { textContent: new Date(j.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2) }));
        graph.append(col);
      });
      const acts = el('div', { className: 'tools' });
      const plus = bigBtn('🥛 +1 verre bu', 'primary', () => {
        const x = C.ajouterEau(historique, courant, today, 1); historique = x.historique; courant = x.courant;
        LS.set('sour-verres', courant); LS.set('sour-eau-historique', historique);
        services.stats('eau', 'verres-eau', courant.n, today); peindre(); window.MAMA?.renderAll?.();
        say(courant.n + ' verre' + (courant.n > 1 ? 's' : '') + ' sur ' + cfg().objectif, 'fr');
      });
      plus.setAttribute('data-guide', 'eau-plus');
      acts.append(plus, bigBtn('➖ Retirer un verre', 'ghost', () => {
        const x = C.ajouterEau(historique, courant, today, -1); historique = x.historique; courant = x.courant;
        LS.set('sour-verres', courant); LS.set('sour-eau-historique', historique);
        services.stats('eau', 'verres-eau', courant.n, today); peindre(); window.MAMA?.renderAll?.();
      }));
      zone.replaceChildren(
        el('p', { textContent: 'Aujourd’hui : ' + r.n + ' verre' + (r.n > 1 ? 's' : '') + ' sur ' + r.objectif, style: 'font-size:34px;font-weight:700;text-align:center;margin:8px 0' }), barre,
        el('p', { style: 'text-align:center;font-size:22px', textContent: r.ml + ' ml · ' + r.bouteilles.toFixed(2).replace('.', ',') + ' bouteille(s) de 1,5 L · 🔥 ' + r.serie + ' jour(s) de suite' }),
        el('p', { className: 'msg on info', textContent: 'Objectif indicatif : ' + r.objectif + ' verres de ' + r.volume + ' cl. Kamel peut le modifier ; pour votre santé, demandez conseil à votre médecin. Les jours gris ne font perdre aucune récompense.' }),
        acts, el('h3', { textContent: 'Les 7 derniers jours' }), graph);
    };
    peindre();
  }
});

/* ---------- 43 · Contrôle des pieds ---------- */
REG({
  id: 'controle-pieds', numero: 43, nom: { fr: 'Contrôle des pieds', ar: 'فَحْصُ الْقَدَمَيْن' }, icone: '🦶', categorie: 'sante',
  consigne: 'Une fois par semaine, répondez aux trois questions sur vos pieds. En cas de « oui », montrez à Kamel ou au médecin. (Questions à valider par le médecin.)',
  meta: 'Vérification hebdomadaire des pieds',
  stockage: ['sour-pieds'],
  ouvrir(vue) {
    titre(vue, '🦶 Contrôle des pieds');
    note(vue, 'Regardez vos pieds chaque semaine. Ces questions sont à faire valider par le médecin.', 'try');
    const Q = ['Y a-t-il une blessure, une coupure ou une ampoule ?', 'Y a-t-il une rougeur ou une zone chaude ?', 'Ressentez-vous une douleur ou des picotements ?'];
    const zone = el('div'); vue.append(zone);
    let i = 0, rep = [];
    const peindre = () => {
      zone.replaceChildren();
      if (i < Q.length) {
        zone.append(el('p', { textContent: 'Question ' + (i + 1) + ' sur 3 : ' + Q[i], style: 'font-weight:700' }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('❌ Non', 'primary', () => { rep.push(false); i++; peindre() }));
        acts.append(bigBtn('⚠️ Oui', 'bad', () => { rep.push(true); i++; peindre() }));
        zone.append(acts);
      } else {
        const oui = rep.filter(Boolean).length;
        const log = LS.get('sour-pieds', []); log.unshift({ date: Date.now(), oui }); LS.set('sour-pieds', log.slice(0, 20));
        zone.append(el('p', { className: 'msg on ' + (oui ? 'try' : 'good'), textContent: oui ? '⚠️ ' + oui + ' réponse(s) « oui » cette semaine : montrez vos pieds à Kamel ou au médecin.' : '✅ Tout va bien cette semaine. Bravo !' }));
        const acts = el('div', { className: 'tools' });
        acts.append(bigBtn('↺ Refaire le contrôle', 'primary', () => { i = 0; rep = []; peindre() }));
        zone.append(acts);
      }
    };
    peindre();
    const hist = LS.get('sour-pieds', []).slice(0, 5);
    if (hist.length) {
      const h = el('div', { className: 'cards' });
      hist.forEach(x => { const row = el('div', { className: 'brow' }); row.append(el('p', { textContent: new Date(x.date).toLocaleDateString('fr-FR') + ' — ' + (x.oui ? x.oui + ' « oui »' : 'tout va bien') })); h.append(row) });
      vue.append(h);
    }
  }
});

/* ---------- 44 · Lecteur de glycémie ---------- */
REG({
  id: 'glycemie-bt', numero: 44, nom: { fr: 'Lecteur de glycémie', ar: 'جِهَازُ قِيَاسِ السُّكَّر' }, icone: '🩸', categorie: 'sante',
  consigne: 'Prenez une photo de l\u2019écran du lecteur : la valeur est lue et notée ici. Seul le médecin interprète la glycémie.',
  meta: 'Lecture du lecteur (photo, ou Bluetooth si possible)',
  stockage: ['sour-glyc', 'sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '🩸 Lecteur de glycémie');
    note(vue, 'La valeur est seulement notée ici : seul le médecin dit ce qu\u2019elle signifie. Le modèle du lecteur sera réglé par Kamel.', 'info');
    const zone = el('div'); vue.append(zone);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('📷 Photo de l\u2019écran du lecteur', 'primary', async () => {
      const img = await services.photos.prendre();
      if (!img) { say('La caméra est bloquée. Demandez à Kamel.', 'fr'); return }
      const g = await services.gemini('glycemie-bt', [{ text: 'Lis le nombre affiché sur l\u2019écran de ce lecteur de glycémie. Réponds uniquement le nombre, par exemple "6.4". Si illisible, réponds "?".' }, { mime: 'image/jpeg', data: img.split(',')[1] }], false);
      const val = (g && g.ok && g.texte || '').trim().replace(',', '.');
      if (val && val !== '?') {
        const l = LS.get('sour-glyc', []); l.unshift({ date: Date.now(), val }); LS.set('sour-glyc', l.slice(0, 50));
        say('Valeur notée : ' + val, 'fr'); peindre();
      } else say('Je n\u2019ai pas réussi à lire l\u2019écran.', 'fr');
    }));
    if (navigator.bluetooth) acts.append(bigBtn('📡 Lire le lecteur en Bluetooth', 'ghost', () => say('Le Bluetooth du lecteur sera réglé par Kamel avec le modèle de l\u2019appareil.', 'fr')));
    vue.append(acts, zone);
    function peindre() {
      const l = LS.get('sour-glyc', []).slice(0, 10);
      zone.replaceChildren(...l.map(x => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: new Date(x.date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' — ' + x.val }));
        return row;
      }));
    }
    peindre();
  }
});

/* ---------- 45 · Mes plats ---------- */
REG({
  id: 'plats-sante', numero: 45, nom: { fr: 'Mes plats', ar: 'أَطْبَاقِي' }, icone: '🍽️', categorie: 'sante',
  consigne: 'Photographiez votre assiette : le plat est classé « à volonté », « un peu » ou « rarement » selon la liste du médecin.',
  meta: 'Classification des plats (liste du médecin)',
  stockage: ['sour-plats', 'sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '🍽️ Mes plats');
    services.reglages().then(r => {
      const plats = (r && r.plats) || null;
      const acts = el('div', { className: 'tools' });
      acts.append(bigBtn('📷 Photographier mon assiette', 'primary', async () => {
        const img = await services.photos.prendre();
        if (!img) { say('La caméra est bloquée.', 'fr'); return }
        if (!plats || !plats.length) { say('La liste des plats du médecin n\u2019est pas encore réglée par Kamel.', 'fr'); return }
        const g = await services.gemini('plats-sante', [{ text: 'Voici la liste du médecin : à volonté = ' + (plats.aVolonte || []).join(', ') + ' ; un peu = ' + (plats.unPeu || []).join(', ') + ' ; rarement = ' + (plats.rarement || []).join(', ') + '. Classe le plat de la photo dans une seule catégorie. Réponds uniquement : "a volonté", "un peu" ou "rarement".' }, { mime: 'image/jpeg', data: img.split(',')[1] }], false);
        const c = (g && g.ok && g.texte || '').toLowerCase();
        const cat = c.includes('rarement') ? 'rarement' : c.includes('un peu') ? 'un peu' : c.includes('à volonté') || c.includes('a volonte') ? 'à volonté' : null;
        if (cat) {
          const l = LS.get('sour-plats', []); l.unshift({ date: Date.now(), img, cat }); LS.set('sour-plats', l.slice(0, 20));
          say('Ce plat est classé : ' + cat, 'fr'); peindre();
        } else say('Je n\u2019ai pas reconnu le plat.', 'fr');
      }));
      vue.append(acts);
      const zone = el('div'); vue.append(zone);
      function peindre() {
        const l = LS.get('sour-plats', []).slice(0, 8);
        zone.replaceChildren(...l.map(x => {
          const row = el('div', { className: 'brow' });
          row.append(el('p', { textContent: new Date(x.date).toLocaleDateString('fr-FR') + ' — ' + x.cat }));
          row.append(el('img', { src: x.img, alt: 'Photo du plat', style: 'max-width:180px;border-radius:14px' }));
          return row;
        }));
      }
      peindre();
    });
  }
});

/* ---------- 52 · Défis des enfants ---------- */
REG({
  id: 'defis-famille', numero: 52, nom: { fr: 'Défis des enfants', ar: 'تَحَدِّيَاتُ الْأَطْفَال' }, icone: '🎯', categorie: 'famille',
  consigne: 'Les enfants enregistrent un défi vocal ici : « Lis cette sourate », « Dis bonjour en arabe »… Écoutez puis répondez.',
  meta: 'Défis vocaux envoyés par la famille',
  stockage: ['sour-defis'],
  ouvrir(vue, services) {
    titre(vue, '🎯 Défis des enfants');
    const db = idb('sour-defis');
    const zone = el('div'); vue.append(zone);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('🎤 Enregistrer un défi', 'primary', async () => {
      const r = await services.micro.enregistrer(60000);
      if (!r) { say('Le micro est bloqué.', 'fr'); return }
      try { await db.mettre({ id: 'd' + Date.now(), date: Date.now(), duree: r.duree, blob: r.blob, texte: '' }) } catch (e) { say('Mémoire pleine.', 'fr') }
      peindre();
    }));
    vue.append(acts, zone);
    async function peindre() {
      let l; try { l = await db.tous() } catch (e) { return }
      zone.replaceChildren(...l.map(a => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: new Date(a.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + Math.round(a.duree) + ' s' }));
        const aa = el('div', { className: 'tools' });
        aa.append(bigBtn('▶ Écouter le défi', 'primary', () => { new Audio(URL.createObjectURL(a.blob)).play().catch(() => {}) }));
        aa.append(bigBtn('🗑 Supprimer', 'ghost', async () => { await db.enlever(a.id); peindre() }));
        row.append(aa); return row;
      }));
      if (!l.length) zone.append(el('p', { className: 'lead', textContent: 'Aucun défi pour le moment. Un enfant touche « Enregistrer un défi » et parle.' }));
    }
    peindre();
  }
});

/* ---------- 54 · Ma loupe ---------- */
REG({
  id: 'loupe', numero: 54, nom: { fr: 'Ma loupe', ar: 'مكبّر' }, icone: '🔍', categorie: 'confort',
  consigne: 'Approchez l\u2019objet, touchez « Grossir », puis « Figer » pour lire tranquillement. La lampe s\u2019allume seulement si la tablette en a une.',
  meta: 'Loupe avec lampe et contraste',
  stockage: ['sour-loupe-cfg'],
  ouvrir(vue, services) {
    titre(vue, '🔍 Ma loupe');
    const zone = el('div'); vue.append(zone);
    let flux = null, zoom = 1, fige = false, contraste = false, video = null;
    const stop = () => { if (flux) { flux.getTracks().forEach(t => t.stop()); flux = null } };
    window.__sourStopMedia = stop;
    const demarrer = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { note(zone, 'Pas de caméra sur cet appareil.', 'try'); return }
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        video = el('video'); video.muted = true; video.playsInline = true; video.srcObject = flux;
        video.style.cssText = 'width:100%;border-radius:18px;background:#000;min-height:300px;transform-origin:center';
        await video.play().catch(() => {});
        const wrap = el('div', { style: 'position:relative;max-width:640px;margin:0 auto' });
        wrap.append(video);
        const canvas = el('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;display:none';
        wrap.append(canvas);
        zone.replaceChildren(wrap);
        const acts = el('div', { className: 'tools' });
        const bZoom = bigBtn('🔍 Grossir ×' + zoom, 'primary', () => { zoom = zoom >= 4 ? 1 : zoom + 1; bZoom.textContent = '🔍 Grossir ×' + zoom; video.style.transform = 'scale(' + zoom + ')'; canvas.style.transform = 'scale(' + zoom + ')' });
        const bFiger = bigBtn('📸 Figer', 'ghost', () => {
          fige = !fige;
          if (fige && video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; canvas.getContext('2d').drawImage(video, 0, 0); canvas.style.display = 'block'; bFiger.textContent = '▶️ Reprendre' }
          else { canvas.style.display = 'none'; bFiger.textContent = '📸 Figer' }
        });
        const bContr = bigBtn('🌓 Contraste', 'ghost', () => { contraste = !contraste; video.style.filter = contraste ? 'contrast(1.8)' : ''; canvas.style.filter = video.style.filter });
        acts.append(bZoom, bFiger, bContr);
        if (flux.getTracks()[0] && flux.getTracks()[0].getCapabilities && flux.getTracks()[0].getCapabilities().torch) {
          let on = false;
          acts.append(bigBtn('🔦 Lampe', 'ghost', async () => { on = !on; try { await flux.getTracks()[0].applyConstraints({ advanced: [{ torch: on }] }) } catch (e) {} }));
        }
        zone.append(acts);
      } catch (e) {
        note(zone, 'La caméra n\u2019est pas autorisée. Demandez à Kamel de l\u2019activer (cadenas à côté de l\u2019adresse), puis revenez.', 'try');
      }
    };
    demarrer();
    vue.addEventListener('DOMNodeRemoved', stop);
  }
});

/* ---------- 67 · Mon interprète (PRIORITÉ) ---------- */
const PHRASES = [
  { fr: 'Bonjour, comment allez-vous ?', ar: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟' },
  { fr: 'J\u2019ai mal ici.', ar: 'أَشْعُرُ بِأَلَمٍ هُنَا.' },
  { fr: 'Où sont les toilettes ?', ar: 'أَيْنَ الْمِرْحَاضُ؟' },
  { fr: 'L\u2019addition s\u2019il vous plaît.', ar: 'الْحِسَابُ مِنْ فَضْلِكَ.' },
  { fr: 'J\u2019ai besoin d\u2019aide.', ar: 'أَحْتَاجُ إِلَى مُسَاعَدَةٍ.' },
  { fr: 'Parlez plus lentement s\u2019il vous plaît.', ar: 'تَكَلَّمْ بِبُطْءٍ مِنْ فَضْلِكَ.' },
  { fr: 'Je ne comprends pas.', ar: 'لَمْ أَفْهَمْ.' },
  { fr: 'Répétez s\u2019il vous plaît.', ar: 'أَعِدْ مِنْ فَضْلِكَ.' },
  { fr: 'Merci beaucoup.', ar: 'شُكْرًا جَزِيلًا.' },
  { fr: 'Au revoir.', ar: 'إِلَى اللِّقَاءِ.' }
];
REG({
  id: 'interprete', numero: 67, nom: { fr: 'Mon interprète', ar: 'مُتَرْجِمَتِي' }, icone: '🗣️', categorie: 'famille',
  consigne: 'Parlez français au micro : la tablette dit la phrase en arabe. Ou touchez une phrase de la liste pour l\u2019entendre en arabe. Fonctionne hors ligne avec la liste ; avec internet, n\u2019importe quelle phrase.',
  meta: 'Interprète arabe ↔ français (phrases prêtes hors ligne)',
  stockage: [],
  ouvrir(vue, services) {
    titre(vue, '🗣️ Mon interprète');
    const zone = el('div'); vue.append(zone);
    const acts = el('div', { className: 'tools' });
    acts.append(bigBtn('🎤 Parler en français → arabe', 'primary', async () => {
      const r = await services.micro.enregistrer(30000);
      if (!r) { say('Le micro est bloqué. Autorisez-le puis réessayez.', 'fr'); return }
      zone.replaceChildren(el('p', { className: 'betat', textContent: '✍️ Je traduis…' }));
      const data = await b64(r.blob);
      const g = await services.gemini('interprete', [{ text: 'Traduis cette phrase dite en français en arabe simple (dialecte compris), à dire à voix haute. Réponds uniquement la phrase arabe, rien d\u2019autre.' }, { mime: 'audio/webm', data }], false);
      if (g && g.ok && g.texte) { const ar = g.texte.trim().slice(0, 300); zone.replaceChildren(el('p', { className: 'ar', dir: 'rtl', textContent: ar }), el('p', { textContent: 'La tablette dit :' })); say(ar, 'ar'); const a2 = el('div', { className: 'tools' }); a2.append(bigBtn('🔊 Réécouter en arabe', 'ghost', () => say(ar, 'ar'))); zone.append(a2) }
      else {
        zone.replaceChildren(el('p', { className: 'msg on try', textContent: 'Pas d\u2019internet ou traduction indisponible : retrouvez la phrase dans la liste ci-dessous.' }));
        peindreListe();
      }
    }));
    acts.append(bigBtn('📜 Phrases toutes prêtes', 'ghost', () => { zone.replaceChildren(); peindreListe() }));
    vue.append(acts, zone);
    function peindreListe() {
      const GROUPES = [{ c: '💬 L\u2019essentiel', l: PHRASES }].concat((window.CONTENU_PLUS || {}).interprete || []);
      const choixG = el('div', { className: 'tools' });
      const gr = el('div', { className: 'cards' });
      const montrer = g => {
        gr.replaceChildren(el('h3', { textContent: g.c }));
        g.l.forEach(p => {
          const row = el('div', { className: 'brow' });
          row.append(el('p', { textContent: p.fr }), el('p', { className: 'ar', dir: 'rtl', textContent: p.ar }));
          const aa = el('div', { className: 'tools' });
          aa.append(bigBtn('🔊 Dire en arabe', 'primary', () => say(p.ar, 'ar')));
          aa.append(bigBtn('🔊 Dire en français', 'ghost', () => say(p.fr, 'fr')));
          row.append(aa); gr.append(row);
        });
      };
      GROUPES.forEach(g => choixG.append(bigBtn(g.c + ' (' + g.l.length + ')', 'ghost', () => montrer(g))));
      zone.append(choixG, gr);
      montrer(GROUPES[0]);
    }
  }
});

/* ---------- 99 · Ma santé (suivi chiffré) ---------- */
REG({
  id: 'ma-sante', numero: 99, nom: { fr: 'Ma santé', ar: 'صِحَّتِي' }, icone: '❤️', categorie: 'sante',
  consigne: 'Notez ici votre poids et votre glycémie du matin. Rien n\u2019est interprété : c\u2019est pour montrer au médecin. Les objectifs sont fixés par le médecin, saisis par Kamel.',
  meta: 'Suivi poids et glycémie, pour le médecin',
  stockage: ['sour-sante', 'sour-reglages'],
  ouvrir(vue, services) {
    titre(vue, '❤️ Ma santé');
    note(vue, 'Ces chiffres sont seulement notés ici pour les montrer au médecin. Aucun conseil de traitement.', 'try');
    note(vue, 'La glycémie se note en g/L, comme sur la plupart des lecteurs en France (par exemple 1,05 g/L).', 'info');
    services.reglages().then(reg => {
      if (reg && reg.seuils) note(vue, 'Seuils donnés par le médecin (à titre indicatif, saisis par Kamel) : ' + JSON.stringify(reg.seuils), 'info');
    });
    const zone = el('div'); vue.append(zone);
    const peindre = () => {
      zone.replaceChildren();
      const s = LS.get('sour-sante', { poids: [], gly: [] });
      const mk = (label, val, unite, deltas, onChange) => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: label + ' : ' + val + ' ' + unite, style: 'font-weight:700' }));
        const acts = el('div', { className: 'tools' });
        deltas.forEach(d => acts.append(bigBtn((d > 0 ? '+' : '') + d + ' ' + unite, 'ghost', () => { onChange(Math.round((val + d) * 100) / 100); peindre() })));
        acts.append(bigBtn('💾 Noter aujourd\u2019hui', 'primary', () => {
          onChange(val, true);
          say(label + ' noté : ' + val + ' ' + unite, 'fr');
        }));
        row.append(acts); return row;
      };
      zone.append(
        mk('Poids', LS.get('sour-poids-courant', 70), 'kg', [-1, -0.5, 0.5, 1], (v, saveIt) => {
          LS.set('sour-poids-courant', v);
          if (saveIt) { const l = LS.get('sour-sante', { poids: [], gly: [] }); l.poids.unshift({ date: Date.now(), v }); LS.set('sour-sante', { poids: l.poids.slice(0, 50), gly: l.gly }) }
        }),
        mk('Glycémie du matin', LS.get('sour-gly-courant', 1.0), 'g/L', [-0.1, -0.05, 0.05, 0.1], (v, saveIt) => {
          LS.set('sour-gly-courant', v);
          if (saveIt) { const l = LS.get('sour-sante', { poids: [], gly: [] }); l.gly.unshift({ date: Date.now(), v }); LS.set('sour-sante', { poids: l.poids, gly: l.gly.slice(0, 50) }) }
        })
      );
      const h = LS.get('sour-sante', { poids: [], gly: [] });
      const hist = el('div', { className: 'cards' });
      [...h.poids.map(x => ({ ...x, k: 'Poids' })), ...h.gly.map(x => ({ ...x, k: 'Glycémie' }))].sort((a, b) => b.date - a.date).slice(0, 8).forEach(x => {
        const row = el('div', { className: 'brow' });
        row.append(el('p', { textContent: x.k + ' : ' + x.v + (x.k === 'Poids' ? ' kg' : ' g/L') + ' — ' + new Date(x.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) }));
        hist.append(row);
      });
      if (hist.children.length) zone.append(hist);
    };
    peindre();
  }
});
})();
