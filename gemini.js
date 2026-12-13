/* Accès Gemini : une autorisation pour tous les appareils. La clé est gardée sur PC1 (relais /gemini) ;
   si le relais n'est pas là, elle est gardée sur cet appareil seulement. */
(() => {
const RELAIS = 'relais-pc1', GOOGLE = 'https://generativelanguage.googleapis.com/v1beta/';
const byId = id => document.getElementById(id);
const el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== false)); return e };
const btn = (txt, cls, fn) => { const b = el('button', { type: 'button', className: 'big ' + (cls || 'ghost'), textContent: txt }); b.addEventListener('click', fn); return b };
let relais = null, pret = false, comptes = [], actif = 0, choisi = 0; // relais : null = inconnu ; les noms des comptes viennent de PC1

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
    const j = r.ok ? await r.json() : {};
    relais = r.ok; pret = j.pret === true; comptes = j.comptes || []; actif = j.actif || 0; if (!ouvert) choisi = actif;
    try { localStorage.setItem('sour-gemini', pret ? '1' : '') } catch (e) {}
  } catch (e) { relais = false; pret = !!localStorage.getItem('sour-gemini') } // hors ligne : dernier état connu
  appliquer(); peindre();
}

let message = '', ouvert = false;
async function enregistrer(valeur) {
  /* on retrouve la clé même si on a copié des guillemets, des espaces ou un morceau de phrase autour */
  const texte = String(valeur || '');
  const c = (texte.match(/AIza[\w-]{30,}|AQ\.[\w.-]{20,}/) || [texte.replace(/[\s"'«»]/g, '')])[0];
  if (c.length < 20 || /[^\x21-\x7e]|^https?:/.test(c)) { message = 'Ce qui a été copié n’est pas la clé. Sur la page Google, touchez « Copier » à côté de la clé.'; return peindre() }
  message = 'Vérification…'; peindre();
  try {
    if (relais) {
      const r = await origine('/gemini/cle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cle: c, compte: choisi }) });
      const j = await r.json().catch(() => ({ code: 'pc1' }));
      if (!j.ok) throw new Error(j.code || 'pc1');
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
  } catch (e) {
    message = { refusee: 'Google refuse cette clé. Recopiez-la depuis la page Google.', forme: 'Ce qui a été copié n’est pas la clé. Recopiez-la.',
      service: 'Google ne répond pas pour le moment. Réessayez dans une minute.', pc1: 'PC1 ne répond pas. Vérifiez qu’il est allumé.' }[e.message] || 'La connexion a été coupée. Vérifiez internet et Tailscale.';
  }
  peindre();
}
function autoriser() {
  ouvert = true; message = '';
  const nom = comptes[choisi]?.nom || '';
  window.open('https://aistudio.google.com/apikey' + (nom.includes('@') ? '?authuser=' + encodeURIComponent(nom) : ''), '_blank', 'noopener');
  peindre();
}
async function utiliser(n) {
  choisi = n; message = '';
  if (!comptes[n].pret) return autoriser();
  ouvert = false;
  try {
    const r = await origine('/gemini/compte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ compte: n }) });
    if (!(await r.json()).ok) throw new Error();
    message = '✅ Compte changé pour tous les appareils.';
  } catch (e) { message = 'Le changement n’a pas marché. Vérifiez internet.' }
  etat();
}
function peindre() {
  const boite = byId('gm-box'); if (!boite) return;
  /* quand PC1 garde la clé, l'ancien champ « Clé API » de cet écran ne sert plus */
  const vieux = byId('key');
  if (vieux) [vieux, vieux.previousElementSibling, vieux.nextElementSibling].forEach(n => { if (n) n.hidden = !!relais });
  const locale = cfg()?.key && cfg().key !== RELAIS;
  const actif_ou_local = pret || locale;
  const k = [el('h3', { textContent: '✨ Gemini (intelligence artificielle)' }),
    el('p', { textContent: pret ? '✅ Activé pour tous les appareils.' : locale ? '✅ Activé sur cet appareil.' : 'Pas encore activé.' })];
  if (comptes.length) {
    k.push(el('p', { textContent: 'Quel compte Google utiliser ?' }), ...comptes.map((c, n) => {
      const b = btn((pret && n === actif ? '◉ ' : '○ ') + c.nom + (pret && n === actif ? ' · utilisé' : c.pret ? ' · utiliser' : ' · ajouter sa clé'), n === actif && pret ? 'primary' : 'ghost', () => utiliser(n));
      b.style.cssText = 'display:block;width:100%;margin-top:10px;overflow-wrap:anywhere';
      return b;
    }));
    if (ouvert) k.push(el('p', { textContent: 'Clé à coller pour : ' + comptes[choisi].nom }));
  }
  if (actif_ou_local && !ouvert) k.push(btn('Changer la clé', 'ghost', autoriser));
  else if (!ouvert && comptes.length) k.push(el('p', { textContent: 'Touchez votre compte. La page Google s’ouvre : créez la clé, copiez-la, puis revenez ici.' }));
  else if (!ouvert) k.push(btn('✨ Autoriser Gemini', 'primary', autoriser));
  else {
    const coller = btn('📋 Coller la clé', 'primary', async () => {
      try { await enregistrer(await navigator.clipboard.readText()) } catch (e) { message = 'Maintenez le doigt dans la case ci-dessous, puis choisissez « Coller ».'; peindre() }
    });
    coller.style.cssText = 'display:block;width:100%;margin-top:14px;min-height:110px;font-size:30px';
    const champ = el('input', { type: 'password', id: 'gm-champ', placeholder: '… ou collez la clé ici', autocomplete: 'off' });
    champ.addEventListener('paste', () => setTimeout(() => enregistrer(champ.value), 50));
    champ.addEventListener('change', () => enregistrer(champ.value));
    k.push(el('p', { textContent: 'Sur la page Google : « Créer une clé API », puis « Copier ». Revenez ici et touchez le gros bouton.' }),
      coller, champ, btn('Rouvrir la page Google', 'ghost', autoriser));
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
