/* Voix centrale (v1.7.0) : français, anglais, arabe pour tous les modules.
   Ordre : voix choisie dans Réglages > voix de l'appareil la plus adaptée > voix en ligne Google (si l'appareil n'a pas la voix) > synthèse de l'appareil sans voix précise.
   window.VOIX = {say(text,lang,{slow,rate,onend}), stop(), get(lang), has(lang), name(lang)}. Clé : 'sour-voix' = {fr,en,ar,r}. */
(()=>{
const LSG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LANG={fr:{tag:'fr-FR',re:/^fr/i,pref:/^fr[-_]FR/i,test:'Bonjour, comment allez-vous ?',nom:'Français'},en:{tag:'en-US',re:/^en/i,pref:/^en[-_]US/i,test:'Hello, how are you today?',nom:'Anglais'},ar:{tag:'ar',re:/^ar/i,pref:/^ar/i,test:'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكِ؟',nom:'Arabe'}};
const cfg=()=>Object.assign({fr:'',en:'',ar:'',r:1},LSG('sour-voix',{}));
const all=()=>window.speechSynthesis?speechSynthesis.getVoices():[];
const list=l=>all().filter(v=>LANG[l].re.test(v.lang));
function get(l){const c=cfg(),vs=list(l);if(c[l]&&c[l]!=='@google'){const v=vs.find(x=>x.name===c[l]);if(v)return v}
 return vs.filter(v=>LANG[l].pref.test(v.lang)).sort((a,b)=>(b.localService-a.localService))[0]||vs.sort((a,b)=>(b.localService-a.localService))[0]||null}
const has=l=>!!get(l);
const name=l=>{const c=cfg();if(c[l]==='@google')return 'voix en ligne Google';const v=get(l);return v?v.name:null};
let au=null,tk=0;
function stop(){tk++;if(au){au.onended=null;au.onerror=null;try{au.pause()}catch(e){}au=null}if(window.speechSynthesis)speechSynthesis.cancel()}
function viaDevice(t,l,o,my){if(!window.speechSynthesis){o.onend&&o.onend('none');return}
 const u=new SpeechSynthesisUtterance(t),v=get(l);u.lang=LANG[l].tag;if(v)u.voice=v;
 u.rate=(o.rate||(o.slow?.6:.82))*cfg().r;u.onend=()=>{if(my===tk)o.onend&&o.onend()};u.onerror=()=>{if(my===tk)o.onend&&o.onend('err')};speechSynthesis.speak(u)}
function viaGoogle(t,l,o,my,fallback){
 const a=new Audio('https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl='+l+'&q='+encodeURIComponent(t.slice(0,190)));au=a;
 a.playbackRate=Math.min(1.5,Math.max(.6,(o.slow?.75:1)*cfg().r));
 a.onended=()=>{if(my===tk){au=null;o.onend&&o.onend()}};a.onerror=()=>{if(my===tk){au=null;fallback()}};
 a.play().catch(()=>{if(my===tk){au=null;fallback()}})}
function say(t,l,o){o=o||{};l=LANG[l]?l:'fr';if(!t)return;stop();const my=tk,c=cfg();
 const dev=()=>viaDevice(t,l,o,my);
 if(c[l]==='@google')return viaGoogle(t,l,o,my,dev);
 if(has(l))return dev();
 if(navigator.onLine!==false)return viaGoogle(t,l,o,my,()=>{dev();o.missing&&o.missing()});
 dev();o.missing&&o.missing()}
window.VOIX={say,stop,get,has,name,list,LANG,cfg};
if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{window.dispatchEvent(new Event('voix-update'))});
/* réglages */
function mount(){const set=document.getElementById('v-set');if(!set||document.getElementById('vx-box'))return;
 set.insertAdjacentHTML('beforeend',`<div id="vx-box" style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">Voix</h3>
 <p>Si une langue n'a pas de voix sur la tablette, l'appli utilise la voix en ligne de Google (il faut internet). Pour une voix qui marche sans internet : Paramètres de la tablette, Gestion globale, Langue et saisie, Synthèse vocale, moteur de Google, installer les données vocales.</p>
 <div id="vx-rows"></div><label for="vx-r">Vitesse de la voix</label><select id="vx-r"><option value="0.8">Plus lente</option><option value="1">Normale</option><option value="1.2">Plus rapide</option></select></div>`);
 const rows=document.getElementById('vx-rows');
 const paint=()=>{const c=cfg();rows.innerHTML=Object.keys(LANG).map(l=>{const vs=list(l);return `<label for="vx-${l}">${LANG[l].nom} · ${has(l)?(c[l]==='@google'?'voix en ligne Google':'voix trouvée'):'pas de voix sur la tablette'}</label><select id="vx-${l}"><option value="">Automatique</option>${vs.map(v=>`<option value="${v.name.replace(/"/g,'')}" ${c[l]===v.name?'selected':''}>${v.name} (${v.lang})</option>`).join('')}<option value="@google" ${c[l]==='@google'?'selected':''}>Voix en ligne Google</option></select><div class="tools"><button class="big ghost" data-vt="${l}">▶ Tester la voix ${LANG[l].nom.toLowerCase()}</button></div>`}).join('');document.getElementById('vx-r').value=String(c.r)};
 paint();window.addEventListener('voix-update',paint);
 document.getElementById('opset').addEventListener('click',paint);
 set.addEventListener('change',e=>{const id=e.target.id;if(id==='vx-r'){const c=cfg();c.r=+e.target.value;localStorage.setItem('sour-voix',JSON.stringify(c))}
  else if(/^vx-(fr|en|ar)$/.test(id)){const c=cfg();c[id.slice(3)]=e.target.value;localStorage.setItem('sour-voix',JSON.stringify(c));paint()}});
 set.addEventListener('click',e=>{const b=e.target.closest('[data-vt]');if(!b)return;const l=b.dataset.vt;say(LANG[l].test,l,{missing:()=>{b.textContent='Pas de voix : voir l\'explication ci-dessus'}})})}
if(document.readyState!=='loading')mount();else document.addEventListener('DOMContentLoaded',mount);
window.addEventListener('load',mount);
})();
