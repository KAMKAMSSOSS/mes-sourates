'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../mama-core.js');

const APPS = ['coran', 'francais', 'anglais', 'arabe', 'bouger', 'kine', 'audios', 'argent', 'verres-eau', 'tajwid'].map(id => ({ id }));

test('Top 3 : ordre admin conservé, trois applis uniques et complément automatique', () => {
  assert.deepEqual(C.normaliserTop3(['anglais', 'coran', 'francais'], APPS), ['anglais', 'coran', 'francais']);
  assert.deepEqual(C.normaliserTop3(['anglais', 'anglais', 'inconnue'], APPS, ['arabe', 'bouger']), ['anglais', 'arabe', 'bouger']);
  assert.equal(C.normaliserTop3([], APPS).length, 3);
});

test('Dock : au moins 3 et au maximum 5 applis rapides', () => {
  const d = C.normaliserDock(['argent'], APPS);
  assert.equal(d.length, 3);
  assert.equal(d[0], 'argent');
  assert.equal(new Set(d).size, d.length);
  assert.deepEqual(C.normaliserDock(['argent'], []), []);
  const long = C.normaliserDock(['argent', 'audios', 'verres-eau', 'coran', 'francais', 'anglais', 'arabe'], APPS);
  assert.equal(long.length, 5);
});

test('Jauges : visibilité, objectifs et ordre sont réglables sans modifier les défauts', () => {
  const j = C.normaliserJauges({ afficher: true, ordre: ['mots', 'eau'], items: [{ id: 'eau', visible: false, objectif: 8 }, { id: 'mots', visible: true, objectif: 12 }] });
  assert.equal(j.items[0].id, 'mots');
  assert.equal(j.items[1].id, 'eau');
  assert.equal(j.items[1].objectif, 8);
  assert.equal(j.items[1].visible, false);
  assert.equal(j.items.find(x => x.id === 'mouvement').visible, true);
  assert.equal(C.JAUGE_DEF.find(x => x.id === 'eau').objectif, 6);
});

test('Outils : Calme restreint, nouveau outil reste caché et Complet ne l’active pas silencieusement', () => {
  const calme = C.appliquerPreset('calme');
  assert.equal(calme.visible.focus, true);
  assert.equal(calme.visible.calculatrice, false);
  assert.equal(calme.visible.brouillon, false);
  assert.equal(calme.max, 3);
  const complet = C.appliquerPreset('complet');
  assert.equal(complet.visible.calculatrice, false);
  assert.equal(complet.visible.brouillon, false);
  assert.equal(complet.visible.dire, true);
});

test('Réglages complets : valeurs invalides ramenées à des choix sûrs', () => {
  const r = C.normaliserReglages({ top3: ['coran'], dock: ['argent'], yeux: 'invalid', eau: { objectif: 999, volume: -2 }, outils: { preset: 'normal', max: 99 } }, APPS);
  assert.equal(r.top3.length, 3);
  assert.equal(r.dock.length, 3);
  assert.equal(r.yeux, 'libre');
  assert.deepEqual(r.eau, { objectif: 20, volume: 5 });
  assert.equal(r.outils.max, 6);
});

test('Eau : migration additive de sour-verres et conservation de l’historique', () => {
  const avant = { '2026-12-17': 4, '2026-12-18': 6 };
  const r = C.ajouterEau(avant, { date: '2026-12-19', n: 2 }, '2026-12-19', 1);
  assert.deepEqual(r.courant, { date: '2026-12-19', n: 3 });
  assert.equal(r.historique['2026-12-17'], 4);
  assert.equal(r.historique['2026-12-18'], 6);
  assert.equal(r.historique['2026-12-19'], 3);
  assert.deepEqual(avant, { '2026-12-17': 4, '2026-12-18': 6 });
  const zero = C.ajouterEau(r.historique, r.courant, '2026-12-19', -99);
  assert.equal(zero.courant.n, 0);
  assert.equal(zero.historique['2026-12-18'], 6);
});

test('Eau : 6 verres de 25 cl = une bouteille de 1,5 L, graphique 7 jours et série sans punition', () => {
  const h = { '2026-12-17': 6, '2026-12-18': 6, '2026-12-19': 6 };
  const r = C.resumeEau(h, { date: '2026-12-19', n: 6 }, '2026-12-19', 6, 25);
  assert.equal(r.ml, 1500);
  assert.equal(r.bouteilles, 1);
  assert.equal(r.pourcentage, 100);
  assert.equal(r.serie, 3);
  assert.equal(r.jours.length, 7);
  assert.equal(r.jours[6].atteint, true);
  assert.equal(r.jours[0].n, 0);
  assert.equal(r.jours[0].atteint, false);
});

test('Jauges du jour : elles lisent les données existantes et ne comptent que la date locale demandée', () => {
  const t = new Date(2026, 11, 19, 12).getTime();
  const valeurs = C.valeurJauges({
    eauCourant: { date: '2026-12-19', n: 3 }, eauHistorique: {},
    evenements: [
      { t, type: 'verif', app: 'coran', n: 4, ref: '1:1:juste:copy:1' },
      { t, type: 'verif', app: 'coran', n: 2, ref: '1:2:pas juste' },
      { t, type: 'verif', app: 'francais', n: 1, ref: 'auto' },
      { t, type: 'reussit', app: 'asma-husna', n: 3, ref: 'nom:1' },
      { t, type: 'duree', app: 'francais', n: 600 },
      { t: t - 86400000, type: 'duree', app: 'francais', n: 6000 }
    ],
    sportDays: ['2026-12-19'], kineDays: [], epaule: { jours: { '2026-12-19': { fini: true } } }
  }, '2026-12-19', { eau: { objectif: 6, volume: 25 } });
  assert.equal(valeurs.eau, 3);
  assert.equal(valeurs.mots, 8);
  assert.equal(valeurs.versets, 1);
  assert.equal(valeurs.mouvement, 1);
  assert.equal(valeurs.minutes, 10);
  assert.equal(valeurs.seance, 1);
});

test('Accusés admin : appliqué, en attente et ancienne version sont distingués', () => {
  assert.equal(C.accusReception({ version: '2.1.0', instantane: { admin: { officiel: 24 } } }, 24, '2.1.0'), 'applique');
  assert.equal(C.accusReception({ version: '2.1.0', instantane: { admin: { officiel: 23 } } }, 24, '2.1.0'), 'attente');
  assert.equal(C.accusReception({ version: '2.0.21', instantane: { admin: { officiel: 24 } } }, 24, '2.1.0'), 'ancienne');
});
