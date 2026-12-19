/* MAMAPPS v2.1 — règles pures, partagées par l'interface et les tests Node.
   Aucune donnée n'est effacée : les migrations sont additives et les listes sont bornées seulement côté interface. */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  if (root) root.MamaCore = C;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOP3_DEF = ['francais', 'coran', 'anglais'];
  const DOCK_DEF = ['argent', 'verres-eau', 'audios'];
  const JAUGE_DEF = [
    { id: 'eau', nom: 'Verres d’eau', icone: '💧', objectif: 6, unite: 'verres', visible: true },
    { id: 'mots', nom: 'Mots réussis', icone: '⭐', objectif: 10, unite: 'mots', visible: true },
    { id: 'mouvement', nom: 'Mouvement', icone: '🌿', objectif: 1, unite: 'séance', visible: true },
    { id: 'seance', nom: 'Séance du jour', icone: '🎯', objectif: 1, unite: 'séance', visible: true },
    { id: 'versets', nom: 'Versets réussis', icone: '📖', objectif: 3, unite: 'versets', visible: false },
    { id: 'minutes', nom: 'Minutes d’étude', icone: '⏱️', objectif: 15, unite: 'min', visible: false },
    { id: 'repas', nom: 'Repas noter', icone: '🍲', objectif: 3, unite: 'repas', visible: false },
    { id: 'glycemie', nom: 'Glycémie suivie', icone: '🩸', objectif: 1, unite: 'mesure', visible: false }
  ];
  const OUTIL_DEF = [
    ['bulle', '🧰 Boîte à outils'], ['yeux', '👁 Mode Yeux'], ['lecture', '🔊 Lire l’écran'],
    ['parcours', '🎯 Sur l’épaule dans l’appli'], ['voyant', '🔎 Voyant IA honnête'],
    ['dire', '🎙 Dire à Kamel'], ['contester', '🤔 C’est juste / je conteste'],
    ['focus', '🎯 Je me concentre'], ['petite', '🐢 Petite forme'], ['reseau', '🛡️ Pastille réseau'],
    ['journal', '📜 Journal (Kamel)'], ['calculatrice', '🧮 Calculatrice simple'],
    ['brouillon', '✍️ Brouillon libre'], ['compagnon', '👋 Aide anti-blocage']
  ];
  const PRESETS = {
    calme: { bulle: true, yeux: true, lecture: true, parcours: false, voyant: true, dire: false, contester: false, focus: true, petite: false, reseau: false, journal: false, calculatrice: false, brouillon: false, compagnon: false },
    normal: { bulle: true, yeux: true, lecture: true, parcours: true, voyant: true, dire: false, contester: true, focus: false, petite: false, reseau: true, journal: false, calculatrice: false, brouillon: false, compagnon: false },
    complet: { bulle: true, yeux: true, lecture: true, parcours: true, voyant: true, dire: true, contester: true, focus: true, petite: true, reseau: true, journal: true, calculatrice: false, brouillon: false, compagnon: true }
  };

  const clamp = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
  const entier = (v, a, b, d) => Math.round(clamp(v, a, b, d));
  const ids = apps => (Array.isArray(apps) ? apps : []).map(a => typeof a === 'string' ? a : a && a.id).filter(x => typeof x === 'string' && x);
  function uniques(liste, valides) {
    const ok = new Set(valides || []), out = [];
    (Array.isArray(liste) ? liste : []).forEach(x => { if (ok.has(x) && !out.includes(x)) out.push(x); });
    return out;
  }
  function complete(liste, valides, defaut, max, min) {
    const out = uniques(liste, valides);
    [...(defaut || []), ...(valides || [])].forEach(x => { if (out.length < max && valides.includes(x) && !out.includes(x)) out.push(x); });
    return out.slice(0, Math.max(min || 0, max));
  }
  function normaliserTop3(valeur, apps, secours) {
    const valides = ids(apps);
    return complete(uniques(Array.isArray(valeur) ? valeur : TOP3_DEF, valides), valides, [...(secours || []), ...TOP3_DEF], 3, Math.min(3, valides.length));
  }
  function normaliserDock(valeur, apps) {
    const valides = ids(apps);
    const out = uniques(Array.isArray(valeur) ? valeur : DOCK_DEF, valides).slice(0, 5);
    const minimum = Math.min(3, valides.length);
    [...DOCK_DEF, ...valides].forEach(x => { if (out.length < minimum && valides.includes(x) && !out.includes(x)) out.push(x); });
    return out;
  }
  function normaliserJauges(valeur) {
    const src = valeur && typeof valeur === 'object' ? valeur : {};
    const parId = {};
    (Array.isArray(src.items) ? src.items : []).forEach(x => { if (x && typeof x.id === 'string') parId[x.id] = x; });
    const items = JAUGE_DEF.map(d => {
      const x = parId[d.id] || {};
      return Object.assign({}, d, {
        visible: typeof x.visible === 'boolean' ? x.visible : d.visible,
        objectif: entier(x.objectif, 1, 999, d.objectif)
      });
    });
    const ordre = uniques(src.ordre, items.map(x => x.id));
    items.forEach(x => { if (!ordre.includes(x.id)) ordre.push(x.id); });
    items.sort((a, b) => ordre.indexOf(a.id) - ordre.indexOf(b.id));
    return { afficher: src.afficher !== false, ordre, items };
  }
  function normaliserOutils(valeur) {
    const src = valeur && typeof valeur === 'object' ? valeur : {};
    const preset = ['calme', 'normal', 'complet'].includes(src.preset) ? src.preset : 'normal';
    const def = PRESETS[preset], visible = src.visible && typeof src.visible === 'object' ? src.visible : {};
    const v = {};
    OUTIL_DEF.forEach(([id]) => { v[id] = typeof visible[id] === 'boolean' ? visible[id] : !!def[id]; });
    return { preset, max: entier(src.max, 1, 6, 3), visible: v };
  }
  function appliquerPreset(preset, max) {
    const p = ['calme', 'normal', 'complet'].includes(preset) ? preset : 'normal';
    return normaliserOutils({ preset: p, max: max || (p === 'complet' ? 6 : 3), visible: PRESETS[p] });
  }
  function normaliserEau(valeur) {
    const x = valeur && typeof valeur === 'object' ? valeur : {};
    return { objectif: entier(x.objectif, 1, 20, 6), volume: entier(x.volume, 5, 100, 25) };
  }
  function normaliserReglages(valeur, apps, secours) {
    const x = valeur && typeof valeur === 'object' ? valeur : {};
    const top3 = normaliserTop3(x.top3, apps, secours);
    return {
      top3,
      dock: normaliserDock(x.dock, apps),
      jauges: normaliserJauges(x.jauges),
      outils: normaliserOutils(x.outils),
      yeux: ['libre', 'toujours', 'jamais'].includes(x.yeux) ? x.yeux : 'libre',
      eau: normaliserEau(x.eau)
    };
  }

  function dateLocale(d) {
    const x = d instanceof Date ? d : new Date(d);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function decalerDate(date, jours) {
    const [a, m, j] = String(date).split('-').map(Number);
    const d = new Date(a, (m || 1) - 1, j || 1, 12);
    d.setDate(d.getDate() + jours);
    return dateLocale(d);
  }
  function migrerEau(courant, historique) {
    const h = Object.assign({}, historique && typeof historique === 'object' ? (historique.jours || historique) : {});
    if (courant && typeof courant.date === 'string' && Number.isFinite(Number(courant.n))) {
      const n = Math.max(0, Math.round(Number(courant.n)));
      h[courant.date] = Math.max(Number(h[courant.date]) || 0, n);
    }
    Object.keys(h).forEach(k => { h[k] = Math.max(0, Math.round(Number(h[k]) || 0)); });
    return h;
  }
  function ajouterEau(historique, courant, date, delta) {
    const h = migrerEau(courant, historique);
    const n = Math.max(0, Math.min(99, (Number(h[date]) || 0) + Math.round(Number(delta) || 0)));
    h[date] = n;
    return { courant: { date, n }, historique: h };
  }
  function resumeEau(historique, courant, date, objectif, volume) {
    const h = migrerEau(courant, historique), obj = entier(objectif, 1, 20, 6), vol = entier(volume, 5, 100, 25);
    const jours = Array.from({ length: 7 }, (_, i) => {
      const d = decalerDate(date, i - 6), n = Number(h[d]) || 0;
      return { date: d, n, objectif: obj, atteint: n >= obj };
    });
    let serie = 0, curseur = (Number(h[date]) || 0) >= obj ? date : decalerDate(date, -1);
    while ((Number(h[curseur]) || 0) >= obj && serie < 3700) { serie++; curseur = decalerDate(curseur, -1); }
    const n = Number(h[date]) || 0, ml = n * vol * 10; // volume saisi en centilitres : 25 cl = 250 ml
    return { date, n, objectif: obj, volume: vol, ml, bouteilles: ml / 1500, pourcentage: Math.min(100, Math.round(100 * n / obj)), serie, jours, historique: h };
  }

  function valeurJauges(donnees, date, reglages) {
    const d = donnees || {}, evenements = (Array.isArray(d.evenements) ? d.evenements : []).filter(e => e && dateLocale(e.t) === date);
    const eauCfg = normaliserEau(reglages && reglages.eau);
    const eau = resumeEau(d.eauHistorique, d.eauCourant, date, eauCfg.objectif, eauCfg.volume);
    const justes = evenements.filter(e => (e.type === 'verif' && (String(e.ref || '').includes(':juste') || e.ref === 'auto')) || e.type === 'reussit');
    const sport = (d.sportDays || []).includes(date), kine = (d.kineDays || []).includes(date);
    return {
      eau: eau.n,
      mots: justes.reduce((n, e) => n + (Number(e.n) > 0 ? Number(e.n) : 1), 0),
      versets: justes.filter(e => e.type === 'verif' && e.app === 'coran').length,
      mouvement: sport || kine ? 1 : 0,
      minutes: Math.round(evenements.filter(e => e.type === 'duree').reduce((n, e) => n + (Number(e.n) || 0), 0) / 60),
      seance: d.epaule && d.epaule.jours && d.epaule.jours[date] && d.epaule.jours[date].fini ? 1 : 0,
      repas: Math.max(0, Number(d.repas) || 0),
      glycemie: d.glycemie == null ? null : Number(d.glycemie)
    };
  }
  function jaugeAffichable(id, valeur) {
    if (['eau', 'mots', 'mouvement', 'seance', 'versets', 'minutes'].includes(id)) return true;
    return valeur != null && Number.isFinite(Number(valeur)) && Number(valeur) > 0;
  }

  function accusReception(appareil, versionOfficielle, versionApp) {
    const a = appareil || {}, inst = a.instantane || {}, admin = inst.admin || {};
    const recu = Number(admin.officiel ?? inst.officiel ?? 0);
    if (versionApp && a.version && a.version !== versionApp) return 'ancienne';
    if (recu === Number(versionOfficielle)) return 'applique';
    return 'attente';
  }

  return {
    TOP3_DEF, DOCK_DEF, JAUGE_DEF, OUTIL_DEF, PRESETS,
    normaliserTop3, normaliserDock, normaliserJauges, normaliserOutils, appliquerPreset,
    normaliserEau, normaliserReglages, dateLocale, decalerDate,
    migrerEau, ajouterEau, resumeEau, valeurJauges, jaugeAffichable, accusReception
  };
});
