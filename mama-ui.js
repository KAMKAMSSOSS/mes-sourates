/* MAMAPPS v2.1 — Accueil Top 3, dock, jauges du jour et réglages admin.
   Dépend de socle.js et mama-core.js. Aucun contenu pédagogique n'est dupliqué ici. */
(() => {
  const S = window.SOURATES, C = window.MamaCore;
  if (!S || !C) return;
  const LS = S.LS;
  const byId = id => document.getElementById(id);
  const el = (t, p, ...k) => { const e = document.createElement(t); Object.entries(p || {}).forEach(([key, value]) => { if (key === 'role' || key.startsWith('data-') || key.startsWith('aria-')) e.setAttribute(key, String(value)); else e[key] = value; }); e.append(...k.filter(x => x != null && x !== false)); return e };
  const clone = o => JSON.parse(JSON.stringify(o));
  const vueActive = () => document.querySelector('main .view.on')?.id || 'v-home';
  const toutesApps = () => S.apps().filter(a => !a.transversal);
  const appsInstallees = () => {
    const d = S.disposition(), valides = new Set(toutesApps().map(a => a.id));
    return d.installees.filter(id => valides.has(id) && !S.grisee(id));
  };
  let courant = null, apercu = false, minuteurJauges = 0, signature = '', publicationApps = null;

  document.head.append(el('style', { textContent: `
#mama-jauges{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 18px}
#mama-jauges .mj-titre{grid-column:1/-1;margin:0;font-size:26px;color:var(--lapis2)}
.mj-carte{background:var(--paper);border:2px solid var(--line);border-radius:18px;padding:12px 14px}
.mj-carte.pleine{border-color:var(--gold);background:#fff7df}
.mj-ligne{display:flex;align-items:center;gap:8px;font-size:20px;font-weight:700}.mj-ligne span:last-child{margin-left:auto;font-variant-numeric:tabular-nums}
.mj-barre{height:18px;background:var(--line);border-radius:12px;overflow:hidden;margin-top:9px}.mj-barre i{display:block;height:100%;background:var(--lapis);border-radius:12px;transition:width .35s}
.mj-carte.pleine .mj-barre i{background:var(--gold)}
#mama-top3{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:8px 0 14px}
.mama-top-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:180px;padding:22px 14px;border:3px solid var(--line);border-radius:26px;background:var(--paper);color:var(--ink);font:inherit;cursor:pointer;box-shadow:0 3px 0 var(--line);text-align:center}
.mama-top-card:first-child{grid-column:1/-1;min-height:230px;border-color:var(--gold);background:linear-gradient(145deg,#fffdf7,#fff3d4)}
.mama-top-card:active{transform:translateY(2px);box-shadow:none}.mama-top-card .mt-ico{font-size:72px;line-height:1.1}.mama-top-card .mt-nom{font-size:30px;font-weight:800;line-height:1.15;color:var(--lapis2)}
.mama-top-card:first-child .mt-ico{font-size:92px}.mama-top-card:first-child .mt-nom{font-size:38px}.mama-top-card .mt-rang{position:absolute;top:10px;left:14px;font-size:20px;font-weight:800;color:var(--gold)}
.mama-top-card .mt-meta{font-size:18px;color:var(--soft)}
#mama-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));z-index:10001;display:flex;gap:8px;align-items:end;justify-content:center;max-width:98vw;padding:8px 10px;border:2px solid rgba(255,255,255,.75);border-radius:24px;background:rgba(22,58,106,.94);box-shadow:0 5px 20px rgba(0,0,0,.35)}
#mama-dock[hidden]{display:none!important}.mama-dock-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:74px;min-height:74px;padding:5px 8px;border:0;border-radius:17px;background:#fff;color:var(--lapis2);font:inherit;cursor:pointer}.mama-dock-btn .md-ico{font-size:32px;line-height:1}.mama-dock-btn .md-nom{max-width:82px;font-size:13px;font-weight:700;line-height:1.1;overflow-wrap:anywhere}
body.mama-admin-on #mama-dock{bottom:82px}body.mama-dock-on main{padding-bottom:190px}
body.mama-apercu #admin-bandeau{display:none!important}
#mama-top3-vide{grid-column:1/-1;padding:18px;border:3px dashed var(--line);border-radius:20px;text-align:center;color:var(--soft)}
.mama-select{font:inherit;font-size:19px;min-height:56px;max-width:100%;border:2px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);padding:4px 8px}
body.mama-dock-on #au-fab{bottom:112px;left:12px;right:auto}
body.mama-dock-on #retour-fab{bottom:206px;left:12px;min-width:64px;width:64px;padding:0;font-size:0}
body.mama-dock-on #retour-fab::after{content:'←';font-size:28px}
body.mama-admin-on.mama-dock-on #au-fab{bottom:198px}
body.mama-admin-vue #au-fab,body.mama-admin-vue #retour-fab{display:none!important}
body.mama-modal #mama-dock,body.mama-modal #mama-flottants,body.mama-modal #mama-voyant,body.mama-modal #au-fab,body.mama-modal #retour-fab{display:none!important}
body.mama-home #mama-flottants,body.mama-home #au-fab{display:none!important}body.mama-home #v-home>h2+p.lead{display:none}
@media(max-width:600px){#mama-jauges{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#mama-jauges .mj-titre{font-size:22px}.mj-carte{padding:9px}.mj-ligne{font-size:16px}#mama-top3{grid-template-columns:1fr}.mama-top-card:first-child{grid-column:auto}.mama-top-card,.mama-top-card:first-child{min-height:160px;padding:14px 10px;gap:6px}.mama-top-card .mt-ico{font-size:56px}.mama-top-card:first-child .mt-ico{font-size:64px}.mama-top-card .mt-nom{font-size:25px}.mama-top-card:first-child .mt-nom{font-size:29px}.mama-top-card .mt-meta{font-size:16px}.mama-dock-btn{min-width:64px;min-height:68px}.mama-dock-btn .md-nom{max-width:68px;font-size:12px}}
@media(prefers-reduced-motion:reduce){.mj-barre i{transition:none}}
` }));

  function sourceReglages() {
    const source = Object.assign({}, LS.get('sour-mama-reglages', {}) || {});
    const cache = LS.get('sour-reglages', {})?.data || {};
    // Migration douce : un ancien objectifEau PC1 reste prioritaire tant que l'admin n'a pas choisi le nouveau réglage.
    if (!source.eau && cache.objectifEau) source.eau = { objectif: cache.objectifEau, volume: 25 };
    return source;
  }
  function reglages() {
    const d = S.disposition(), source = sourceReglages(), grises = S.grisees();
    const sig = JSON.stringify([d.installees, d.favoris, grises, source, publicationApps]);
    if (courant && sig === signature) return courant;
    signature = sig;
    courant = C.normaliserReglages(source, publicationApps || appsInstallees(), d.favoris || []);
    return courant;
  }
  function adminBase() { return clone(reglages()); }
  function appliquerOfficiel(o) {
    const base = reglages(), x = o || {};
    const src = Object.assign({}, base, {
      top3: Array.isArray(x.top3) ? x.top3 : base.top3,
      dock: Array.isArray(x.dock) ? x.dock : base.dock,
      jauges: x.jauges || base.jauges,
      outils: x.outils || base.outils,
      yeux: x.yeux || base.yeux,
      eau: x.eau || base.eau
    });
    const valides = new Set(toutesApps().map(a => a.id));
    const pub = x.applis && Array.isArray(x.applis.installees) ? x.applis.installees.filter(id => valides.has(id) && !S.grisee(id)) : appsInstallees();
    publicationApps = pub.slice(); // référence stable : l'affichage ne dérive plus vers un état local différent
    const prochain = C.normaliserReglages(src, publicationApps, x.applis?.favoris || S.disposition().favoris || []);
    const change = JSON.stringify(LS.get('sour-mama-reglages', null)) !== JSON.stringify(prochain);
    courant = prochain; signature = '';
    LS.set('sour-mama-reglages', courant); LS.set('sour-eau-reglage', courant.eau);
    if (change) renderAll(); // une sync identique ne bouge plus l'écran toutes les 30 s
    return courant;
  }
  const estTop3 = id => reglages().top3.includes(id);
  const protege = id => estTop3(id) && !S.adminActif;
  const nomApp = id => toutesApps().find(a => a.id === id)?.nom.fr || id;
  const iconeApp = id => toutesApps().find(a => a.id === id)?.icone || '📦';

  function donneesDuJour() {
    const gly = LS.get('sour-gly-courant', null);
    return {
      eauCourant: LS.get('sour-verres', {}), eauHistorique: LS.get('sour-eau-historique', {}),
      evenements: LS.get('sour-suivi', []),
      sportDays: LS.get('sport-prog', {}).days || [], kineDays: LS.get('kine-prog', {}).days || [],
      epaule: LS.get('sour-epaule', {}), repas: Number(LS.get('sour-repas-jour', 0)) || 0,
      glycemie: typeof gly === 'number' ? gly : null
    };
  }

  function peindreJauges() {
    let zone = byId('mama-jauges');
    const r = reglages();
    if (!zone) { zone = el('section', { id: 'mama-jauges' }); byId('tuiles')?.prepend(zone); }
    if (!r.jauges.afficher) { zone.hidden = true; zone.replaceChildren(); return; }
    zone.hidden = false;
    const date = C.dateLocale(new Date()), valeurs = C.valeurJauges(donneesDuJour(), date, r);
    const nodes = [el('h2', { className: 'mj-titre', textContent: '🌟 Mes objectifs du jour' })];
    const ancien = LS.get('sour-jauges-etat', { date: '', valeurs: {} });
    const nouveaux = {};
    r.jauges.items.forEach(j => {
      const valeur = Number(valeurs[j.id]) || 0;
      if (!j.visible || !C.jaugeAffichable(j.id, valeurs[j.id])) return;
      const objectif = j.id === 'eau' ? r.eau.objectif : j.objectif;
      const pourcentage = Math.max(0, Math.min(100, Math.round(100 * valeur / Math.max(1, objectif))));
      const pleine = valeur >= objectif;
      nouveaux[j.id] = valeur;
      const carte = el('div', { className: 'mj-carte' + (pleine ? ' pleine' : '') },
        el('div', { className: 'mj-ligne' }, el('span', { textContent: j.icone + ' ' + j.nom }), el('span', { textContent: valeur + ' / ' + objectif + (pleine ? ' ✓' : '') })),
        el('div', { className: 'mj-barre', role: 'progressbar', 'aria-label': j.nom, 'aria-valuemin': 0, 'aria-valuemax': objectif, 'aria-valuenow': Math.min(valeur, objectif) }, el('i', { style: 'width:' + pourcentage + '%' })));
      nodes.push(carte);
      if (pleine && ancien.date === date && (Number(ancien.valeurs?.[j.id]) || 0) < objectif) {
        setTimeout(() => window.VOIX?.say('Bravo ! ' + j.nom + ' : objectif atteint !', 'fr'), 250);
      }
    });
    LS.set('sour-jauges-etat', { date, valeurs: nouveaux });
    zone.replaceChildren(...nodes);
  }

  function peindreAccueil(conteneur) {
    const c = conteneur || byId('tuiles'); if (!c) return;
    const r = reglages();
    const nodes = [el('h2', { className: 'bcat', textContent: '🏠 Mes 3 activités' })];
    const grille = el('div', { id: 'mama-top3' });
    r.top3.forEach((id, i) => {
      const a = toutesApps().find(x => x.id === id); if (!a) return;
      const b = el('button', { type: 'button', className: 'mama-top-card', 'data-mama-top': id, 'aria-label': (i + 1) + '. ' + a.nom.fr });
      b.append(el('span', { className: 'mt-rang', textContent: '①②③'[i] || String(i + 1) }),
        el('span', { className: 'mt-ico', textContent: a.icone || '📦' }), el('span', { className: 'mt-nom', textContent: a.nom.fr }),
        el('span', { className: 'mt-meta', textContent: a.meta || 'Touchez pour commencer' }));
      if (S.grisee(id) && !S.adminActif) b.append(el('span', { className: 'gbadge', textContent: '🚧 À remplir' }));
      b.addEventListener('click', () => S.ouvrir(id)); grille.append(b);
    });
    if (!grille.children.length) grille.append(el('p', { id: 'mama-top3-vide', textContent: 'Kamel doit choisir les 3 activités dans le mode admin.' }));
    nodes.push(grille);
    const epaule = byId('ep-carte'); if (epaule) nodes.push(epaule); // la séance guidée reste visible, après les 3 priorités
    if (r.jauges.afficher) nodes.push(el('div', { id: 'mama-jauges' }));
    nodes.push(el('p', { className: 'lead', textContent: 'Les autres applis sont rangées dans la Bibliothèque 📚' }));
    c.replaceChildren(...nodes);
    peindreJauges();
    const vide = byId('tuiles-vide'); if (vide) vide.hidden = true;
    peindreDock();
  }

  function peindreDock() {
    let dock = byId('mama-dock');
    if (!dock) {
      dock = el('nav', { id: 'mama-dock', 'aria-label': 'Applis rapides' });
      document.body.append(dock);
    }
    const r = reglages();
    const ids = r.dock.filter(id => appsInstallees().includes(id) && (!S.grisee(id) || S.adminActif));
    dock.replaceChildren(...ids.map(id => {
      const b = el('button', { type: 'button', className: 'mama-dock-btn', 'data-dock-app': id, 'aria-label': 'Ouvrir ' + nomApp(id) },
        el('span', { className: 'md-ico', textContent: iconeApp(id) }), el('span', { className: 'md-nom', textContent: nomApp(id) }));
      b.addEventListener('click', () => S.ouvrir(id)); return b;
    }));
    if (vueActive() === 'v-home' && r.outils.visible.bulle) {
      const outils = el('button', { type: 'button', className: 'mama-dock-btn', 'data-dock-tools': '1', 'aria-label': 'Ouvrir la boîte à outils' },
        el('span', { className: 'md-ico', textContent: '🧰' }), el('span', { className: 'md-nom', textContent: 'Outils' }));
      outils.addEventListener('click', () => document.dispatchEvent(new CustomEvent('mama-open-tools'))); dock.append(outils);
    }
    document.body.classList.toggle('mama-dock-on', ids.length > 0);
    majDockVisible();
  }
  function majDockVisible() {
    const dock = byId('mama-dock'); if (!dock) return;
    const v = vueActive(), verrou = byId('lock') && !byId('lock').hidden;
    const cache = verrou || v === 'v-ex' || v === 'v-admin' || /^(sp|ki)-/.test(v) || document.body.classList.contains('epaule') || !dock.children.length;
    dock.hidden = cache;
    document.body.classList.toggle('mama-ecrire', v === 'v-ex');
    document.body.classList.toggle('mama-sport', /^(sp|ki)-/.test(v));
    document.body.classList.toggle('mama-admin-vue', v === 'v-admin');
    document.body.classList.toggle('mama-home', v === 'v-home');
  }

  function renderAll() {
    if (byId('tuiles')) peindreAccueil(byId('tuiles'));
    else { peindreDock(); peindreJauges(); }
    document.dispatchEvent(new CustomEvent('mama-render'));
  }
  function renderJaugesSoon() { clearTimeout(minuteurJauges); minuteurJauges = setTimeout(() => { peindreJauges(); document.dispatchEvent(new CustomEvent('mama-stats')); }, 60); }

  function selectApp(valeur, apps, changed) {
    const s = el('select', { className: 'mama-select', 'aria-label': 'Choisir une appli' });
    apps.forEach(a => s.append(el('option', { value: a.id, textContent: (a.icone || '📦') + ' ' + a.nom.fr, selected: a.id === valeur })));
    s.addEventListener('change', () => { changed(s.value); });
    return s;
  }
  function deplacer(liste, i, pas) { const j = i + pas; if (j >= 0 && j < liste.length) [liste[i], liste[j]] = [liste[j], liste[i]]; }

  /* L'admin.js fournit ses propres helpers : ainsi la publication automatique reste unique. */
  function adminRows(ctx) {
    const { brouillon: b, ligne, rond, el: E, changed } = ctx;
    const out = [], apps = toutesApps().filter(a => !(b.applis.retirees || []).includes(a.id));
    const nom = a => (a.icone || '📦') + ' ' + a.nom.fr;
    const parId = id => apps.find(a => a.id === id);
    const maj = fn => v => { fn(v); changed(); };

    out.push(E('h3', { textContent: '🏠 Accueil : les 3 grosses cartes (ordre et choix)' }));
    b.top3.forEach((id, i) => {
      const choix = selectApp(id, apps, maj(v => {
        const ancien = b.top3[i], double = b.top3.indexOf(v);
        b.top3[i] = v; if (double >= 0 && double !== i) b.top3[double] = ancien;
        if (!b.applis.installees.includes(v)) b.applis.installees.push(v);
      }));
      out.push(ligne('Carte ' + (i + 1), choix,
        rond('▲', false, () => deplacer(b.top3, i, -1), 'Monter'), rond('▼', false, () => deplacer(b.top3, i, 1), 'Descendre')));
    });
    out.push(E('p', { textContent: 'Ces 3 applis ne peuvent pas être désinstallées par votre mère. Toutes les autres restent dans la Bibliothèque.' }));

    out.push(E('h3', { textContent: '⚡ Dock du bas : 3 à 5 applis rapides' }));
    b.dock.forEach((id, i) => out.push(ligne('Rapide ' + (i + 1) + ' : ' + (parId(id) ? nom(parId(id)) : id),
      rond('▲', false, () => deplacer(b.dock, i, -1), 'Monter'), rond('▼', false, () => deplacer(b.dock, i, 1), 'Descendre'),
      ...(b.dock.length > 3 ? [rond('✕', false, () => { b.dock.splice(i, 1); }, 'Retirer du dock')] : []))));
    if (b.dock.length < 5) apps.filter(a => !b.dock.includes(a.id) && appsInstallees().includes(a.id)).forEach(a => {
      out.push(ligne('➕ ' + nom(a), rond('Ajouter', false, () => { if (b.dock.length < 5) { b.dock.push(a.id); if (!b.applis.installees.includes(a.id)) b.applis.installees.push(a.id); } }, 'Ajouter au dock')));
    });

    out.push(E('h3', { textContent: '🌟 Jauges sur l’accueil' }));
    out.push(ligne('Afficher la barre des objectifs', rond(b.jauges.afficher ? 'Oui' : 'Non', b.jauges.afficher, () => { b.jauges.afficher = !b.jauges.afficher; })));
    b.jauges.items.forEach((j, i) => {
      const pas = j.id === 'minutes' ? 5 : 1;
      out.push(ligne(j.icone + ' ' + j.nom + ' : ' + j.objectif,
        rond(j.visible ? 'Visible' : 'Cachée', j.visible, () => { j.visible = !j.visible; }),
        rond('−', false, () => { j.objectif = Math.max(1, j.objectif - pas); }, 'Objectif moins'),
        rond('+', false, () => { j.objectif = Math.min(999, j.objectif + pas); }, 'Objectif plus'),
        rond('▲', false, () => { deplacer(b.jauges.items, i, -1); b.jauges.ordre = b.jauges.items.map(x => x.id); }, 'Monter'),
        rond('▼', false, () => { deplacer(b.jauges.items, i, 1); b.jauges.ordre = b.jauges.items.map(x => x.id); }, 'Descendre')));
    });
    out.push(E('h3', { textContent: '💧 Objectif d’eau indicatif' }));
    out.push(ligne('Verres par jour', ...[4, 6, 8].map(n => rond(String(n), b.eau.objectif === n, () => { b.eau.objectif = n; const j = b.jauges.items.find(x => x.id === 'eau'); if (j) j.objectif = n; }))));
    out.push(ligne('Taille d’un verre', ...[20, 25, 30, 50].map(n => rond(n + ' cl', b.eau.volume === n, () => { b.eau.volume = n; }))));
    out.push(E('p', { textContent: 'Valeur indicative, pas une prescription médicale. Pour votre mère, faites valider l’objectif par son médecin si nécessaire.' }));

    out.push(E('h3', { textContent: '🧰 Outils et charge visuelle' }));
    out.push(ligne('Préréglage', ...['calme', 'normal', 'complet'].map(p => rond(p[0].toUpperCase() + p.slice(1), b.outils.preset === p, () => { b.outils = C.appliquerPreset(p, b.outils.max); }))));
    out.push(ligne('Maximum d’éléments flottants', ...[2, 3, 4, 5, 6].map(n => rond(String(n), b.outils.max === n, () => { b.outils.max = n; }))));
    C.OUTIL_DEF.forEach(([id, nomOutil]) => out.push(ligne(nomOutil,
      rond(b.outils.visible[id] ? 'Visible' : 'Caché', b.outils.visible[id], () => { b.outils.visible[id] = !b.outils.visible[id]; }))));
    out.push(ligne('Mode Yeux', ...[['libre', 'Sur demande'], ['toujours', 'Toujours allumé'], ['jamais', 'Jamais']].map(([v, t]) => rond(t, b.yeux === v, () => { b.yeux = v; }))));
    return out;
  }

  function apercuMaman() {
    apercu = !apercu;
    document.body.classList.toggle('mama-apercu', apercu);
    S.adminActif = apercu ? false : !(byId('admin-bandeau')?.hidden ?? true);
    renderAll();
    return apercu;
  }

  function init() {
    reglages();
    const stats = S.services.stats;
    S.services.stats = function () { const r = stats.apply(this, arguments); renderJaugesSoon(); return r; };
    new MutationObserver(majDockVisible).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    const majModale = () => document.body.classList.toggle('mama-modal', !!document.querySelector('#bfiche,#mama-sheet,.voile,#au-rec,#micro-voile'));
    new MutationObserver(majModale).observe(document.body, { childList: true }); majModale();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { peindreJauges(); majDockVisible(); } });
    setInterval(() => { if (!document.hidden) peindreJauges(); }, 30000);
    renderAll();
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);

  window.MAMA = { core: C, reglages, adminBase, appliquerOfficiel, adminRows, peindreAccueil, peindreDock, peindreJauges,
    renderAll, estTop3, protege, apercuMaman, apercu: () => apercu, majDockVisible, nomApp };
})();
