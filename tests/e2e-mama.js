/* E2E MAMAPPS v2.1 — Playwright + faux service /suivi, aucune donnée réelle modifiée.
   Exécution : PLAYWRIGHT_BROWSERS_PATH=E:\Tools\pw-browsers NODE_PATH=E:\Tools\orbit-shots\node_modules node tests/e2e-mama.js
   Le serveur de test doit servir la racine du worktree sur http://127.0.0.1:8775. */
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs');
const BASE = process.env.MAMA_BASE || 'http://127.0.0.1:8775';
const OUT = process.env.MAMA_SHOTS || 'E:\\Tools\\orbit-shots\\mama-v21';
const results = [];
const check = (nom, cond, extra) => { results.push((cond ? 'PASS ' : 'FAIL ') + nom + (extra ? ' :: ' + extra : '')); };
const localDate = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const TODAY = localDate(), YESTERDAY = localDate(new Date(Date.now() - 86400000));
const IDS = ['coran', 'francais', 'anglais', 'arabe', 'bouger', 'kine', 'audios', 'argent', 'verres-eau', 'tajwid'];
const LOCKH = '0bb1351821dd498a7a396a1c36ca1d4d2fbcb0732400627bd18d66734bae5e7c';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ignoreHTTPSErrors: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 500)));

  let official = {
    version: 23, date: Date.now(),
    applis: { v: 1, installees: [...IDS], favoris: [...IDS], etoiles: [], retirees: [] },
    taille: 2, verrou: false, zoom: 100, vitesse: 1, masques: [], epaule: { min: 15, sans: [] },
    ecriture: { eng: 'google', finger: false },
    sport: { vitesse: 1.8, ampl: 1.3, style: 'dyn', rebond: 0, repos: 0, demo: 0, tenue: .4, reps: 4, voix: 'courte', rappels: false, respecter: false },
    grisees: ['prieres', 'histoires-prophetes'], top3: ['francais', 'coran', 'anglais'], dock: ['argent', 'verres-eau', 'audios'],
    yeux: 'libre', eau: { objectif: 6, volume: 25 }
  };
  let dernierEnvoi = null;
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body) });

  await page.route('**/suivi/officiel*', async route => {
    const req = route.request();
    if (req.method() === 'POST') {
      const body = req.postDataJSON() || {};
      if (body.officiel) official = Object.assign({}, body.officiel, { version: official.version + 1, date: Date.now() });
      return json(route, { ok: true, officiel: official });
    }
    return json(route, official);
  });
  await page.route('**/suivi/evenements*', async route => {
    dernierEnvoi = route.request().postDataJSON() || {};
    return json(route, { ok: true, nom: 'Tablette test', recus: 0 });
  });
  await page.route('**/suivi/stats*', async route => {
    const a = dernierEnvoi ? [{ id: dernierEnvoi.appareil?.id || 'test', nom: 'Tablette test', type: 'Test', vu: Date.now(),
      version: dernierEnvoi.version || '', instantane: dernierEnvoi.instantane || {}, evenements: dernierEnvoi.evenements || [] }] : [];
    return json(route, { appareils: a });
  });
  await page.route('**/suivi/reglages*', route => json(route, { objectifEau: 6 }));
  await page.route('**/gemini/etat*', route => json(route, {}, 404));
  await page.route('https://inputtools.google.com/**', route => json(route, ['SUCCESS', [[['ok']]]]));
  await page.route('https://generativelanguage.googleapis.com/**', route => json(route, { candidates: [{ content: { parts: [{ text: 'ok' }] } }] }));
  await page.route('**/gemini/v1beta/**', route => json(route, { candidates: [{ content: { parts: [{ text: 'ok' }] } }] }));

  await page.addInitScript(({ lock, ids, today, yesterday }) => {
    localStorage.setItem('sour-ok', JSON.stringify(lock));
    localStorage.setItem('sour-apps', JSON.stringify({ v: 1, installees: ids, favoris: ids, etoiles: [], retirees: [] }));
    localStorage.setItem('sour-verres', JSON.stringify({ date: today, n: 2 }));
    localStorage.setItem('sour-eau-historique', JSON.stringify({ [yesterday]: 6 }));
    localStorage.setItem('sour-suivi', JSON.stringify([{ t: Date.now(), appareil: 'test', app: 'coran', type: 'verif', n: 4, ref: '1:1:juste:copy:1' }]));
    localStorage.setItem('sour-epaule', JSON.stringify({ jours: {}, revoir: {}, acquis: {}, courant: null }));
  }, { lock: LOCKH, ids: IDS, today: TODAY, yesterday: YESTERDAY });

  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('.mama-top-card', { timeout: 15000 });
  await page.waitForTimeout(800);

  check('Version 2.1.0 affichée', (await page.locator('#ver').textContent()).trim() === '2.1.0');
  check('Accueil : exactement 3 grosses cartes', await page.locator('.mama-top-card').count() === 3);
  check('Ordre Top 3 publié respecté', JSON.stringify(await page.locator('.mama-top-card').evaluateAll(xs => xs.map(x => x.dataset.mamaTop))) === JSON.stringify(official.top3));
  check('Dock visible avec 3 à 5 applis', await page.locator('#mama-dock').isVisible() && await page.locator('.mama-dock-btn').count() >= 3 && await page.locator('.mama-dock-btn').count() <= 5);
  check('Jauges du jour visibles', await page.locator('#mama-jauges .mj-carte').count() >= 4);
  await page.screenshot({ path: OUT + '\\01-accueil.png', fullPage: false });
  await page.evaluate(() => { const r = window.MAMA.reglages(); r.outils.max = 2; localStorage.setItem('sour-mama-reglages', JSON.stringify(r)); window.MAMA.renderAll(); });
  await page.locator('[data-dock-tools]').click();
  check('Dock Outils : fonctionne même avec un plafond de 2 flottants', await page.locator('#mama-sheet').isVisible());
  await page.locator('#mama-sheet button').filter({ hasText: 'Fermer' }).click();
  await page.evaluate(() => { const r = window.MAMA.reglages(); r.outils.max = 3; localStorage.setItem('sour-mama-reglages', JSON.stringify(r)); window.MAMA.renderAll(); });

  await page.click('#go-biblio');
  await page.waitForSelector('#v-biblio.on');
  check('Top 3 absent de la Bibliothèque', await page.locator('#biblio-liste [data-app="francais"]').count() === 0);
  check('Autre appli présente dans la Bibliothèque', await page.locator('#biblio-liste [data-app="arabe"]').count() === 1);
  const grise = page.locator('#biblio-liste [data-app="prieres"] [data-action="grisee"]');
  check('Appli grisée visible mais non installable', await grise.count() === 1 && await grise.isDisabled());

  await page.locator('#biblio-liste [data-app="invocations"] [data-action="installer"]').click();
  await page.waitForTimeout(350);
  let installees = await page.evaluate(() => JSON.parse(localStorage.getItem('sour-apps')).installees);
  check('Installation Play Store d’une appli normale', installees.includes('invocations'));
  check('Installation ne change pas le Top 3', await page.locator('.mama-top-card').count() === 3);
  await page.evaluate(() => localStorage.setItem('sour-test-conserve', JSON.stringify('gardé')));
  await page.locator('#biblio-liste [data-app="invocations"] .btile-haut').click();
  check('Modale : les flottants n’interceptent plus les clics', await page.evaluate(() => document.body.classList.contains('mama-modal')));
  await page.locator('#bfiche [data-action="desinstaller"]').click();
  await page.waitForTimeout(250);
  installees = await page.evaluate(() => JSON.parse(localStorage.getItem('sour-apps')).installees);
  check('Désinstallation sans perte de données', !installees.includes('invocations') && await page.evaluate(() => JSON.parse(localStorage.getItem('sour-test-conserve'))) === 'gardé');
  const protection = await page.evaluate(async () => ({ ok: await window.SOURATES.desinstaller('francais'), state: JSON.parse(localStorage.getItem('sour-apps')).installees }));
  check('Carte Top 3 protégée contre la désinstallation', protection.ok === false && protection.state.includes('francais'));
  const verrou = await page.evaluate(async () => { localStorage.setItem('sour-verrou', 'true'); const ok = await window.SOURATES.installer('invocations'); localStorage.setItem('sour-verrou', 'false'); return ok; });
  check('Verrou admin : action bloquée sans suppression différée', verrou === false);

  await page.click('#home');
  await page.waitForSelector('#v-home.on');
  await page.locator('[data-dock-app="verres-eau"]').click();
  await page.waitForSelector('#v-app-verres-eau.on');
  check('Eau : compteur initial migré', (await page.locator('#v-app-verres-eau').innerText()).includes('2 verres sur 6'));
  await page.locator('[data-guide="eau-plus"]').click();
  await page.waitForTimeout(250);
  const eau = await page.evaluate(() => ({ courant: JSON.parse(localStorage.getItem('sour-verres')), historique: JSON.parse(localStorage.getItem('sour-eau-historique')) }));
  check('Eau : +1 verre et historique additif', eau.courant.n === 3 && eau.historique[TODAY] === 3 && eau.historique[YESTERDAY] === 6);
  check('Eau : graphique 7 jours et équivalence ml', await page.locator('#v-app-verres-eau [aria-label="Graphique des 7 derniers jours"] > div').count() === 7 && (await page.locator('#v-app-verres-eau').innerText()).includes('750 ml'));
  check('Eau : aucune prescription médicale inventée', !(await page.locator('#v-app-verres-eau').innerText()).includes('fixé par le médecin'));
  await page.waitForTimeout(3200); // laisse disparaître les bulles temporaires pour une capture lisible
  await page.screenshot({ path: OUT + '\\02-eau.png', fullPage: false });

  await page.locator('[data-tool="yeux"]').click();
  const yeuxCount = await page.locator('.mama-yeux-cible').count();
  check('Yeux : une seule cible surlignée', yeuxCount === 1, 'cibles=' + yeuxCount + ' vue=' + await page.evaluate(() => document.querySelector('main .view.on')?.id));
  await page.locator('[data-tool="bulle"]').click();
  await page.locator('#mama-sheet button').filter({ hasText: 'Sur l’épaule dans l’appli' }).click();
  await page.waitForSelector('#mama-guide-bar');
  check('Sur l’épaule : barre de progression dans l’appli', (await page.locator('#mama-guide-bar').innerText()).includes('Étape 1 sur'));
  await page.locator('#mama-guide-bar button').filter({ hasText: 'Suite' }).click();
  check('Sur l’épaule : bouton Suite fiable', (await page.locator('#mama-guide-bar').innerText()).includes('Étape 2 sur') || (await page.locator('#mama-guide-bar').count()) === 0);
  await page.evaluate(() => window.ASSISTANCE.finParcours());

  await page.evaluate(() => {
    window.__spoken = [];
    window.VOIX.say = (t, l, o) => { window.__spoken.push(t); if (o && o.onend) setTimeout(o.onend, 0); };
    window.VOIX.stop = () => {};
  });
  await page.locator('[data-tool="lecture"]').click();
  await page.waitForTimeout(500);
  check('Lecture écran : textes visibles lus', await page.evaluate(() => window.__spoken.length > 0 && window.__spoken.join(' ').includes('verres')));

  await page.evaluate(() => fetch('https://inputtools.google.com/request?ime=handwriting', { method: 'POST' }));
  await page.waitForTimeout(150);
  check('Voyant IA : vrai appel Google écriture visible', (await page.locator('#mama-voyant').innerText()).includes('Google écriture'));
  await page.evaluate(() => fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', { method: 'POST', headers: { 'x-goog-api-key': 'relais-pc1' } }));
  await page.waitForTimeout(200);
  const voyant = await page.locator('#mama-voyant').innerText();
  check('Voyant IA : relais PC1 distingué sans inventer le modèle', voyant.includes('Gemini via PC1') && voyant.includes('modèle réel non visible'), voyant);

  await page.evaluate(() => { const r = window.MAMA.reglages(); r.outils.visible.focus = true; r.outils.max = 6; localStorage.setItem('sour-mama-reglages', JSON.stringify(r)); window.MAMA.renderAll(); });
  await page.locator('[data-tool="focus"]').click();
  check('Focus : activation et bouton de sortie visible', await page.evaluate(() => document.body.classList.contains('mama-focus')) && await page.locator('[data-tool="focus"]').isVisible());
  await page.evaluate(() => window.SOURATES.accueil());
  await page.waitForSelector('#v-home.on');
  check('Focus : sortie encore visible sur l’accueil', await page.locator('[data-tool="focus"]').isVisible());
  await page.locator('[data-tool="focus"]').click();
  check('Focus : sortie possible', await page.evaluate(() => !document.body.classList.contains('mama-focus')));
  await page.evaluate(() => { const r = window.MAMA.reglages(); r.outils.visible.focus = false; r.outils.max = 3; localStorage.setItem('sour-mama-reglages', JSON.stringify(r)); window.MAMA.renderAll(); });

  // Reproduit l'ancien piège : même version officielle tamponnée, clé sport absente.
  const sport = await page.evaluate(() => {
    const o = JSON.parse(localStorage.getItem('sour-officiel'));
    localStorage.setItem('sour-officiel-v', JSON.stringify(o.version));
    localStorage.removeItem('sour-sport-reglage');
    window.ADMIN.appliquer(o, false);
    return JSON.parse(localStorage.getItem('sour-sport-reglage'));
  });
  check('Admin : sport réappliqué même à version identique', sport && sport.vitesse === 1.8 && sport.repos === 0 && sport.reps === 4);
  const topStable = await page.evaluate(() => {
    const o = JSON.parse(localStorage.getItem('sour-officiel')), state = JSON.parse(localStorage.getItem('sour-apps'));
    state.installees = state.installees.filter(x => x !== 'coran'); state.favoris = state.favoris.filter(x => x !== 'coran');
    localStorage.setItem('sour-apps', JSON.stringify(state)); window.ADMIN.appliquer(o, false);
    const r = { top: window.MAMA.reglages().top3, protege: window.MAMA.protege('coran') };
    window.SOURATES.imposer(o.applis); return r;
  });
  check('Top 3 publié : pas de divergence vers l’état local', topStable.top.includes('coran') && topStable.protege);

  await page.evaluate(() => window.SOURATES.accueil());
  await page.waitForSelector('#v-home.on');
  await page.click('#opadmin');
  await page.locator('#v-admin input[type="password"]').fill('000000');
  await page.getByRole('button', { name: 'Entrer', exact: true }).click();
  await page.waitForSelector('#v-admin.on');
  await page.getByText('Accueil : les 3 grosses cartes', { exact: false }).waitFor({ timeout: 5000 });
  check('Écran admin : nouveaux réglages rendus', await page.getByText('Dock du bas : 3 à 5 applis rapides', { exact: false }).count() === 1 && await page.getByText('Jauges sur l’accueil', { exact: false }).count() === 1);

  const avantTop = official.top3.slice();
  const ligne1 = page.locator('#v-admin .ad-l').filter({ hasText: 'Carte 1' }).first();
  await ligne1.getByLabel('Descendre').click();
  await page.waitForTimeout(1500);
  check('Admin : réordre Top 3 publié automatiquement', official.version >= 24 && official.top3[0] === avantTop[1], JSON.stringify(official.top3));
  const localTop = await page.evaluate(() => JSON.parse(localStorage.getItem('sour-mama-reglages')).top3);
  check('Admin : nouvel ordre appliqué localement', JSON.stringify(localTop) === JSON.stringify(official.top3));
  const ligneChoix = page.locator('#v-admin .ad-l').filter({ hasText: 'Carte 1' }).first();
  await ligneChoix.locator('select').selectOption('arabe');
  await page.waitForTimeout(1500);
  const sansNull = await page.evaluate(() => JSON.parse(localStorage.getItem('sour-apps')).installees.every(x => typeof x === 'string'));
  check('Admin : menu de choix d’une carte publié sans undefined', official.top3[0] === 'arabe' && sansNull && official.applis.installees.every(x => typeof x === 'string'), JSON.stringify(official.top3));

  await page.locator('#v-admin button').filter({ hasText: 'Voir comme maman' }).click();
  check('Aperçu maman : protections activées', await page.evaluate(() => document.body.classList.contains('mama-apercu') && !window.SOURATES.adminActif));
  await page.locator('#v-admin button').filter({ hasText: 'Quitter l’aperçu maman' }).click();

  await page.locator('#v-admin button').filter({ hasText: 'Tester la diffusion de bout en bout' }).click();
  await page.getByText(/Test réussi : la publication est appliquée/, { timeout: 10000 }).waitFor();
  check('Diffusion : accusé PC1 de bout en bout', true);
  check('Historique des publications présent', await page.getByText(/Historique des publications/).count() === 1);
  await page.screenshot({ path: OUT + '\\03-admin.png', fullPage: false });

  check('Aucune erreur JavaScript non interceptée', errors.length === 0, errors.slice(0, 5).join(' | '));
  console.log(results.join('\n'));
  console.log('CAPTURES ' + OUT);
  await browser.close();
  if (results.some(x => x.startsWith('FAIL'))) process.exit(1);
})().catch(e => { console.error('FATAL', e); console.log(results.join('\n')); process.exit(1); });
