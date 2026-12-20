/* MAMAPPS v2.1 — assistance transverse : Yeux, parcours « Sur l’épaule », lecture d’écran,
   voyant réseau honnête et boîte à outils modulable. Aucun texte ni aucune clé n'est journalisé. */
(() => {
  const S = window.SOURATES, C = window.MamaCore, M = window.MAMA;
  if (!S || !C || !M) return;
  const LS = S.LS, byId = id => document.getElementById(id);
  const el = (t, p, ...k) => { const e = document.createElement(t); Object.entries(p || {}).forEach(([key, value]) => { if (key === 'role' || key.startsWith('data-') || key.startsWith('aria-')) e.setAttribute(key, String(value)); else e[key] = value; }); e.append(...k.filter(x => x != null && x !== false)); return e };
  const button = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
  const vueActive = () => document.querySelector('main .view.on') || byId('v-home');
  const visible = x => !!(x && x.isConnected && !x.disabled && (x.offsetWidth || x.offsetHeight || x.getClientRects().length) && x.getAttribute('aria-hidden') !== 'true');
  const dire = (texte, options) => { if (lecture) stopLecture(); return window.VOIX?.say(texte, 'fr', Object.assign({ rate: document.body.classList.contains('mama-petite') ? .68 : .84 }, options || {})); };
  const appDeVue = v => {
    const id = v?.id || '';
    if (id.startsWith('v-app-')) return id.slice(6);
    if (/^v-(coran|mode|ex)$/.test(id)) return 'coran';
    if (/^fr/.test(id)) return 'francais'; if (/^en/.test(id)) return 'anglais'; if (/^ar/.test(id)) return 'arabe';
    if (id.startsWith('sp-')) return 'bouger'; if (id.startsWith('ki-')) return 'kine';
    return { 'v-audios': 'audios', 'argent-ecran': 'argent', 'v-biblio': 'bibliotheque', 'v-home': 'accueil' }[id] || '';
  };

  document.head.append(el('style', { textContent: `
#mama-flottants{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:112px;z-index:10002;display:flex;flex-direction:row;gap:9px;align-items:center}
body.mama-admin-on #mama-flottants{bottom:188px}.mama-tool{min-width:68px;min-height:68px;padding:8px 12px;border:3px solid #fff;border-radius:22px;background:var(--lapis2);color:#fff;font:inherit;font-size:25px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer}
.mama-tool[aria-pressed=true]{background:var(--gold)}#mama-flottants[hidden]{display:none!important}
.mama-yeux-cible{outline:8px solid #e8a400!important;outline-offset:5px!important;position:relative;z-index:2;animation:mama-yeux 1.2s ease-in-out infinite}
.mama-lecture-surbrillance{outline:6px solid #7b61ff!important;outline-offset:4px!important;background:#fff3b0!important}
@keyframes mama-yeux{50%{outline-color:#ffd76a;box-shadow:0 0 28px 12px rgba(232,164,0,.5)}}
#mama-guide-bar{position:fixed;left:0;right:0;top:0;z-index:10010;background:var(--lapis2);color:#fff;padding:10px 14px;box-shadow:0 4px 14px rgba(0,0,0,.35)}
#mama-guide-bar .mg-l{display:flex;gap:10px;align-items:center;max-width:960px;margin:auto}#mama-guide-bar .mg-t{flex:1;font-size:21px;font-weight:700}
#mama-guide-bar button{font:inherit;font-size:18px;min-height:60px;padding:6px 12px;border:2px solid #fff;border-radius:16px;background:transparent;color:#fff;cursor:pointer}
body.mama-parcours main{padding-top:110px}
#mama-voyant{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:118px;z-index:10002;max-width:min(280px,70vw);padding:8px 11px;border:2px solid var(--line);border-radius:16px;background:rgba(255,253,247,.96);color:var(--ink);font:inherit;font-size:14px;line-height:1.25;box-shadow:0 3px 12px rgba(0,0,0,.2);cursor:pointer}
#mama-voyant[data-etat=erreur]{background:#fdeceb;color:var(--bad);border-color:var(--bad)}#mama-voyant[data-etat=attente]{background:#fff3d4}
body.mama-admin-on #mama-voyant{bottom:188px}#mama-voyant[hidden]{display:none!important}
body.mama-dock-on #mama-flottants{right:12px;bottom:112px}
body.mama-dock-on #mama-voyant{left:12px;bottom:306px}
body.mama-admin-on.mama-dock-on #mama-flottants{bottom:198px}
body.mama-admin-on.mama-dock-on #mama-voyant{bottom:298px}
body.mama-admin-vue #mama-flottants,body.mama-admin-vue #mama-voyant{display:none!important}
#mama-sheet{position:fixed;inset:0;z-index:10020;background:rgba(29,27,22,.58);display:flex;align-items:flex-end;justify-content:center;padding:14px}
#mama-sheet .ms-feuille{width:min(620px,100%);max-height:88vh;overflow:auto;background:var(--bg);border-radius:26px;padding:20px};#mama-sheet .ms-feuille .big{width:100%;margin-top:10px}
#mama-sheet .ms-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#mama-sheet .ms-grille button{min-height:72px;font:inherit;font-size:25px;border:2px solid var(--line);border-radius:16px;background:var(--paper);color:var(--ink)}
#mama-sheet .ms-calc{grid-column:1/-1;font-size:38px;text-align:right;padding:12px;background:#fff;border:2px solid var(--line);border-radius:14px;min-height:76px;overflow-wrap:anywhere}
#mama-brouillon{width:100%;height:280px;border:3px solid var(--gold);border-radius:18px;background:#fff;touch-action:none}
body.mama-focus #mama-dock,body.mama-focus #au-fab,body.mama-focus #retour-fab,body.mama-focus #etoile-tete,body.mama-focus .houtils,body.mama-focus .coin{display:none!important}
body.mama-focus #mama-flottants{display:flex!important}
body.mama-focus #mama-flottants .mama-tool:not([data-tool=focus]){display:none!important}
body.mama-petite *,body.mama-petite *::before,body.mama-petite *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
body.epaule #mama-flottants,body.epaule #mama-voyant{display:none!important}
body.mama-ecrire #mama-flottants,body.mama-sport #mama-flottants{display:none!important}
@media(max-width:600px){.mama-tool{min-width:60px;min-height:60px;font-size:22px}#mama-voyant{font-size:12px;max-width:190px}.mama-yeux-cible{outline-width:6px!important}}
@media(prefers-reduced-motion:reduce){.mama-yeux-cible{animation:none}}
` }));

  function feuille(titre, ...contenu) {
    byId('mama-sheet')?.remove();
    const fermer = button('✕ Fermer', 'ghost', () => byId('mama-sheet')?.remove());
    const box = el('div', { id: 'mama-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre },
      el('div', { className: 'ms-feuille' }, el('h2', { textContent: titre }), ...contenu, fermer));
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    document.body.append(box); return box;
  }
  function message(titre, texte) { feuille(titre, el('p', { className: 'msg on info', textContent: texte })); dire(texte); }

  /* ---------- registre de progression : une cible à la fois ---------- */
  const GUIDES = {
    coran: ['#cn .card', '.mode[data-mode="copy"]', '#pad', '#check', '#nextbar .primary', '#nextbar #fin'],
    francais: ['.card', '.startg button', '.big.primary', '#pad', '#check', '.next .primary'],
    anglais: ['.card', '.startg button', '.big.primary', '#pad', '#check', '.next .primary'],
    arabe: ['.card', '.startg button', '.big.primary', '#pad', '#check', '.next .primary'],
    'verres-eau': ['[data-guide="eau-plus"]', 'button'],
    bouger: ['.card', '.big.primary', '.cz-stop'],
    kine: ['.card', '.big.primary', '.cz-stop'],
    argent: ['#argent-rafraichir', '#argent-lire', '#argent-masquer']
  };
  function cibles() {
    const vue = vueActive(), app = appDeVue(vue), v = vue.id;
    let selecteurs = GUIDES[app] || [];
    if (v === 'v-ex') selecteurs = ['#pad', '#check', '#nextbar .primary', '#nextbar #fin', '#selfok'];
    let liste = [];
    selecteurs.forEach(sel => { try { liste.push(...vue.querySelectorAll(sel)); } catch (e) {} });
    if (!liste.length) liste = [...vue.querySelectorAll('[data-guide],button,.card,.mode')];
    const exclus = /^(retour|repeter)$/;
    liste = liste.filter((x, i) => visible(x) && liste.indexOf(x) === i && !x.closest('#mama-flottants,#mama-dock,#mama-guide-bar,#admin-bandeau,#mama-sheet') &&
      !x.classList.contains('coin') && !exclus.test(x.dataset.role || '') && !/^(opadmin|opset|opsuivi|home)$/.test(x.id));
    return liste.slice(0, 16);
  }
  function effacerCible() { document.querySelectorAll('.mama-yeux-cible').forEach(x => x.classList.remove('mama-yeux-cible')); }
  function montrerCible(x, parler) {
    effacerCible(); if (!x || document.body.classList.contains('epaule')) return;
    x.classList.add('mama-yeux-cible');
    try { x.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) {}
    if (parler) { const t = x.dataset.guideText || x.getAttribute('aria-label') || x.innerText || 'cette zone'; dire('Touchez ' + t.trim().slice(0, 100)); }
  }
  let indexYeux = -1;
  function yeux() {
    const r = M.reglages(); if (r.yeux === 'jamais') return;
    const liste = cibles(); if (!liste.length) return message('👁 Mode Yeux', 'Je ne trouve pas de bouton à montrer sur cet écran. Touchez « Retour » ou demandez à Kamel.');
    indexYeux = (indexYeux + 1) % liste.length;
    montrerCible(liste[indexYeux], true);
    const b = document.querySelector('[data-tool="yeux"]'); if (b) b.textContent = '👁 ' + (indexYeux + 1);
  }

  /* ---------- parcours « Sur l'épaule » dans l'appli ouverte ---------- */
  let parcours = null;
  function barreParcours() {
    let bar = byId('mama-guide-bar');
    if (!bar) { bar = el('div', { id: 'mama-guide-bar' }); document.body.append(bar); }
    const p = parcours;
    const texte = el('span', { className: 'mg-t', textContent: 'Étape ' + (p.i + 1) + ' sur ' + p.liste.length + ' · ' + (appDeVue(vueActive()) || 'cette appli') });
    const suite = el('button', { type: 'button', textContent: p.i === p.liste.length - 1 ? '🏁 Terminer' : 'Suite ▶' });
    suite.addEventListener('click', avancParcours);
    const lire = el('button', { type: 'button', textContent: '🔊' }); lire.addEventListener('click', () => montrerCible(p.liste[p.i], true));
    const quitter = el('button', { type: 'button', textContent: '✖' }); quitter.addEventListener('click', finParcours);
    bar.replaceChildren(el('div', { className: 'mg-l' }, texte, lire, suite, quitter));
  }
  function demarrerParcours() {
    if (window.EPAULE?.actif()) return message('🎯 Sur l’épaule', 'La séance guidée du jour est déjà active. Suivez simplement ce qui brille.');
    const liste = cibles(); if (!liste.length) return message('🎯 Sur l’épaule', 'Il n’y a pas encore d’étape à montrer dans cette appli.');
    parcours = { liste, i: 0, app: appDeVue(vueActive()) };
    document.body.classList.add('mama-parcours'); barreParcours(); montrerCible(liste[0], true);
  }
  function avancParcours() {
    if (!parcours) return;
    if (parcours.i >= parcours.liste.length - 1) {
      const app = parcours.app; finParcours(); S.services.stats('parcours', app || 'appli', 1, 'termine'); dire('Bravo ! Vous avez fini les étapes de cette appli.'); return;
    }
    parcours.i++; barreParcours(); montrerCible(parcours.liste[parcours.i], true);
  }
  function finParcours() { parcours = null; document.body.classList.remove('mama-parcours'); byId('mama-guide-bar')?.remove(); effacerCible(); }

  /* ---------- lecture de l'écran, dans l'ordre visible ---------- */
  let lecture = null;
  function blocsEcran() {
    const vue = vueActive(), selecteurs = 'h1,h2,h3,p,button,label,li,.card,.mt-nom,.bnom,.fr,.meta,.consigne,.ar';
    const tous = [...vue.querySelectorAll(selecteurs)].filter(x => visible(x) && !x.closest('#mama-flottants,#mama-dock,#mama-guide-bar,#admin-bandeau,#mama-sheet,#mama-voyant'));
    const blocs = [];
    tous.forEach(x => {
      if (blocs.some(b => b.contains(x))) return;
      const texte = (x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim();
      if (texte && texte.length > 1) blocs.push(x);
    });
    return blocs.slice(0, 35);
  }
  function stopLecture() {
    if (lecture) lecture.annule = true; lecture = null;
    window.VOIX?.stop(); document.querySelectorAll('.mama-lecture-surbrillance').forEach(x => x.classList.remove('mama-lecture-surbrillance'));
    const b = document.querySelector('[data-tool="lecture"]'); if (b) { b.textContent = '🔊'; b.setAttribute('aria-pressed', 'false'); }
  }
  function lireEcran() {
    if (lecture) return stopLecture();
    const blocs = blocsEcran(); if (!blocs.length) return message('🔊 Lire l’écran', 'Je ne trouve pas de texte visible à lire ici.');
    const etat = { annule: false, i: 0 }; lecture = etat;
    const b = document.querySelector('[data-tool="lecture"]'); if (b) { b.textContent = '⏹'; b.setAttribute('aria-pressed', 'true'); }
    const suivant = () => {
      if (etat.annule || lecture !== etat) return;
      document.querySelectorAll('.mama-lecture-surbrillance').forEach(x => x.classList.remove('mama-lecture-surbrillance'));
      if (etat.i >= blocs.length) { stopLecture(); return; }
      const x = blocs[etat.i++], texte = (x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 240);
      x.classList.add('mama-lecture-surbrillance'); try { x.scrollIntoView({ block: 'center' }); } catch (e) {}
      const app = appDeVue(vueActive()), langue = x.closest('.ar,[lang="ar"]') ? 'ar' : app === 'anglais' ? 'en' : 'fr';
      window.VOIX?.say(texte, langue, { rate: document.body.classList.contains('mama-petite') ? .68 : .84, onend: suivant,
        missing: () => { if (!etat.annule) message('🔊 Voix indisponible', 'La voix de cette langue n’est pas installée sur la tablette. Installez les données vocales dans les Réglages Android, ou connectez la tablette à internet.'); } });
    };
    suivant();
  }

  /* ---------- voyant basé sur les vrais appels, jamais sur le réglage affiché ---------- */
  const requetes = []; let sequence = 0, voyantActif = false, minuteurVoyant = 0;
  function classification(u, options) {
    const s = typeof u === 'string' ? u : u?.url || '';
    if (/inputtools\.google\.com/.test(s)) return { fournisseur: 'Google écriture', modele: 'reconnaissance Google' };
    if (/generativelanguage\.googleapis\.com/.test(s)) {
      if (options?.headers?.['x-goog-api-key'] === 'relais-pc1') return { fournisseur: 'Gemini via PC1', modele: 'modèle réel non visible depuis la tablette' };
      const m = s.match(/\/models\/([^/:?]+)/); return { fournisseur: 'Gemini', modele: m ? decodeURIComponent(m[1]) : 'modèle Google' };
    }
    if (/translate\.googleapis\.com/.test(s)) return { fournisseur: 'Google voix', modele: 'voix en ligne' };
    if (/(^|\/)gemini\//.test(s) || s.startsWith('/gemini/')) return { fournisseur: 'Gemini via PC1', modele: 'modèle réel non visible depuis la tablette' };
    return null;
  }
  function peindreVoyant(texte, etat) {
    const v = byId('mama-voyant'); if (!v || !M.reglages().outils.visible.voyant) return;
    voyantActif = true; v.hidden = false; v.textContent = texte; if (etat) v.dataset.etat = etat; else delete v.dataset.etat;
    clearTimeout(minuteurVoyant);
    if (etat === 'ok') minuteurVoyant = setTimeout(() => { voyantActif = false; v.hidden = true; }, 15000);
  }
  function noterRequete(info, statut, duree) {
    const q = Object.assign({ id: ++sequence, debut: Date.now(), statut: '', duree: 0 }, info, { statut, duree });
    requetes.unshift(q); if (requetes.length > 6) requetes.pop();
    const sel = window.APP?.cfg?.().model || 'modèle non réglé';
    const different = info.fournisseur === 'Gemini' && info.modele && info.modele !== sel;
    peindreVoyant((statut === 'attente' ? '⏳ ' : statut === 'ok' ? '✅ ' : '⚠ ') + info.fournisseur + ' · ' + info.modele +
      (statut === 'attente' ? '…' : ' · ' + (duree / 1000).toFixed(1) + ' s') + (different ? ' · réglage : ' + sel : ''), statut === 'attente' ? 'attente' : statut === 'ok' ? 'ok' : 'erreur');
  }
  function instrumenterFetch() {
    if (window.__mamaFetchAI) return; window.__mamaFetchAI = true;
    const origine = window.fetch.bind(window);
    window.fetch = async function (u, o) {
      const info = classification(u, o); if (!info) return origine(u, o);
      const debut = performance.now(); noterRequete(info, 'attente', 0);
      try {
        const r = await origine(u, o); noterRequete(info, r.ok ? 'ok' : 'erreur', performance.now() - debut); return r;
      } catch (e) {
        noterRequete(Object.assign({}, info, { erreur: navigator.onLine === false ? 'hors ligne' : 'connexion ou service refusé' }), 'erreur', performance.now() - debut); throw e;
      }
    };
  }
  function aiLocal() {
    const info = { fournisseur: 'Aucune IA', modele: 'comparaison locale sur la tablette' };
    requetes.unshift({ id: ++sequence, debut: Date.now(), statut: 'local', duree: 0, fournisseur: info.fournisseur, modele: info.modele });
    peindreVoyant('ℹ️ Aucune IA : comparaison locale', 'ok');
  }
  function detailsIA() {
    const lignes = requetes.length ? requetes.map(q => el('p', { className: 'msg on ' + (q.statut === 'erreur' ? 'try' : 'info'), textContent: q.fournisseur + ' · ' + q.modele + ' · ' + q.statut + (q.duree ? ' · ' + (q.duree / 1000).toFixed(1) + ' s' : '') + (q.erreur ? ' · ' + q.erreur : '') })) : [el('p', { textContent: 'Aucune requête IA pour le moment. Ce voyant ne prétend jamais qu’une IA a répondu sans appel réel.' })];
    feuille('🔎 Ce qui interroge réellement l’IA', el('p', { textContent: 'Modèle sélectionné dans les Réglages : ' + (window.APP?.cfg?.().model || 'non réglé') + '. Le voyant ci-dessus suit les appels réseau réels, sans enregistrer leur contenu ni leurs clés.' }), ...lignes);
  }

  /* ---------- outils supplémentaires, tous désactivables par l'admin ---------- */
  function contester() {
    if (vueActive().id !== 'v-ex') return message('🤔 Je conteste', 'Ce bouton sert après une vérification d’écriture. Ouvrez d’abord un exercice.');
    feuille('🤔 Le résultat ne vous semble pas juste ?',
      button('✔ C’est juste !', 'primary', () => { byId('mama-sheet')?.remove(); if (byId('selfok')) byId('selfok').click(); else window.APP?.contester?.(); }),
      button('🤔 Je n’ai pas compris', 'ghost', () => { byId('mama-sheet')?.remove(); indexYeux = -1; yeux(); }),
      el('p', { textContent: 'Vous pouvez aussi recommencer avec la gomme. Aucun essai ne fait perdre votre travail.' }));
  }
  function focus() {
    const on = document.body.classList.toggle('mama-focus');
    const b = document.querySelector('[data-tool="focus"]'); if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '🎯 Quitter' : '🎯'; }
    dire(on ? 'Mode concentration. Une seule tâche à la fois.' : 'Affichage normal.');
  }
  function petite() {
    const on = document.body.classList.toggle('mama-petite');
    const b = document.querySelector('[data-tool="petite"]'); if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '🐢 Normale' : '🐢'; }
    dire(on ? 'Petite forme : animations réduites et voix plus lente.' : 'Forme normale.');
  }
  async function reseau() {
    if (navigator.onLine === false) return message('🛡️ Réseau', 'Ça attendra, ce n’est pas perdu. Les informations restent sur cette tablette.');
    try { const r = await fetch('/suivi/officiel?ping=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; message('🛡️ Réseau', 'Ça marche : internet et PC1 répondent.'); }
    catch (e) { message('🛡️ Réseau', 'Internet est là, mais PC1 ne répond pas. Vos informations restent sur la tablette et attendront sagement.'); }
  }
  async function direAkamel(label) {
    byId('mama-sheet')?.remove();
    const enregistrement = await S.services.micro.enregistrer(45000);
    if (!enregistrement) return message('🎙 Dire à Kamel', 'Le micro n’a pas pu enregistrer. Vérifiez l’autorisation du micro dans les Réglages de la tablette.');
    const a = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), date: Date.now(), duree: enregistrement.duree,
      blob: enregistrement.blob, etat: 'ok', texte: label, fr: '', langue: 'fr' };
    try {
      const base = await new Promise((ok, ko) => { const r = indexedDB.open('sour-audios', 1); r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
      await new Promise((ok, ko) => { const t = base.transaction('a', 'readwrite'); t.objectStore('a').put(a); t.oncomplete = ok; t.onerror = () => ko(t.error); });
    } catch (e) { return message('🎙 Dire à Kamel', 'L’audio n’a pas pu être gardé. La mémoire de la tablette est peut-être pleine.'); }
    const fichier = new File([enregistrement.blob], 'message-pour-kamel.webm', { type: enregistrement.blob.type || 'audio/webm' });
    if (navigator.canShare?.({ files: [fichier] })) {
      try { await navigator.share({ files: [fichier], title: 'Message pour Kamel', text: label }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    window.AUDIOS?.ouvrir();
    message('🎙 Message gardé', 'Le message est dans « Mes audios » sur cette tablette. Touchez « Partager » à côté du message pour l’envoyer à Kamel. Il n’est pas envoyé automatiquement sans votre action.');
  }
  function menuDire() {
    feuille('🎙 Dire à Kamel', el('p', { textContent: 'Choisissez une phrase, enregistrez votre message, puis partagez-le. Rien ne part sans votre action.' }),
      button('🆘 J’ai besoin d’aide', 'primary', () => direAkamel('J’ai besoin d’aide')),
      button('🐢 C’est trop difficile', 'ghost', () => direAkamel('C’est trop difficile')),
      button('▶ Je veux continuer', 'ghost', () => direAkamel('Je veux continuer')));
  }
  function calculatrice() {
    let affiche = '0', acum = null, operateur = null, nouveau = true;
    const ecran = el('div', { className: 'ms-calc', textContent: affiche, 'aria-live': 'polite' });
    const grille = el('div', { className: 'ms-grille' }, ecran);
    const maj = () => { ecran.textContent = affiche; };
    const calculer = () => {
      const a = Number(acum), b = Number(affiche);
      return operateur === '+' ? a + b : operateur === '−' ? a - b : operateur === '×' ? a * b : operateur === '÷' ? (b ? a / b : NaN) : b;
    };
    ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'].forEach(t => {
      const b = el('button', { type: 'button', textContent: t }); b.addEventListener('click', () => {
        if (/^[0-9.]$/.test(t)) { if (nouveau || affiche === '0') affiche = t === '.' && nouveau ? '0.' : t; else if (!(t === '.' && affiche.includes('.'))) affiche += t; nouveau = false; }
        else if (t === '=') { const r = calculer(); affiche = Number.isFinite(r) ? String(Math.round(r * 10000) / 10000) : 'Impossible'; acum = null; operateur = null; nouveau = true; dire('Résultat : ' + affiche); }
        else { if (operateur && !nouveau) { const r = calculer(); acum = r; affiche = String(r); } else acum = Number(affiche); operateur = t; nouveau = true; }
        maj();
      }); grille.append(b);
    });
    const effacer = button('C · Tout effacer', 'ghost', () => { affiche = '0'; acum = null; operateur = null; nouveau = true; maj(); });
    feuille('🧮 Calculatrice simple', el('p', { textContent: 'Gros boutons, une opération à la fois. Le résultat peut être lu à voix haute avec « = ».' }), grille, effacer);
  }
  function brouillon() {
    const zone = el('canvas', { id: 'mama-brouillon', width: 700, height: 480 });
    const ctx = zone.getContext('2d'); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d1b16';
    const ancien = LS.get('sour-brouillon', ''); if (ancien) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, zone.width, zone.height); img.src = ancien; }
    let dessin = false, dernier = null;
    const pos = e => { const r = zone.getBoundingClientRect(); return [(e.clientX - r.left) * zone.width / r.width, (e.clientY - r.top) * zone.height / r.height]; };
    zone.addEventListener('pointerdown', e => { dessin = true; dernier = pos(e); zone.setPointerCapture?.(e.pointerId); e.preventDefault(); });
    zone.addEventListener('pointermove', e => { if (!dessin) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(...dernier); ctx.lineTo(...p); ctx.stroke(); dernier = p; e.preventDefault(); });
    const fin = () => { if (!dessin) return; dessin = false; LS.set('sour-brouillon', zone.toDataURL('image/png')); };
    zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', fin);
    const effacer = button('🗑 Nouvelle page (l’ancienne est gardée)', 'ghost', () => {
      const h = LS.get('sour-brouillon-historique', []); h.push({ date: Date.now(), image: zone.toDataURL('image/png') });
      LS.set('sour-brouillon-historique', h.slice(-5)); ctx.clearRect(0, 0, zone.width, zone.height); LS.set('sour-brouillon', '');
    });
    feuille('✍️ Brouillon libre', el('p', { className: 'msg on good', textContent: 'Rien n’est perdu : le dessin est gardé sur cette tablette. Cinq anciennes pages sont conservées.' }), zone, effacer);
  }

  /* ---------- boîte à outils unique et plafond d'éléments flottants ---------- */
  const ACTIONS = { yeux, lecture: lireEcran, parcours: demarrerParcours, voyant: detailsIA, contester, focus, petite, reseau,
    dire: menuDire, journal: () => byId('opsuivi')?.click(), calculatrice, brouillon, compagnon: () => invitation(true) };
  const NOMS = Object.fromEntries(C.OUTIL_DEF);
  function outilVisible(id) { const r = M.reglages(); return !!r.outils.visible[id] && (id !== 'journal' || S.adminActif) && (id !== 'yeux' || r.yeux !== 'jamais'); }
  function ouvrierBoite() {
    const r = M.reglages(), ids = C.OUTIL_DEF.map(([id]) => id).filter(id => id !== 'bulle' && outilVisible(id));
    let plus = false;
    const paint = () => {
      const visibles = plus ? ids.slice(0, r.outils.max) : ids.slice(0, Math.min(3, r.outils.max));
      feuille('🧰 Boîte à outils', el('p', { textContent: 'Seulement les outils choisis par Kamel apparaissent ici.' }),
        ...visibles.map(id => button(NOMS[id] || id, id === 'yeux' || id === 'lecture' ? 'primary' : 'ghost', () => { byId('mama-sheet')?.remove(); ACTIONS[id]?.(); })),
        button('🎧 Lecture continue de la page', 'primary', () => { byId('mama-sheet')?.remove(); window.LECTEUR?.demarrer?.(); }),
        button('♻️ Boutons flottants (réafficher)', 'ghost', () => { byId('mama-sheet')?.remove(); window.FLOTTANTS?.ouvrirGestion?.(); }),
        ids.length > 3 ? button(plus ? '− Moins d’outils' : '+ Plus d’outils', 'ghost', () => { plus = !plus; paint(); }) : null);
    };
    paint();
  }
  function renderFlottants() {
    let zone = byId('mama-flottants');
    if (!zone) { zone = el('div', { id: 'mama-flottants' }); document.body.append(zone); }
    let voyant = byId('mama-voyant');
    if (!voyant) { voyant = el('button', { type: 'button', id: 'mama-voyant', textContent: '🔎 IA : aucune requête' }); voyant.addEventListener('click', detailsIA); document.body.append(voyant); }
    const r = M.reglages(), priorite = ['yeux', 'lecture', 'bulle', 'parcours', 'voyant', 'reseau', 'focus', 'petite', 'compagnon',
      ...C.OUTIL_DEF.map(([id]) => id).filter(id => !['yeux', 'lecture', 'bulle', 'parcours', 'voyant', 'reseau', 'focus', 'petite', 'compagnon'].includes(id))];
    const actifs = priorite.filter(id => id !== 'voyant' && outilVisible(id)), permis = new Set(actifs.slice(0, r.outils.max));
    voyant.hidden = !voyantActif || !outilVisible('voyant') || !!document.body.classList.contains('epaule');
    const nodes = [];
    actifs.forEach(id => {
      if (!permis.has(id)) return;
      const b = el('button', { type: 'button', className: 'mama-tool', 'data-tool': id, textContent: (NOMS[id] || id).split(' ')[0],
        'aria-label': NOMS[id] || id, 'aria-pressed': 'false' });
      b.addEventListener('click', id === 'bulle' ? ouvrierBoite : () => ACTIONS[id]?.()); nodes.push(b);
    });
    zone.replaceChildren(...nodes);
    const verrou = byId('lock') && !byId('lock').hidden;
    zone.hidden = verrou || document.body.classList.contains('epaule') || !nodes.length;
    if (r.yeux === 'jamais') { effacerCible(); indexYeux = -1; }
  }

  /* ---------- invitation anti-blocage rare et désactivable ---------- */
  let derniereInvitation = 0, minuteurCompagnon = 0;
  function invitation(force) {
    const r = M.reglages(); if (!outilVisible('compagnon') || document.body.classList.contains('epaule')) return;
    const maintenant = Date.now(); if (!force && maintenant - derniereInvitation < 300000) return;
    derniereInvitation = maintenant;
    feuille('👋 Un petit coup de main ?', el('p', { textContent: 'Tu veux qu’on regarde ensemble la prochaine chose à toucher ?' }),
      button('👁 Oui, montre-moi', 'primary', () => { byId('mama-sheet')?.remove(); indexYeux = -1; yeux(); }),
      button('👋 Laisse-moi tranquille', 'ghost', () => byId('mama-sheet')?.remove()));
  }
  function relancerCompagnon() {
    clearTimeout(minuteurCompagnon);
    if (outilVisible('compagnon') && !document.hidden) minuteurCompagnon = setTimeout(() => invitation(false), 90000);
  }

  function init() {
    instrumenterFetch(); renderFlottants(); relancerCompagnon();
    document.addEventListener('mama-render', renderFlottants);
    document.addEventListener('mama-open-tools', ouvrierBoite);
    document.addEventListener('click', e => {
      relancerCompagnon();
      if (parcours && !e.target.closest('#mama-guide-bar,#mama-flottants,#mama-sheet')) {
        const cible = parcours.liste[parcours.i], vueAvant = vueActive().id;
        if (cible && (cible === e.target || cible.contains(e.target))) setTimeout(() => { if (parcours && vueActive().id === vueAvant) avancParcours(); }, 350);
      }
    }, true);
    let avant = vueActive().id, minuteur = 0;
    new MutationObserver(() => {
      const maintenant = vueActive().id; if (maintenant === avant) return; avant = maintenant;
      clearTimeout(minuteur); minuteur = setTimeout(() => {
        effacerCible(); indexYeux = -1;
        if (parcours) {
          const liste = cibles();
          if (liste.length) { parcours = { liste, i: 0, app: appDeVue(vueActive()) }; barreParcours(); montrerCible(liste[0], false); }
          else finParcours();
        }
        if (M.reglages().yeux === 'toujours') { const liste = cibles(); if (liste.length) montrerCible(liste[0], false); }
        renderFlottants(); relancerCompagnon();
      }, 120);
    }).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('online', renderFlottants); addEventListener('offline', renderFlottants);
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
  window.ASSISTANCE = { yeux, lireEcran, demarrerParcours, finParcours, aiLocal, cibles, renderFlottants, blocsEcran };
})();
