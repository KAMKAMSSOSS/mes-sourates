/* Confort (v1.7.0) : zoom global (Réglages + boutons A- A+ dans l'en-tête, clé 'sour-zoom') et fluidité des boutons.
   Zoom via CSS zoom sur <html>. La zone d'écriture corrige ses coordonnées (voir pos() dans index.html, francais.js, anglais.js, arabe.js). */
(()=>{
const $=id=>document.getElementById(id);
const STEPS=[80,90,100,115,130,150,175];
const get=()=>{try{const v=parseInt(JSON.parse(localStorage.getItem('sour-zoom')||'100'),10);return STEPS.includes(v)?v:100}catch(e){return 100}};
function apply(v){document.documentElement.style.zoom=v===100?'':(v/100);try{localStorage.setItem('sour-zoom',JSON.stringify(v))}catch(e){}
 const s=$('zm-sel');if(s)s.value=String(v);const l=$('zm-lab');if(l)l.textContent=v+' %';window.dispatchEvent(new Event('resize'))}
const step=d=>{const i=Math.max(0,Math.min(STEPS.length-1,STEPS.indexOf(get())+d));apply(STEPS[i])};
const css=document.createElement('style');
css.textContent=`button,.card,.mode,[role=button],summary,label{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button{transition:transform .08s ease,background-color .12s ease,box-shadow .12s ease}button:active:not(:disabled),.card:active,.mode:active{transform:scale(.97)}
.card{content-visibility:auto;contain-intrinsic-size:auto 130px}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
.zm-h{display:flex;gap:8px;align-items:center}.zm-h button{min-width:56px;padding:6px 12px;font-weight:700}
#zm-box label{display:block;font-size:20px;margin:8px 0}#zm-sel{font:inherit;font-size:22px;min-height:60px;border-radius:14px;border:2px solid var(--line);padding:6px 14px;background:var(--paper);color:var(--ink)}`;
document.head.appendChild(css);
function mount(){
 if(!$('zm-h')){const h=document.querySelector('header');if(h){const d=document.createElement('div');d.id='zm-h';d.className='zm-h';d.innerHTML='<button id="zm-m" aria-label="Plus petit">A−</button><button id="zm-p" aria-label="Plus grand">A+</button>';const home=$('home');h.insertBefore(d,home||null);$('zm-m').onclick=()=>step(-1);$('zm-p').onclick=()=>step(1)}}
 const set=$('v-set');if(set&&!$('zm-box')){set.insertAdjacentHTML('beforeend',`<div id="zm-box" style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">Taille de l'affichage</h3><p>Si tout est trop grand ou trop petit, choisissez ici. Les boutons A− et A+ en haut font la même chose.</p><label>Zoom : <select id="zm-sel">${STEPS.map(v=>`<option value="${v}">${v} %${v===100?' (normal)':''}</option>`).join('')}</select> <span id="zm-lab"></span></label></div>`);$('zm-sel').onchange=e=>apply(parseInt(e.target.value,10))}
 if(set&&!$('maj-box')){set.insertAdjacentHTML('afterbegin',`<div id="maj-box" style="margin:6px 0 24px"><button class="big primary" id="maj-btn" style="width:100%">🔄 Mettre à jour l'appli</button><p id="maj-msg" class="note">Télécharge la dernière version. Votre progression et le son gardé ne sont pas touchés.</p></div>`);
  $('maj-btn').onclick=async()=>{const m=$('maj-msg');m.textContent='Mise à jour en cours…';try{const p=await fetch('manifest.webmanifest?ping='+Date.now(),{cache:'no-store'});if(!p.ok)throw 0}catch(e){m.textContent='Pas de connexion : la mise à jour est impossible. Rien n’est effacé.';return}try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister()}if(window.caches){for(const k of await caches.keys())if(!/^sour-(audio|polices|train)/.test(k))await caches.delete(k)}}catch(e){}m.textContent='Rechargement…';setTimeout(()=>{location.href=location.pathname+'?maj='+Date.now()},400)}}
 apply(get())}
apply(get());
if(document.readyState!=='loading')mount();else document.addEventListener('DOMContentLoaded',mount);
window.addEventListener('load',mount);
window.ZOOM={apply,get,step};
})();
