/* Apprentissage de l'anglais (v1.5.0 : parcours complet) : image + voix d'abord, texte ensuite, aucune sanction.
   Dépend de window.APP (index.html) : show, title, cfg, home.
   NB : la zone d'écriture (gomme S Pen, clé 'sour-pen') est une copie de celle de francais.js, préfixe en-.
   Si la gomme est corrigée un jour : corriger index.html, francais.js ET anglais.js. */
(()=>{
const A=window.APP;if(!A)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- parcours ----------
   e : l'anglais · s : syllabes (séparées par -) · p : image · a : sens en arabe standard · d : sens en darija marocaine (à faire valider)
   Contenu PR 1 : un seul thème complet. Les autres thèmes viennent dans les PR suivantes. */
const THEMES=[
 {id:'hello',ic:'👋',t:'Dire bonjour',sub:'Hello, thank you, goodbye',items:[
  {e:'Hello',s:'Hel-lo',p:'👋',a:'مَرْحَباً',d:'سَلَام'},
  {e:'Goodbye',s:'Good-bye',p:'🚪',a:'مَعَ السَّلَامَة',d:'بِسَلَامَة'},
  {e:'Yes',s:'Yes',p:'👍',a:'نَعَم',d:'إِيه'},
  {e:'No',s:'No',p:'👎',a:'لَا',d:'لَا'},
  {e:'Please',s:'Please',p:'🤲',a:'مِنْ فَضْلِكِ',d:'عَافَاكْ'},
  {e:'Thank you',s:'Thank you',p:'🙏',a:'شُكْراً',d:'شُكْراً'},
  {e:'Sorry',s:'Sor-ry',p:'😔',a:'آسِفَة',d:'سْمَحْلِي'},
  {e:'Good morning',s:'Good morn-ing',p:'☀️',a:'صَبَاحُ الْخَيْر',d:'صَبَاحُ الْخَيْر'},
  {e:'Good night',s:'Good night',p:'🌙',a:'تُصْبِحُ عَلَى خَيْر',d:'تُصْبِحُ عَلَى خَيْر'},
  {e:'My name is Amina',s:'My name is A-mi-na',p:'🙋‍♀️',a:'اِسْمِي أَمِينَة',d:'سْمِيتِي أَمِينَة'}]}
];
/* bug 9 : prénom réglable (sour-prenom) */
(function(){const g=k=>{try{const v=localStorage.getItem(k);return v==null?'':JSON.parse(v)}catch(e){return ''}};const p=g('sour-prenom');THEMES.forEach(th=>(th.items||[]).forEach(it=>{if(typeof it.e==='string'&&it.e.indexOf('Amina')>=0){if(p){it.e=it.e.replace(/Amina/g,p);it.s=(it.s||'').replace(/A-mi-na/g,p)}else{it.e='My name is…';it.s='My name is'}}}))})();
if(window.EN_DATA)THEMES.push(...window.EN_DATA.themes);
/* v2.0.15 : contenu supplémentaire (contenu-plus.js) */
(window.CONTENU_PLUS&&CONTENU_PLUS.en||[]).forEach(x=>{if(THEMES.some(t=>t.id===x.id))return;THEMES.push({id:x.id,ic:x.ic,t:x.t,sub:x.sub,items:x.rows.map((r,i)=>({id:x.id+'/'+(i+1),e:r[0],s:r[1],p:r[2],a:r[3],w:null}))})});
const ALL=THEMES.flatMap(t=>t.items.map(i=>Object.assign({th:t.id},i)));
const BRAVO=['Bravo ! 🌟','Très bien !','Super !','Magnifique !','Bravo, tu avances bien !'];
const GENTLE=['On regarde la bonne réponse, doucement.','Ce n\'est pas grave, on le revoit plus tard.','Écoute encore, ça vient.'];
const COL=['#1f4e8c','#b8862b','#2e7d4f','#8b3f8b','#c0562b'];

/* ---------- mémoire : révision espacée cachée (4 boîtes) ---------- */
let prog=Object.assign({words:{},days:[],sess:null},LS.get('en-prog',{}));
let ecfg=Object.assign({lang:'ar',slow:false},LS.get('en-cfg',{}));
const save=()=>LS.set('en-prog',prog);
const today=()=>new Date().toISOString().slice(0,10);
const DAYS=[0,1,3,7]; // jours avant de revoir, selon la boîte
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const W_=id=>prog.words[id]||(prog.words[id]={box:0,due:today(),seen:0});
function clef(it){if(!it.id)return it.e;if(prog.words[it.id])return it.id;if(prog.words[it.e]){prog.words[it.id]=prog.words[it.e];delete prog.words[it.e];save();return it.id}return it.id}
function review(it,good){const w=W_(clef(it));w.seen++;w.box=good?Math.min(3,w.box+1):0;w.due=addDays(today(),DAYS[w.box]);save()}
const isSeen=it=>!!prog.words[clef(it)];
const meaning=it=>ecfg.lang==='darija'&&it.d?it.d:it.a;

/* ---------- voix ---------- */
let vEn=null,vAr=null;
function findVoices(){vEn=window.VOIX?VOIX.get('en'):null;vAr=window.VOIX?VOIX.get('ar'):null}
function say(t,lang,slow){window.VOIX&&VOIX.say(t,lang==='ar'?'ar':'en',{slow,rate:lang==='ar'?.8:undefined,missing:()=>note('Pas de voix '+(lang==='ar'?'arabe':'anglaise')+' trouvée. Voir Réglages, Voix.')})}
const hush=()=>{window.VOIX&&VOIX.stop()};
const sayEn=(it,slow)=>say(it.e,'en',slow);
const sayAr=it=>say(meaning(it),'ar');
function note(t){const m=$('en-note');if(m){m.textContent=t;m.hidden=false}}

/* ---------- écrans ---------- */
const css=`
.enbig{background:#fff9ea;border:2px solid var(--line);border-radius:26px;padding:24px;text-align:center}
.enbig .pic{font-size:clamp(110px,20vw,190px);line-height:1.1}
.enbig .word{font-size:clamp(50px,9vw,84px);font-weight:700;line-height:1.2;letter-spacing:.06em;margin:8px 0}
.enbig .word span{display:inline-block}
.enbig .ar{font-size:36px;color:var(--soft);line-height:1.7}
.enbig .count{color:var(--soft);font-size:18px}
.enrow{display:flex;gap:14px;flex-wrap:wrap;margin-top:16px}
.enrow .big{flex:1 1 200px;min-height:84px;font-size:26px}
.enok{background:#2e7d4f;color:#fff}
.enchoices{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-top:16px}
.enchoices button{min-height:170px;background:#fff9ea;border:3px solid var(--line);border-radius:24px;font:inherit;font-size:84px;cursor:pointer}
.enchoices button.good{border-color:var(--ok);background:#e3f1e8}
.enchoices button.soft{opacity:.45}
#en-pad .ghosttxt{font-family:"Atkinson Hyperlegible",system-ui,sans-serif;color:rgba(31,78,140,.16);font-size:clamp(44px,7vw,72px);line-height:1;justify-content:flex-start;padding:0 16px}
#en-pad .gl{display:flex;align-items:flex-end;justify-content:center}
#en-eraser[aria-pressed=true]{background:var(--gold);color:#fff;border-color:var(--gold)}
#en-wv .w.bad{color:var(--mid);background:#fbefd7;text-decoration:none}
.enkamel{border-top:2px solid var(--line);margin-top:30px;padding-top:6px}
.enkamel textarea{width:100%;min-height:90px;font:13px ui-monospace,monospace;user-select:text;-webkit-user-select:text}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.querySelector('main').insertAdjacentHTML('beforeend',`
<section class="view" id="en">
  <h2>🇬🇧 L'anglais</h2>
  <div class="enrow"><button class="big primary" id="en-today" style="min-height:110px;font-size:32px">▶ Aujourd'hui</button></div>
  <p class="msg info on" id="en-note" hidden></p>
  <h3 style="margin:26px 0 8px;color:var(--soft)">Je choisis</h3>
  <div class="cards" id="en-cards"></div>
</section>
<section class="view" id="en-n">
  <h2 id="en-ntitle"></h2>
  <div class="modes" id="en-acts"></div>
</section>
<section class="view" id="en-voir">
  <div class="enbig"><div class="count" id="en-vc"></div><div class="pic" id="en-vp"></div><div class="word" id="en-vw"></div><div class="ar" id="en-va"></div></div>
  <div class="enrow"><button class="big primary" id="en-vs">🔊</button><button class="big ghost" id="en-vl">🐢</button><button class="big ghost" id="en-vm">🔊 عَرَبِي</button><button class="big ghost" id="en-vrec">🎤 Répéter</button></div>
  <div id="en-aide"></div>
  <p class="msg" id="en-vmsg"></p>
  <div class="enrow"><button class="big enok" id="en-vnext">▶</button></div>
  <div class="enrow"><button class="big ghost" id="en-vstop" style="min-height:60px;font-size:18px">⏸ Je m'arrête</button></div>
</section>
<section class="view" id="en-q">
  <div class="top"><span class="where" id="en-qw"></span></div>
  <div class="enbig"><button class="big primary" id="en-qs" style="min-height:110px;font-size:36px">🔊</button> <button class="big ghost" id="en-ql" style="min-height:110px;font-size:30px">🐢</button><div class="word" id="en-qword" hidden></div></div>
  <div class="enchoices" id="en-qc"></div>
  <div class="msg" id="en-qm"></div>
  <div class="enrow"><button class="big enok" id="en-qnext" hidden>▶</button></div>
</section>
<section class="view" id="en-w">
  <div class="top"><span class="where" id="en-ww"></span><button class="big ghost" id="en-wlisten">🔊</button><button class="big ghost" id="en-wslow">🐢</button></div>
  <div class="verse" id="en-wv" style="direction:ltr;font-family:inherit;font-size:clamp(30px,5vw,44px)"></div>
  <div class="pad" id="en-pad"><canvas id="en-cv"></canvas><div class="ghosttxt" id="en-ghost"></div><span class="tip" id="en-tip">Écris ici avec le stylet</span></div>
  <div class="tools">
    <button class="big ghost" id="en-eraser" aria-pressed="false">Gomme</button>
    <button class="big ghost" id="en-undo">↶</button>
    <button class="big ghost" id="en-clear">Tout effacer</button>
    <button class="big primary" id="en-check" style="flex:2 1 260px">Vérifier</button>
  </div>
  <div class="msg" id="en-wm"></div>
  <div class="enrow"><button class="big enok" id="en-wnext" hidden>▶</button></div>
</section>
<section class="view" id="en-end">
  <div class="enbig"><div class="pic" id="en-ep">🌟</div><div class="word" style="font-size:40px" id="en-et"></div></div>
  <div class="enrow"><button class="big enok" id="en-ehome">▶</button></div>
</section>`);

/* réglages Kamel (discret) : langue du sens, état des voix, sauvegarde en texte */
$('v-set').insertAdjacentHTML('beforeend',`
<div class="enkamel" id="en-kamel">
  <h3 style="font-size:22px">Anglais</h3>
  <label for="en-lang">Langue du sens des mots (modifiable à tout moment)</label>
  <select id="en-lang"><option value="ar">Arabe standard</option><option value="darija">Darija marocaine (si disponible, sinon arabe standard)</option></select>
  <p>La voix de la tablette lit l'arabe standard : en darija, le mot est affiché en darija mais lu avec la voix arabe standard.</p>
  <p id="en-voices"></p>
  <p id="en-prog-txt"></p>
  <div class="tools"><button class="big ghost" id="en-exp">Exporter la progression</button><button class="big ghost" id="en-imp">Importer</button></div>
  <textarea id="en-bk" placeholder="Texte de sauvegarde (copier / coller ici)"></textarea>
  <div class="msg" id="en-bkm"></div>
</div>`);
function paintKamel(){$('en-lang').value=ecfg.lang;
 $('en-voices').textContent='Voix anglaise : '+(vEn?'trouvée ('+vEn.name+')':'pas sur la tablette (voix en ligne Google utilisée, voir Réglages, Voix)')+' · Voix arabe : '+(vAr?'trouvée':'non trouvée');
 const known=Object.keys(prog.words).length;$('en-prog-txt').textContent='Jours faits : '+prog.days.length+' · mots vus : '+known+' · mots bien installés : '+Object.values(prog.words).filter(w=>w.box>=3).length}
$('en-lang').addEventListener('change',()=>{ecfg.lang=$('en-lang').value;LS.set('en-cfg',ecfg)});
$('opset').addEventListener('click',()=>{findVoices();paintKamel()});
$('en-exp').addEventListener('click',()=>{$('en-bk').value=JSON.stringify({v:1,prog,cfg:ecfg});$('en-bk').select();$('en-bkm').className='msg on info';$('en-bkm').textContent='Copie ce texte et garde-le (par exemple dans tes notes).'});
$('en-imp').addEventListener('click',()=>{try{const o=JSON.parse($('en-bk').value);if(!o||!o.prog||typeof o.prog.words!=='object')throw 0;prog=Object.assign({words:{},days:[],sess:null},o.prog);ecfg=Object.assign(ecfg,o.cfg||{});save();LS.set('en-cfg',ecfg);paintKamel();$('en-bkm').className='msg on good';$('en-bkm').textContent='Progression restaurée.'}catch(e){$('en-bkm').className='msg on try';$('en-bkm').textContent='Ce texte n\'est pas une sauvegarde valide.'}});

/* ---------- accueil anglais ---------- */
function open(){hush();A.title('L\'anglais');$('en-note').hidden=true;
 $('en-cards').innerHTML=THEMES.map(t=>`<button class="card" data-t="${t.id}"><span class="ico" style="font-size:52px">${t.ic}</span><span class="fr">${esc(t.t)}</span><span class="meta">${esc(t.sub)} · ${t.items.length}</span></button>`).join('');
 A.show('en');if(false)setTimeout(()=>{findVoices();if(!vEn)note('Pas de voix anglaise trouvée sur la tablette (voir Réglages).')},800)}
$('go-en').addEventListener('click',open);
$('en-cards').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;T=THEMES.find(t=>t.id===b.dataset.t);themeMenu()});
let T=null;
function themeMenu(){hush();A.title(T.t);$('en-ntitle').textContent=T.ic+' '+T.t;
 $('en-acts').innerHTML=[['voir','👀 Découvrir','Image et son'],['ecoute','👂 Écouter','Touche la bonne image'],['ecrire','✍️ Écrire','Au stylet']].map(a=>`<button class="mode" data-a="${a[0]}"><b>${a[1]}</b><span>${a[2]}</span></button>`).join('')+'<button class="mode" id="en-back"><b>← Retour</b></button>';
 A.show('en-n')}
$('en-acts').addEventListener('click',e=>{if(e.target.closest('#en-back')){open();return}const b=e.target.closest('[data-a]');if(!b)return;
 const k=b.dataset.a;S=null;if(k==='voir')runVoir(T.items,()=>themeMenu());else if(k==='ecoute')runQuiz(T.items.slice(),6,()=>themeMenu());else runWrite(shuffle(T.items).slice(0,5),()=>themeMenu())});
$('home').addEventListener('click',hush);

/* ---------- séance du jour : blocs courts, reprise là où elle s'est arrêtée ---------- */
let S=null;
function dueWords(){const t=today();return ALL.filter(i=>isSeen(i)&&W_(i.e).due<=t)}
function newWords(n){return ALL.filter(i=>!isSeen(i)).slice(0,n)}
function buildSession(){
 const nw=newWords(5),due=shuffle(dueWords()).slice(0,6);
 const steps=[];
 if(nw.length)steps.push({k:'voir',ids:nw.map(i=>i.e)});
 const quiz=[...nw,...due];if(quiz.length>=2)steps.push({k:'ecoute',ids:quiz.map(i=>i.e)});
 const wr=(nw.length?nw:due).slice(0,3);if(wr.length)steps.push({k:'ecrire',ids:wr.map(i=>i.e)});
 return {date:today(),steps,at:0}
}
const byId=ids=>ids.map(id=>ALL.find(i=>i.e===id)).filter(Boolean);
$('en-today').addEventListener('click',()=>{
 if(!prog.sess||prog.sess.date!==today()||prog.sess.at>=prog.sess.steps.length){prog.sess=buildSession();save()}
 S=prog.sess;nextStep()});
function nextStep(){
 if(!S||S.at>=S.steps.length){finishDay();return}
 const s=S.steps[S.at],items=byId(s.ids),done=()=>{S.at++;save();nextStep()};
 if(s.k==='voir')runVoir(items,done);else if(s.k==='ecoute')runQuiz(items,items.length,done);else runWrite(items,done)}
function finishDay(){hush();if(!prog.days.includes(today()))prog.days.push(today());S=null;save();
 $('en-et').textContent='Bravo ! 🎉';A.title('Bravo');A.show('en-end');say('Bravo!','en')}
$('en-ehome').addEventListener('click',open);

/* ---------- Découvrir ---------- */
let L=[],li=0,afterL=null;
function sylls(it){return it.s.split(' ').map((w,wi)=>w.split('-').map((sy,k)=>`<span style="color:${COL[(wi+k)%COL.length]}">${esc(sy)}</span>`).join('<span style="color:var(--soft)">·</span>')).join(' ')}
function runVoir(items,done){L=items;li=0;afterL=done;showVoir()}
function showVoir(){const it=L[li];A.title('🇬🇧');
 $('en-vc').textContent=(li+1)+' / '+L.length;$('en-vp').textContent=it.p;$('en-vw').innerHTML=sylls(it);$('en-va').textContent=meaning(it);
 {const GL=window.GL||{en2fr:{}};$('en-aide').innerHTML=window.AIDE?AIDE.html({fr:GL.en2fr[it.e]||''}):''}
 A.show('en-voir');setTimeout(()=>sayEn(it),250)}
$('en-vs').onclick=()=>sayEn(L[li]);$('en-vl').onclick=()=>sayEn(L[li],true);$('en-vm').onclick=()=>sayAr(L[li]);
$('en-vnext').onclick=()=>{review(L[li],true);if(li<L.length-1){li++;showVoir()}else{afterL()}};
/* Répéter à voix haute : elle s'enregistre (5 s max), l'appli redit le modèle puis rejoue sa voix. Rien n'est envoyé ni gardé. */
let mr=null,rch=[],rurl=null;
(window.__sourStops=window.__sourStops||[]).push(()=>{if(mr&&mr.state==='recording')mr.stop()});
$('en-vrec').onclick=async()=>{const m=$('en-vmsg');
 if(mr&&mr.state==='recording'){mr.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){m.className='msg on info';m.textContent='Cette tablette ne sait pas enregistrer la voix.';return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(st);rch=[];m.className='msg';
  mr.ondataavailable=e=>rch.push(e.data);
  mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());const b=new Blob(rch,{type:mr.mimeType||'audio/webm'});if(rurl)URL.revokeObjectURL(rurl);rurl=URL.createObjectURL(b);$('en-vrec').textContent='🎤 Répéter';sayEn(L[li]);setTimeout(()=>{try{new Audio(rurl).play()}catch(e){}},1800)};
  mr.start();$('en-vrec').textContent='⏹ Stop';setTimeout(()=>{if(mr&&mr.state==='recording')mr.stop()},5000)
 }catch(e){m.className='msg on info';m.textContent='Le micro n\'est pas autorisé. Autorise-le dans Chrome (cadenas à côté de l\'adresse).'}};
$('en-vstop').onclick=()=>{hush();open()};

/* ---------- Écouter : touche la bonne image ---------- */
let Q=null,Qd=null;
function runQuiz(items,n,done){Qd=done;Q={list:shuffle(items).slice(0,n),i:0,first:true,pool:ALL.filter(i=>isSeen(i)||items.includes(i))};showQ()}
function showQ(){const it=Q.list[Q.i];Q.first=true;Q.answered=false;
 $('en-qw').textContent=(Q.i+1)+' / '+Q.list.length;$('en-qword').hidden=true;
 const others=shuffle(Q.pool.filter(x=>x.e!==it.e&&x.p!==it.p)).slice(0,2),opts=shuffle([it,...others]);
 $('en-qc').innerHTML=opts.map(o=>`<button data-e="${esc(o.e)}">${esc(o.p)}</button>`).join('');
 $('en-qm').className='msg';$('en-qnext').hidden=true;
 $('en-qs').onclick=()=>sayEn(it);$('en-ql').onclick=()=>sayEn(it,true);
 A.show('en-q');setTimeout(()=>sayEn(it),300)}
$('en-qc').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b||Q.answered)return;const it=Q.list[Q.i];
 if(b.dataset.e===it.e){Q.answered=true;b.classList.add('good');review(it,Q.first);
  $('en-qword').hidden=false;$('en-qword').innerHTML=sylls(it);sayEn(it);
  const m=$('en-qm');m.className='msg on good';m.textContent=pick(BRAVO);
  const last=Q.i===Q.list.length-1;$('en-qnext').hidden=false;
  $('en-qnext').onclick=()=>{if(last)Qd();else{Q.i++;showQ()}};
 }else{Q.first=false;b.classList.add('soft');const m=$('en-qm');m.className='msg on info';m.textContent=pick(GENTLE);sayEn(it,true)}});

/* ---------- Écrire au stylet (copie de francais.js, lecture Google en anglais) ---------- */
const cv=$('en-cv'),ctx=cv.getContext('2d');
let strokes=[],cur=null,lines=1,dpr=1,penSeen=false,fs=60;
function sizePad(){const w=$('en-pad').clientWidth,lh=Math.max(120,Math.min(180,innerHeight*.18)),h=Math.round(lh*lines);dpr=Math.min(2,devicePixelRatio||1);
 cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);$('en-ghost').style.height=h+'px';
 fs=parseFloat(getComputedStyle($('en-ghost')).fontSize)||60;
 for(const d of $('en-ghost').children){d.style.height=lh+'px';d.style.paddingBottom=Math.max(0,lh*.32-fs*.22)+'px'}redraw()}
function redraw(){ctx.setTransform(dpr,0,0,dpr,0,0);const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines;ctx.clearRect(0,0,W,H);
 for(let k=0;k<lines;k++){const base=Math.round(lh*k+lh*.68)+.5,mid=Math.round(lh*k+lh*.68-fs*.52)+.5;
  ctx.strokeStyle='#e4d9bf';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(18,base);ctx.lineTo(W-18,base);ctx.stroke();
  ctx.strokeStyle='#efe6d0';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(18,mid);ctx.lineTo(W-18,mid);ctx.stroke()}
 ctx.setLineDash([]);ctx.strokeStyle='#1d1b16';ctx.lineCap='round';ctx.lineJoin='round';for(const s of strokes)drawStroke(s)}
function drawStroke(s){const p=s.p;if(!p.length)return;
 if(p.length===1){ctx.beginPath();ctx.arc(p[0][0],p[0][1],2.4,0,7);ctx.fillStyle='#1d1b16';ctx.fill();return}
 for(let k=1;k<p.length;k++){ctx.lineWidth=2.2+3*(p[k][3]||.5);ctx.beginPath();ctx.moveTo(p[k-1][0],p[k-1][1]);ctx.lineTo(p[k][0],p[k][1]);ctx.stroke()}}
function pos(e){const r=cv.getBoundingClientRect(),k=r.width?cv.offsetWidth/r.width:1;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k,Math.round(e.timeStamp),e.pressure||.5]}
function accept(e){if(e.pointerType==='pen'){penSeen=true;return true}if(e.pointerType==='mouse')return true;return A.cfg().finger||!penSeen}
let eraseMode=false,erasing=null,sdrag=false,ctxErase=false;
/* Gomme S Pen : même logique que index.html / francais.js (règle 'sour-pen', cas Samsung = pointermove buttons=1 sans pointerdown) */
const penRule=()=>LS.get('sour-pen',{})||{};
const penErase=e=>{const R=penRule();return ctxErase||(e.pointerType==='pen'&&((e.buttons&2)||(e.buttons&32)||e.button===2||e.button===5))||(!!R.mask&&(e.buttons&R.mask))||(!!R.ptype&&e.pointerType===R.ptype)};
const showErase=on=>$('en-pad').classList.toggle('erasing',!!on);
function eraseAt(x,y){const r=16,n=strokes.length;strokes=strokes.filter(s=>!s.p.some(q=>Math.abs(q[0]-x)<r&&Math.abs(q[1]-y)<r));if(strokes.length!==n)redraw()}
function eraseEv(e){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ev of(evs.length?evs:[e])){const q=pos(ev);eraseAt(q[0],q[1])}}
function setErase(on){eraseMode=on;$('en-eraser').setAttribute('aria-pressed',on);$('en-eraser').textContent=on?'Gomme activée':'Gomme';showErase(on)}
$('en-eraser').addEventListener('click',()=>setErase(!eraseMode));
cv.addEventListener('dragstart',e=>e.preventDefault());
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(!penRule().ctx)return;ctxErase=true;if(cur&&cur.p.length<6){strokes.splice(strokes.indexOf(cur),1);erasing=cur.id;cur=null;redraw()}showErase(true)});
cv.addEventListener('pointerdown',e=>{if(!accept(e))return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(eraseMode||penErase(e)){erasing=e.pointerId;showErase(true);eraseEv(e);return}
 cur={id:e.pointerId,p:[pos(e)]};strokes.push(cur);$('en-tip').style.display='none';redraw()});
cv.addEventListener('pointermove',e=>{
 if(erasing===e.pointerId){e.preventDefault();eraseEv(e);return}
 if(!cur&&e.pointerType==='pen'&&(e.buttons&1)){e.preventDefault();sdrag=true;showErase(true);eraseEv(e);return}
 if(!cur&&sdrag&&e.pointerType==='pen'&&!(e.buttons&1)){sdrag=false;showErase(eraseMode)}
 if(!cur&&e.pointerType==='pen')showErase(eraseMode||penErase(e));
 if(cur&&e.pointerId===cur.id&&penErase(e)){if(cur.p.length<6)strokes.splice(strokes.indexOf(cur),1);cur=null;erasing=e.pointerId;showErase(true);redraw();eraseEv(e);return}
 if(!cur||e.pointerId!==cur.id)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const q=pos(ev),l=cur.p[cur.p.length-1];if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])<1.2)continue;cur.p.push(q);ctx.lineWidth=2.2+3*(q[3]||.5);ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}});
const endS=e=>{ctxErase=false;if(erasing===e.pointerId){erasing=null;showErase(eraseMode);return}if(cur&&e.pointerId===cur.id){if(cur.p.length===1)redraw();cur=null}};
cv.addEventListener('pointerup',endS);cv.addEventListener('pointercancel',endS);
cv.addEventListener('pointerleave',()=>{if(!cur&&erasing==null){sdrag=false;showErase(eraseMode)}});
addEventListener('resize',()=>{if($('en-w').classList.contains('on'))sizePad()});

async function recog(){
 const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines,by=Array.from({length:lines},()=>[]);
 for(const s of strokes){if(!s.p.length)continue;const cy=s.p.reduce((a,q)=>a+q[1],0)/s.p.length;by[Math.max(0,Math.min(lines-1,Math.floor(cy/lh)))].push(s)}
 return Promise.all(by.filter(ss=>ss.length).map(async ss=>{
  const t0=ss[0].p[0][2],top=Math.min(...ss.map(s=>Math.min(...s.p.map(q=>q[1]))))-10;
  const ink=ss.map(s=>[s.p.map(q=>Math.round(q[0])),s.p.map(q=>Math.round(q[1]-top)),s.p.map(q=>q[2]-t0)]);
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
  try{const r=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:Math.round(W),writing_area_height:Math.round(lh+20)},ink,language:'en'}]})});
   const j=await r.json();if(j[0]!=='SUCCESS')throw new Error('refus');return(j[1][0][1]||[]).slice(0,8)}finally{clearTimeout(to)}}))}

/* comparaison indulgente : majuscules et ponctuation ignorées, 1 lettre d'écart = « presque » */
const toks=s=>s.toLowerCase().replace(/[’`]/g,"'").split(/\s+/).map(w=>w.replace(/[^a-z0-9']/g,'')).filter(Boolean);
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const wst=(e,g)=>e===g?'ok':(lev(e,g)<=1&&e.length>=3)||(lev(e,g)<=2&&e.length>=7)?'mid':lev(e,g)<=Math.ceil(e.length/2)?'bad':'no';
function compare(expected,got){
 const E=toks(expected),G=toks(got),n=E.length,m=G.length,cost={ok:0,mid:.4,bad:.8,no:9},D=[];
 for(let i=0;i<=n;i++){D[i]=new Array(m+1).fill(0);D[i][0]=i}for(let j=0;j<=m;j++)D[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+cost[wst(E[i-1],G[j-1])]);
 const words=new Array(n).fill('miss');let i=n,j=m,extra=0;
 while(i>0||j>0){if(i>0&&j>0){const s=wst(E[i-1],G[j-1]);if(D[i][j]===D[i-1][j-1]+cost[s]){words[i-1]=s;i--;j--;continue}}
  if(i>0&&D[i][j]===D[i-1][j]+1){i--;continue}extra++;j--}
 return{words,perfect:words.every(w=>w==='ok')&&extra===0,almost:words.every(w=>w==='ok'||w==='mid')&&extra===0,score:words.reduce((a,w)=>a+({ok:2,mid:1}[w]||0),0)-extra,read:got}}
function best(c,exp){if(!c.length)return null;const sel=c.map(()=>0),txt=()=>c.map((x,i)=>x[sel[i]]||'').join(' ');let cu=compare(exp,txt());
 for(let i=0;i<c.length;i++)for(let k=1;k<c[i].length;k++){const o=sel[i];sel[i]=k;const r=compare(exp,txt());if(r.score>cu.score)cu=r;else sel[i]=o}return compare(exp,txt())}

let WL=[],wi=0,Wd=null,wgot=0;
function runWrite(items,done){WL=items;wi=0;Wd=done;showW()}
const wcur=()=>WL[wi];
function splitLines(f){if(lines===1)return[f];const ws=f.split(' ');let b=1,df=1e9;for(let k=1;k<ws.length;k++){const x=ws.slice(0,k).join(' ').length,y=ws.slice(k).join(' ').length;if(Math.abs(x-y)<df){df=Math.abs(x-y);b=k}}return[ws.slice(0,b).join(' '),ws.slice(b).join(' ')]}
function renderW(res){const it=wcur(),el=$('en-wv');el.classList.remove('hid');let k=0;
 el.innerHTML=`<span style="font-size:1.4em">${esc(it.p)}</span> `+cible(it).split(' ').map(w=>{const n=toks(w).length,ss=res?res.words.slice(k,k+n):[];k+=n;const c=['miss','bad','mid','ok'].find(o=>ss.includes(o))||'';return `<span class="w ${c}">${esc(w)}</span>`}).join(' ')}
const cible=it=>it.w||it.e;
function showW(){const it=wcur();strokes=[];setErase(false);wgot=0;lines=cible(it).length>16?2:1;A.title('🇬🇧');
 $('en-ww').textContent=(wi+1)+' / '+WL.length;
 $('en-ghost').innerHTML=splitLines(cible(it)).map(t=>`<div class="gl">${esc(t)}</div>`).join('');
 $('en-wm').className='msg';$('en-wnext').hidden=true;$('en-check').disabled=false;$('en-check').textContent='Vérifier';$('en-tip').style.display='';
 renderW(null);A.show('en-w');requestAnimationFrame(sizePad);setTimeout(()=>sayEn(it),300)}
$('en-wlisten').onclick=()=>sayEn(wcur());$('en-wslow').onclick=()=>sayEn(wcur(),true);
$('en-undo').onclick=()=>{strokes.pop();redraw()};
$('en-clear').onclick=()=>{strokes=[];redraw();$('en-wm').className='msg';renderW(null)};
function wmsg(k,h){const m=$('en-wm');m.className='msg on '+k;m.innerHTML=h}
function okW(){if(!wgot){wgot=1;review(wcur(),true)}const last=wi===WL.length-1;const b=$('en-wnext');b.hidden=false;b.onclick=()=>{if(last)Wd();else{wi++;showW()}}}
$('en-check').addEventListener('click',async()=>{
 if(!strokes.length){wmsg('info','Écris d\'abord le mot avec le stylet ✍️');return}
 const b=$('en-check');b.disabled=true;b.innerHTML='<span class="wait"></span>';let res=null;
 try{res=best(await recog(),cible(wcur()))}catch(e){res=null}finally{b.disabled=false;b.textContent='Revérifier'}
 if(!res){renderW(null);wmsg('info','Je ne peux pas lire l\'écriture en ce moment (pas d\'internet ?). Compare toi-même avec le mot :');
  const nb=$('en-wnext');nb.hidden=false;nb.textContent='C\'est juste ✓';nb.onclick=()=>{if(!wgot){wgot=1;review(wcur(),true)}wmsg('good',pick(BRAVO));const last=wi===WL.length-1;if(last)Wd();else{wi++;showW()}};return}
 renderW(res);const read=`<small>L'appli a lu : « ${esc(res.read)||'—'} ». Tu peux gommer et revérifier autant de fois que tu veux.</small>`;
 if(res.perfect||res.almost){wmsg('good',pick(BRAVO)+(res.perfect?'':'<br>Presque parfait : regarde les lettres en orange.')+read);sayEn(wcur());okW()}
 else{wmsg('try','On essaie encore ? Les mots justes sont en vert.'+read)}});

window.EN={open,_t:{compare,toks,THEMES}};
})();

