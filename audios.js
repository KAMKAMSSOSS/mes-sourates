/* Mes audios (v1.9.0) : bouton micro flottant sur l'accueil, page des enregistrements, texte écrit par Gemini.
   Les audios restent sur l'appareil (IndexedDB 'sour-audios'). Un audio n'est envoyé à Google que pour écrire son texte,
   avec la clé Gemini des Réglages ('sour-cfg'). */
(()=>{
const home=document.getElementById('v-home'),main=document.querySelector('main');
if(!home||!main||!window.APP)return;
const MAX=300; // secondes
const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props||{});e.append(...kids.filter(k=>k!=null&&k!==false));return e};
const btn=(txt,cls,fn)=>el('button',{type:'button',className:cls,textContent:txt,onclick:fn});

const css=el('style');
css.textContent=`#au-fab{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));width:92px;height:92px;border-radius:50%;border:0;background:#1fa855;color:#fff;cursor:pointer;z-index:5;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.3)}
#au-fab svg{width:46px;height:46px;fill:currentColor}
#au-rec{position:fixed;inset:0;z-index:8;background:rgba(29,27,22,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}
#au-rec>div{background:var(--paper);border-radius:28px;padding:22px;width:min(560px,100%);text-align:center}
#au-temps{font-size:56px;font-weight:700;margin:6px 0}#au-point{display:inline-block;width:22px;height:22px;border-radius:50%;background:var(--bad);margin-right:12px;animation:au-cli 1s infinite}
@keyframes au-cli{50%{opacity:.25}}
#au-rec .au-duo{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#au-rec .au-env{background:#1fa855;color:#fff;flex:2 1 200px}#au-rec .au-ann{flex:1 1 140px}
#au-liste{display:grid;gap:16px}
.au-carte{background:var(--paper);border:2px solid var(--line);border-radius:22px;padding:16px 18px}
.au-tete{display:flex;gap:16px;align-items:center}.au-tete strong{display:block;font-size:22px}.au-tete span{color:var(--soft);font-size:18px}
.au-play{width:76px;height:76px;flex:0 0 76px;border-radius:50%;border:0;background:var(--lapis);color:#fff;font-size:30px;cursor:pointer}
.au-texte{font-size:24px;line-height:1.6;margin:12px 0;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
.au-fr{color:var(--soft);font-size:20px}
.au-etat{color:var(--soft);font-size:19px;margin:12px 0}
.au-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.au-actions .big{font-size:19px;min-height:58px;padding:0 16px}
.au-carte textarea{width:100%;font:inherit;font-size:22px;min-height:130px;border:2px solid var(--line);border-radius:14px;padding:10px;background:#fff;color:var(--ink);user-select:text;-webkit-user-select:text}
#au-info{font-size:19px}`;
document.head.append(css);

/* ---------- stockage ---------- */
let base;
function db(){return base||(base=new Promise((ok,ko)=>{const r=indexedDB.open('sour-audios',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('a',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{base=null;ko(r.error)}}))}
async function op(mode,fn){const d=await db();return new Promise((ok,ko)=>{const t=d.transaction('a',mode),r=fn(t.objectStore('a'));
 t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>ko(t.error)})}
const tous=async()=>(await op('readonly',s=>s.getAll())).sort((a,b)=>b.date-a.date);
const lire=id=>op('readonly',s=>s.get(id));
const mettre=a=>op('readwrite',s=>s.put(a));
const enlever=id=>op('readwrite',s=>s.delete(id));

/* ---------- interface ---------- */
const MICRO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z"/></svg>';
const fab=el('button',{type:'button',id:'au-fab',innerHTML:MICRO});fab.setAttribute('aria-label','Enregistrer un message vocal');
home.append(fab);
if(window.SOURATES){
 window.SOURATES.register({id:'audios',numero:6,nom:{fr:'Mes audios',ar:'تَسْجِيلَاتِي'},icone:'🎧',categorie:'famille',
  consigne:'Touchez le gros bouton vert avec le micro, en bas de l\u2019accueil, pour enregistrer un message. Retrouvez tous vos messages ici : écoutez-les, lisez leur texte, partagez-les ou supprimez-les.',
  consigneAr:'اِلْمَسِي الزِّرَّ الْأَخْضَرَ الْكَبِيرَ الَّذِي فِيهِ الْمِيكْرُوفُونُ فِي أَسْفَلِ الصَّفْحَةِ لِتَسْجِيلِ رِسَالَةٍ. تَجِدِينَ كُلَّ رَسَائِلِكِ هُنَا: اِسْتَمِعِي إِلَيْهَا وَاقْرَئِي نَصَّهَا.',
  meta:'Messages vocaux et leur texte',stockage:['sour-audios'],vueId:'v-audios',ouvrir(){ouvrir()}});
}else{
 const carte=el('button',{type:'button',className:'card',id:'au-carte-accueil'});
 carte.innerHTML='<span class="ico" aria-hidden="true">🎧</span><span class="fr">Mes audios</span><span class="meta">Réécouter mes messages et lire leur texte</span>';
 home.querySelector('.cards')?.append(carte);
 carte.onclick=ouvrir;
}
const liste=el('div',{id:'au-liste'}),info=el('p',{id:'au-info'});info.setAttribute('role','status');
const page=el('section',{className:'view',id:'v-audios'},info,liste);
main.append(page);
const dire=t=>{info.textContent=t};

function ouvrir(){window.APP.title('Mes audios');window.APP.show('v-audios');dire('');peindre().then(rattraper)}

/* ---------- enregistrement ---------- */
let rec=null;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
async function demarrer(){
 if(rec)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){ouvrir();dire('Cet appareil ne permet pas d\'enregistrer.');return}
 silence();window.VOIX?.stop();
 rec={attente:true};
 let flux;
 try{flux=await navigator.mediaDevices.getUserMedia({audio:true})}
 catch(e){rec=null;ouvrir();dire('Le micro est bloqué. Autorisez le micro pour cette appli (cadenas à côté de l\'adresse), puis réessayez.');return}
 const morceaux=[],temps=el('span',{textContent:'0:00'}),debut=Date.now();
 const mr=new MediaRecorder(flux);
 const voile=el('div',{id:'au-rec'},el('div',null,
   el('p',{id:'au-temps'},el('span',{id:'au-point'}),temps),
   el('p',{textContent:'Je vous écoute. Parlez.'}),
   el('div',{className:'au-duo'},btn('🗑 Annuler','big ghost au-ann',()=>finir(false)),btn('➤ Envoyer','big au-env',()=>finir(true)))));
 let garder=true;
 const tic=setInterval(()=>{const s=(Date.now()-debut)/1000;temps.textContent=mmss(s);if(s>=MAX)finir(true)},250);
 function finir(g){garder=g;clearInterval(tic);if(mr.state!=='inactive')mr.stop()}
 mr.ondataavailable=e=>{if(e.data.size)morceaux.push(e.data)};
 mr.onstop=async()=>{clearInterval(tic);flux.getTracks().forEach(t=>t.stop());voile.remove();rec=null;
  if(!garder||!morceaux.length)return;
  const a={id:debut+'-'+Math.random().toString(36).slice(2,7),date:debut,duree:Math.min(MAX,(Date.now()-debut)/1000),
   blob:new Blob(morceaux,{type:mr.mimeType||'audio/webm'}),etat:'attente',texte:'',fr:''};
  try{await mettre(a)}catch(e){ouvrir();dire('Impossible d\'enregistrer : la mémoire de la tablette est peut-être pleine.');return}
  navigator.storage?.persist?.();
  ouvrir();dire('Message enregistré ✔');};
 rec={finir};
 document.body.append(voile);
 mr.start(1000);
}
fab.onclick=demarrer;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec?.finir)rec.finir(true)});

/* ---------- conversion et texte ---------- */
async function enWav(blob){
 const AC=window.AudioContext||window.webkitAudioContext,ac=new AC();
 let src;try{src=await ac.decodeAudioData(await blob.arrayBuffer())}finally{ac.close()}
 const hz=16000,off=new OfflineAudioContext(1,Math.max(1,Math.ceil(src.duration*hz)),hz),n=off.createBufferSource();
 n.buffer=src;n.connect(off.destination);n.start();
 const d=(await off.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+d.length*2));
 const s=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 s(0,'RIFF');v.setUint32(4,36+d.length*2,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,hz,true);v.setUint32(28,hz*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,d.length*2,true);
 for(let i=0;i<d.length;i++){const x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([v],{type:'audio/wav'});
}
const b64=blob=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]);f.onerror=ko;f.readAsDataURL(blob)});
const PROMPT='Voici un message vocal d\'une dame âgée qui parle français, arabe (souvent dialecte maghrébin) ou anglais, parfois en les mélangeant. Réponds uniquement en JSON : {"langue":"fr"|"ar"|"en","texte":"les mots exacts, dans la langue parlée et son écriture, sans rien ajouter ni corriger","francais":"traduction simple en français, ou chaîne vide si elle parle déjà français"}. Si rien n\'est audible, mets "texte":"".';
const encours=new Set();
async function transcrire(id){
 const cfg=window.APP.cfg();
 if(!cfg?.key||encours.has(id))return;
 if(navigator.onLine===false){dire('Pas d\'internet : le texte sera écrit plus tard.');return}
 encours.add(id);peindre();
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),90000);
 let maj;
 try{
  const a=await lire(id);if(!a)return;
  const data=await b64(await enWav(a.blob));
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(cfg.model||'gemini-flash-latest')+':generateContent',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','x-goog-api-key':cfg.key},body:JSON.stringify({contents:[{parts:[{text:PROMPT},{inline_data:{mime_type:'audio/wav',data}}]}],generationConfig:{temperature:0,responseMimeType:'application/json'}})});
  const j=await r.json();
  if(!r.ok)throw new Error(r.status===429?'Trop de demandes pour le moment.':r.status===400||r.status===403?'La clé Gemini des Réglages est refusée.':'Le service ne répond pas.');
  const o=JSON.parse((j.candidates[0].content.parts||[]).map(p=>p.text||'').join(''));
  const texte=String(o.texte||'').trim();
  maj={etat:'ok',texte:texte||'(Je n\'ai rien entendu.)',fr:String(o.francais||'').trim(),langue:['fr','ar','en'].includes(o.langue)?o.langue:'fr'};
 }catch(e){
  maj={etat:'erreur',motif:/Trop|clé|service/.test(e.message)?e.message:'Le texte n\'a pas pu être écrit.'};
 }finally{clearTimeout(to);encours.delete(id)}
 // l'audio a pu être supprimé pendant l'attente : ne pas le recréer
 const frais=maj&&await lire(id);
 if(frais)await mettre(Object.assign(frais,maj));
 peindre();
}
let file=false;
async function rattraper(){
 if(file||!window.APP.cfg()?.key||navigator.onLine===false)return;
 file=true;
 try{for(const a of await tous())if(a.etat==='attente')await transcrire(a.id)}finally{file=false}
}
window.addEventListener('online',rattraper);

/* ---------- liste ---------- */
let son=null,sonId=null;
function silence(){if(son){son.pause();URL.revokeObjectURL(son.src);son=null}sonId=null;document.querySelectorAll('.au-play').forEach(b=>b.textContent='▶')}
function jouer(a,b){
 if(sonId===a.id){silence();return}
 silence();window.VOIX?.stop();
 son=new Audio(URL.createObjectURL(a.blob));sonId=a.id;b.textContent='⏸';son.onended=silence;son.play().catch(()=>{silence();dire('Lecture impossible.')});
}
document.getElementById('home')?.addEventListener('click',()=>{silence()},{capture:true});

const nomFichier=(a,ext)=>'message-'+new Date(a.date).toISOString().slice(0,16).replace(/[:T]/g,'-')+'.'+ext;
async function partager(a){
 try{
  const f=new File([await enWav(a.blob)],nomFichier(a,'wav'),{type:'audio/wav'});
  if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],text:a.texte||''});return}
  const u=URL.createObjectURL(f),l=el('a',{href:u,download:f.name});document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);
  dire('Audio enregistré dans les téléchargements.');
 }catch(e){if(e.name!=='AbortError')dire('Partage impossible.')}
}
function corriger(a,zone){
 const t=el('textarea',{value:a.texte,dir:'auto'});
 zone.replaceChildren(t,el('div',{className:'au-actions'},
  btn('✔ Garder','big primary',async()=>{t.blur();const f=await lire(a.id);if(f){f.texte=t.value.trim();f.etat='ok';f.fr='';await mettre(f)}peindre()}),
  btn('Annuler','big ghost',()=>{t.blur();peindre()})));
 t.focus();
}
function ligne(a){
 const d=new Date(a.date),cfg=window.APP.cfg();
 const play=btn(sonId===a.id?'⏸':'▶','au-play',e=>jouer(a,e.currentTarget));play.setAttribute('aria-label','Écouter mon message');
 const tete=el('div',{className:'au-tete'},play,el('div',null,
  el('strong',{textContent:d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}),
  el('span',{textContent:d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':',' h ')+' · durée '+mmss(a.duree)})));
 const zone=el('div');
 if(encours.has(a.id))zone.append(el('p',{className:'au-etat',textContent:'✍️ J\'écris le texte…'}));
 else if(a.texte){
  zone.append(el('p',{className:'au-texte',textContent:a.texte,dir:'auto'}));
  if(a.fr)zone.append(el('p',{className:'au-texte au-fr',textContent:'En français : '+a.fr}));
 }else zone.append(el('p',{className:'au-etat',textContent:a.etat==='erreur'?a.motif:'Texte pas encore écrit.'}));
 const actions=el('div',{className:'au-actions'});
 if(!encours.has(a.id)){
  if(!a.texte&&cfg?.key)actions.append(btn('✍️ Écrire le texte','big primary',()=>transcrire(a.id)));
  if(a.texte&&window.VOIX)actions.append(btn('🔊 Lire le texte','big ghost',()=>{silence();window.VOIX.say(a.texte,a.langue||'fr')}));
  if(a.texte)actions.append(btn('📋 Copier','big ghost',async()=>{try{await navigator.clipboard.writeText(a.texte+(a.fr?'\n\n'+a.fr:''));dire('Texte copié ✔')}catch(e){dire('Copie impossible.')}}));
  actions.append(btn('✏️ '+(a.texte?'Corriger':'Écrire moi-même'),'big ghost',()=>corriger(a,zone)));
 }
 actions.append(btn('📤 Partager','big ghost',()=>partager(a)));
 const suppr=btn('🗑 Supprimer','big ghost',()=>{
  actions.replaceChildren(el('strong',{textContent:'Supprimer ce message pour toujours ?'}),
   btn('Oui, supprimer','big bad',async()=>{if(sonId===a.id)silence();await enlever(a.id);dire('Message supprimé.');peindre()}),
   btn('Non, garder','big primary',()=>peindre()))});
 actions.append(suppr);
 return el('article',{className:'au-carte'},tete,zone,actions);
}
let tour=0;
async function peindre(){
 const n=++tour;let l;
 try{l=await tous()}catch(e){dire('Les audios ne peuvent pas être lus sur cet appareil.');return}
 if(n!==tour||liste.querySelector('textarea'+':focus'))return;
 liste.replaceChildren(...l.map(ligne));
 if(!l.length)liste.append(el('p',{textContent:'Aucun message pour le moment. Retournez à l\'accueil et touchez le bouton vert avec le micro.'}));
 else if(!window.APP.cfg()?.key&&l.some(a=>!a.texte))liste.prepend(el('p',{className:'au-etat',textContent:'Pour que le texte s\'écrive tout seul, il faut mettre la clé Gemini dans Réglages (demandez à Kamel).'}));
}
window.AUDIOS={ouvrir,transcrire};
})();
