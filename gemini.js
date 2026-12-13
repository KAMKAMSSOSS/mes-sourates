/* Accès Gemini : une autorisation pour tous les appareils. La clé est gardée sur PC1 (relais /gemini) ;
   si le relais n'est pas là, elle est gardée sur cet appareil seulement. */
(() => {
const RELAIS = 'relais-pc1', GOOGLE = 'https://generativelanguage.googleapis.com/v1beta/';
const byId = id => document.getElementById(id);
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
let relais = null, pret = false; // relais : null = inconnu

/* les modules appellent Google directement : quand la clé est sur PC1, on passe par le relais */
const origine = window.fetch.bind(window);
window.fetch = (u, o) => {
  if (typeof u === 'string' && u.startsWith(GOOGLE + 'models/') && o?.headers?.['x-goog-api-key'] === RELAIS) {
    const entetes = Object.assign({}, o.headers); delete entetes['x-goog-api-key'];
    return origine('/gemini/v1beta/' + u.slice(GOOGLE.length), Object.assign({}, o, { headers: entetes }));
  }
  return origine(u, o);
};
const cfg = () => window.APP?.cfg?.();
function appliquer() {
  const c = cfg(); if (!c) return;
  if (pret && !c.key) c.key = RELAIS;
  if (!pret && relais && c.key === RELAIS) c.key = '';
}
async function etat() {
  try {
    const r = await origine('/gemini/etat', { cache: 'no-store' });
    relais = r.ok; pret = r.ok && (await r.json()).pret === true;
    try { localStorage.setItem('sour-gemini', pret ? '1' : '') } catch (e) {}
  } catch (e) { relais = false; pret = !!localStorage.getItem('sour-gemini') } // hors ligne : dernier état connu
  appliquer(); peindre();
}

let message = '', ouvert = false;
async function enregistrer(valeur) {
  const c = String(valeur || '').trim();
  if (c.length < 20) { message = 'Ce n’est pas la clé entière. Recopiez-la depuis la page Google.'; return peindre() }
  message = 'Vérification…'; peindre();
  try {
    if (relais) {
      const r = await origine('/gemini/cle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cle: c }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.code);
      const local = cfg(); if (local) local.key = '';
      try { const s = JSON.parse(localStorage.getItem('sour-cfg') || '{}'); delete s.key; localStorage.setItem('sour-cfg', JSON.stringify(s)) } catch (e) {}
      message = '✅ Gemini est activé pour tous les appareils.'; ouvert = false;
      return etat();
    }
    const r = await origine(GOOGLE + 'models?pageSize=1', { headers: { 'x-goog-api-key': c } });
    if (!r.ok && r.status !== 429) throw new Error('refusee');
    const local = cfg(); local.key = c;
    const s = JSON.parse(localStorage.getItem('sour-cfg') || '{}'); s.key = c; localStorage.setItem('sour-cfg', JSON.stringify(s));
    message = '✅ Gemini est activé sur cet appareil.'; ouvert = false;
  } catch (e) { message = e.message === 'refusee' ? 'Google refuse cette clé. Recommencez.' : 'La vérification n’a pas marché. Vérifiez internet.' }
  peindre();
}
function autoriser() {
  ouvert = true; message = '';
  window.open('https://aistudio.google.com/apikey', '_blank', 'noopener');
  peindre();
}
function peindre() {
  const boite = byId('gm-box'); if (!boite) return;
  /* quand PC1 garde la clé, l'ancien champ « Clé API » de cet écran ne sert plus */
  const vieux = byId('key');
  if (vieux) [vieux, vieux.previousElementSibling, vieux.nextElementSibling].forEach(n => { if (n) n.hidden = !!relais });
  const locale = cfg()?.key && cfg().key !== RELAIS;
  const actif = pret || locale;
  const k = [el('h3', { textContent: '✨ Gemini (intelligence artificielle)' }),
    el('p', { textContent: pret ? '✅ Activé pour tous les appareils.' : locale ? '✅ Activé sur cet appareil.' : 'Pas encore activé.' })];
  if (actif && !ouvert) k.push(btn('Changer la clé', 'ghost', autoriser));
  else {
    k.push(btn('✨ Autoriser Gemini', 'primary', autoriser),
      el('p', { textContent: '1. La page Google s’ouvre. 2. Connectez-vous, touchez « Créer une clé API », puis « Copier ». 3. Revenez ici et touchez « Coller ».' }));
    const champ = el('input', { type: 'password', id: 'gm-champ', placeholder: 'La clé se colle ici', autocomplete: 'off' });
    champ.addEventListener('paste', () => setTimeout(() => enregistrer(champ.value), 50));
    champ.addEventListener('change', () => enregistrer(champ.value));
    k.push(champ, btn('📋 Coller', 'ghost', async () => {
      try { await enregistrer(await navigator.clipboard.readText()) } catch (e) { message = 'Maintenez le doigt dans la case puis choisissez « Coller ».'; peindre() }
    }));
  }
  if (message) k.push(el('p', { className: 'msg on info', textContent: message }));
  if (relais === false) k.push(el('p', { textContent: 'Le partage entre appareils n’est pas encore activé sur PC1 : la clé restera sur cet appareil.' }));
  boite.replaceChildren(...k);
}
function init() {
  const set = byId('v-set'); if (!set || byId('gm-box')) return;
  const boite = el('div', { id: 'gm-box', className: 'set' });
  boite.style.cssText = 'border:3px solid var(--gold);border-radius:22px;padding:6px 16px 16px;margin-bottom:24px';
  set.prepend(boite);
  byId('opset')?.addEventListener('click', () => {
    message = ''; ouvert = false;
    const k = byId('key'); if (k && k.value === RELAIS) k.value = '';
    etat();
  });
  new MutationObserver(appliquer).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  etat();
}
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
addEventListener('load', () => { appliquer(); peindre() });
window.GEMINI = { etat, pret: () => pret };
})();
