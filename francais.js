/* Apprentissage du français : niveau A1, beaucoup d'aide à l'écoute, à la lecture et à l'écriture.
   Même esprit que la partie Coran : gros boutons, une chose à la fois, on peut recommencer sans fin.
   Dépend de window.APP (index.html) : show, title, cfg, home. */
(()=>{
const A=window.APP;if(!A)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- les notions ----------
   f : le français · p : l'image (emoji ou chiffre) · a : le sens en arabe · h : le son à repérer (notion « Les sons »)
   pic : true si les images suffisent à reconnaître le mot (sinon, à l'écoute, on choisit parmi des mots écrits) */
const NOTIONS=[
 {id:'salut',ic:'👋',t:'Se présenter',sub:'Bonjour, merci, au revoir',pic:false,items:[
  {f:'Bonjour',p:'☀️',a:'صَبَاحُ الْخَيْر'},{f:'Bonsoir',p:'🌙',a:'مَسَاءُ الْخَيْر'},{f:'Merci',p:'🙏',a:'شُكْراً'},
  {f:"S'il vous plaît",p:'🤲',a:'مِنْ فَضْلِكِ'},{f:'Au revoir',p:'👋',a:'مَعَ السَّلَامَة'},{f:'Oui',p:'👍',a:'نَعَم'},{f:'Non',p:'👎',a:'لَا'},
  {f:'Comment ça va ?',p:'🙂',a:'كَيْفَ حَالُكِ؟'},{f:'Ça va bien, merci.',p:'😊',a:'بِخَيْرٍ، شُكْراً'},{f:"Je m'appelle Amina.",p:'🙋‍♀️',a:'اِسْمِي أَمِينَة'}]},
 {id:'sons',ic:'🔤',t:'Les sons pour lire',sub:'ch, ou, oi, an… avec des images',pic:true,items:[
  {f:'le chat',h:'ch',p:'🐱',a:'الْقِطّ'},{f:'le loup',h:'ou',p:'🐺',a:'الذِّئْب'},{f:'le poisson',h:'oi',p:'🐟',a:'السَّمَكَة'},
  {f:'le gâteau',h:'eau',p:'🎂',a:'الْكَعْكَة'},{f:'le lapin',h:'in',p:'🐰',a:'الْأَرْنَب'},{f:'la lune',h:'u',p:'🌙',a:'الْقَمَر'},
  {f:'la maison',h:'ai',p:'🏠',a:'الْبَيْت'},{f:'le vélo',h:'é',p:'🚲',a:'الدَّرَّاجَة'},{f:'le soleil',h:'eil',p:'☀️',a:'الشَّمْس'},{f:'la maman',h:'an',p:'🤱',a:'الْأُمّ'}]},
 {id:'famille',ic:'👨‍👩‍👧',t:'La famille',sub:'Ma mère, mon fils, ma fille…',pic:false,items:[
  {f:'ma mère',p:'👵',a:'أُمِّي'},{f:'mon père',p:'👴',a:'أَبِي'},{f:'mon mari',p:'🧔',a:'زَوْجِي'},{f:'mon fils',p:'👦',a:'اِبْنِي'},
  {f:'ma fille',p:'👧',a:'اِبْنَتِي'},{f:'mon frère',p:'👨',a:'أَخِي'},{f:'ma sœur',p:'👩',a:'أُخْتِي'},{f:'mes enfants',p:'👧👦',a:'أَوْلَادِي'},{f:'le bébé',p:'👶',a:'الرَّضِيع'}]},
 {id:'nombres',ic:'🔢',t:'Les nombres',sub:'Compter de 1 à 10, puis 20, 50, 100',pic:true,items:[
  {f:'un',p:'1',a:'وَاحِد'},{f:'deux',p:'2',a:'اِثْنَان'},{f:'trois',p:'3',a:'ثَلَاثَة'},{f:'quatre',p:'4',a:'أَرْبَعَة'},{f:'cinq',p:'5',a:'خَمْسَة'},
  {f:'six',p:'6',a:'سِتَّة'},{f:'sept',p:'7',a:'سَبْعَة'},{f:'huit',p:'8',a:'ثَمَانِيَة'},{f:'neuf',p:'9',a:'تِسْعَة'},{f:'dix',p:'10',a:'عَشَرَة'},
  {f:'vingt',p:'20',a:'عِشْرُون'},{f:'cinquante',p:'50',a:'خَمْسُون'},{f:'cent',p:'100',a:'مِئَة'}]},
 {id:'jours',ic:'📅',t:'Les jours',sub:'Lundi, mardi… aujourd\'hui, demain',pic:false,items:[
  {f:'lundi',p:'1️⃣',a:'الِاثْنَيْن'},{f:'mardi',p:'2️⃣',a:'الثُّلَاثَاء'},{f:'mercredi',p:'3️⃣',a:'الْأَرْبِعَاء'},{f:'jeudi',p:'4️⃣',a:'الْخَمِيس'},
  {f:'vendredi',p:'5️⃣',a:'الْجُمُعَة'},{f:'samedi',p:'6️⃣',a:'السَّبْت'},{f:'dimanche',p:'7️⃣',a:'الْأَحَد'},{f:"aujourd'hui",p:'📍',a:'الْيَوْم'},{f:'demain',p:'➡️',a:'غَداً'}]},
 {id:'courses',ic:'🛒',t:'Les courses',sub:'Au marché, au magasin',pic:true,items:[
  {f:'le pain',p:'🥖',a:'الْخُبْز'},{f:'le lait',p:'🥛',a:'الْحَلِيب'},{f:'les œufs',p:'🥚',a:'الْبَيْض'},{f:'les pommes',p:'🍎',a:'التُّفَّاح'},
  {f:'les tomates',p:'🍅',a:'الطَّمَاطِم'},{f:'la viande',p:'🥩',a:'اللَّحْم'},{f:'le poisson',p:'🐟',a:'السَّمَك'},{f:"l'eau",p:'💧',a:'الْمَاء'},
  {f:'Combien ça coûte ?',p:'💶',a:'بِكَمْ هَذَا؟'},{f:'Un kilo, s\'il vous plaît.',p:'⚖️',a:'كِيلُو مِنْ فَضْلِكَ'}]},
 {id:'sante',ic:'🩺',t:'Chez le médecin',sub:'Dire où on a mal',pic:true,items:[
  {f:'le médecin',p:'🧑‍⚕️',a:'الطَّبِيب'},{f:'la pharmacie',p:'💊',a:'الصَّيْدَلِيَّة'},{f:"l'hôpital",p:'🏥',a:'الْمُسْتَشْفَى'},
  {f:"J'ai mal à la tête.",p:'🤕',a:'رَأْسِي يُؤْلِمُنِي'},{f:"J'ai mal au ventre.",p:'🤢',a:'بَطْنِي يُؤْلِمُنِي'},{f:"J'ai de la fièvre.",p:'🤒',a:'عِنْدِي حُمَّى'},
  {f:"J'ai rendez-vous.",p:'📋',a:'عِنْدِي مَوْعِد'},{f:"J'ai mal aux dents.",p:'🦷',a:'أَسْنَانِي تُؤْلِمُنِي'}]},
 {id:'aide',ic:'🆘',t:'Se débrouiller',sub:'Je ne comprends pas, répétez…',pic:true,items:[
  {f:'Je ne comprends pas.',p:'🤷‍♀️',a:'لَا أَفْهَم'},{f:'Vous pouvez répéter ?',p:'🔁',a:'هَلْ يُمْكِنُكَ أَنْ تُعِيدَ؟'},
  {f:"Parlez lentement, s'il vous plaît.",p:'🐢',a:'تَكَلَّمْ بِبُطْءٍ مِنْ فَضْلِكَ'},{f:'Où sont les toilettes ?',p:'🚻',a:'أَيْنَ الْمِرْحَاضُ؟'},
  {f:"J'ai besoin d'aide.",p:'🆘',a:'أَحْتَاجُ إِلَى مُسَاعَدَةٍ'},{f:"J'habite ici.",p:'🏡',a:'أَسْكُنُ هُنَا'},{f:'Je cherche le bus.',p:'🚌',a:'أَبْحَثُ عَنِ الْحَافِلَة'}]}
];
/* v2.0.15 : contenu supplémentaire (contenu-plus.js) */
(window.CONTENU_PLUS&&CONTENU_PLUS.fr||[]).forEach(x=>{const n=NOTIONS.find(y=>y.id===x.id);if(n){x.items.forEach(i=>{if(!n.items.some(j=>j.f===i.f))n.items.push(i)})}else if(x.t)NOTIONS.push(x)});
const ACTS=[
 {k:'voir',t:'1. Découvrir',d:'Je regarde l\'image, j\'écoute le mot, je le lis. Doucement, autant que je veux.'},
 {k:'ecoute',t:'2. Écouter',d:'J\'entends un mot et je touche la bonne réponse.',star:1},
 {k:'lire',t:'3. Lire',d:'Je lis le mot tout seul, sans le son, et je touche la bonne image.',star:1},
 {k:'copie',t:'4. Recopier',d:'Le mot est écrit en léger dans le cahier. J\'écris par-dessus avec le stylet.',star:1},
 {k:'dictee',t:'5. Dictée',d:'J\'entends le mot et je l\'écris de tête. Un indice est possible.',star:1}
];
const BRAVO=['Bravo, c\'est parfait ! 🌟','Très bien !','Excellent !','Magnifique, continuez comme ça !','Bravo, vous progressez !'];
const COURAGE=['Presque ! Regardez les mots en couleur et réessayez.','Très bon effort. Encore un petit essai ?','Pas de souci, on apprend en recommençant.'];
const QN=6; // questions par série

let prog=LS.get('fr-prog',{});
const nStars=N=>ACTS.filter(a=>a.star&&prog[N.id]&&prog[N.id][a.k]).length;
const maxStars=ACTS.filter(a=>a.star).length;
function done(N,k){(prog[N.id]=prog[N.id]||{})[k]=1;LS.set('fr-prog',prog)}

/* ---------- la voix ---------- */
let voice=null;
function findVoice(){voice=window.VOIX?VOIX.get('fr'):null}
function speak(t,slow){window.VOIX&&VOIX.say(t.replace(/\.$/,''),'fr',{slow,missing:()=>{const m=document.getElementById('fr-qm');if(m){m.className='msg on info';m.textContent='Pas de voix française et pas d\'internet : voir Réglages, Voix.'}}})}
const hush=()=>{window.VOIX&&VOIX.stop()};

/* ---------- écrans ---------- */
const css=`
#fr .ncard .ic{font-size:52px;line-height:1.1}
#fr .ncard{align-items:flex-start}
.frbig{background:var(--paper);border:2px solid var(--line);border-radius:22px;padding:22px;text-align:center}
.frbig .pic{font-size:clamp(90px,16vw,150px);line-height:1.15}
.frbig .pic.num{font-weight:700;color:var(--lapis2)}
.frbig .word{font-size:clamp(40px,7vw,64px);font-weight:700;line-height:1.2;margin:6px 0;user-select:text;-webkit-user-select:text}
.frbig .word mark{background:#fbefd7;color:var(--bad);border-radius:8px;padding:0 .08em}
.frbig .ar{font-size:30px;color:var(--soft);line-height:1.6}
.frbig .count{color:var(--soft);font-size:18px}
.frrow{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px}
.frrow .big{flex:1 1 200px}
.choices{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-top:16px}
.choices button{min-height:150px;background:var(--paper);border:3px solid var(--line);border-radius:22px;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:12px}
.choices .p{font-size:76px;line-height:1.1}
.choices .p.num{font-size:64px;font-weight:700;color:var(--lapis2)}
.choices .w{font-size:32px;font-weight:700}
.choices .ar{font-size:28px;color:var(--soft);line-height:1.5}
.choices button.good{border-color:var(--ok);background:#e3f1e8}
.choices button.bad{border-color:var(--bad);background:#f8e1dc;opacity:.6}
.qprompt{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.qprompt .word{font-size:clamp(40px,7vw,64px);font-weight:700}
.frv{font-family:inherit;font-size:clamp(30px,5vw,44px);direction:ltr;line-height:1.5;gap:0 .3em}
.frv .p{font-size:1.2em}
#fr-pad .ghosttxt{font-family:"Atkinson Hyperlegible",system-ui,sans-serif;color:rgba(31,78,140,.16);font-size:clamp(44px,7vw,72px);line-height:1;justify-content:flex-start;padding:0 16px}
#fr-pad .gl{display:flex;align-items:flex-end;justify-content:center}
#fr-eraser[aria-pressed=true]{background:var(--gold);color:#fff;border-color:var(--gold)}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.querySelector('main').insertAdjacentHTML('beforeend',`
<section class="view" id="fr">
  <h2>Apprendre le français</h2>
  <p class="lead">Choisissez un thème. On écoute, on lit, puis on écrit. Touchez 🔊 autant de fois que vous voulez.</p>
  <div class="cards" id="fr-cards"></div>
</section>
<section class="view" id="fr-n">
  <h2 id="fr-ntitle"></h2>
  <p class="lead">Que voulez-vous faire ? Commencez par « Découvrir ».</p>
  <div class="modes" id="fr-acts"></div>
</section>
<section class="view" id="fr-voir">
  <div class="frbig"><div class="count" id="fr-vc"></div><div class="pic" id="fr-vp"></div><div class="word" id="fr-vw"></div><div class="ar" id="fr-va"></div></div>
  <div id="fr-aide"></div>
  <div class="frrow"><button class="big primary" id="fr-vs">🔊 Écouter</button><button class="big ghost" id="fr-vl">🐢 Lentement</button></div>
  <div class="frrow"><button class="big ghost" id="fr-vprev">← Avant</button><button class="big primary" id="fr-vnext">Suivant →</button></div>
</section>
<section class="view" id="fr-q">
  <div class="top"><span class="where" id="fr-qw"></span></div>
  <div class="frbig qprompt" id="fr-qp"></div>
  <div class="choices" id="fr-qc"></div>
  <div class="msg" id="fr-qm"></div>
  <div class="next" id="fr-qn"></div>
</section>
<section class="view" id="fr-w">
  <div class="top"><span class="where" id="fr-ww"></span>
    <button class="big ghost" id="fr-wlisten">🔊 Écouter</button><button class="big ghost" id="fr-wslow">🐢</button><button class="big ghost" id="fr-whint">Indice</button></div>
  <div class="verse frv" id="fr-wv"></div>
  <div class="pad" id="fr-pad"><canvas id="fr-cv"></canvas><div class="ghosttxt" id="fr-ghost"></div><span class="tip" id="fr-tip">Écrivez ici avec le stylet</span></div>
  <div class="tools">
    <button class="big ghost" id="fr-eraser" aria-pressed="false">Gomme</button>
    <button class="big ghost" id="fr-undo">↶ Annuler</button>
    <button class="big ghost" id="fr-clear">Tout effacer</button>
    <button class="big primary" id="fr-check" style="flex:2 1 260px">Vérifier</button>
  </div>
  <div class="msg" id="fr-wm"></div>
  <div class="next" id="fr-wn"></div>
</section>`);

let N=null;
function open(){hush();A.title('Apprendre le français');
  $('fr-cards').innerHTML=NOTIONS.map(n=>{const s=nStars(n);return `<button class="card ncard" data-n="${n.id}"><span class="ic">${n.ic}</span><span class="fr">${esc(n.t)}</span><span class="meta">${esc(n.sub)} · ${n.items.length} mots</span><span class="stars" aria-label="${s} activités réussies sur ${maxStars}">${'★'.repeat(s)+'☆'.repeat(maxStars-s)}</span></button>`}).join('');
  A.show('fr');
}
$('fr-cards').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;N=NOTIONS.find(n=>n.id===b.dataset.n);openNotion()});
function openNotion(){hush();A.title(N.t);$('fr-ntitle').textContent=N.ic+' '+N.t;
  $('fr-acts').innerHTML=ACTS.map(a=>`<button class="mode" data-a="${a.k}"><b>${a.t}${a.star&&prog[N.id]&&prog[N.id][a.k]?' <span class="stars">★</span>':''}</b><span>${esc(a.d)}</span></button>`).join('')+
    `<button class="mode" id="fr-back"><b>← Autres thèmes</b><span>Revenir à la liste des thèmes du français.</span></button>`;
  A.show('fr-n');
}
$('fr-acts').addEventListener('click',e=>{if(e.target.closest('#fr-back')){open();return}const b=e.target.closest('[data-a]');if(!b)return;const k=b.dataset.a;
  if(k==='voir')startVoir();else if(k==='ecoute'||k==='lire')startQuiz(k);else startWrite(k)});
$('home').addEventListener('click',hush);

/* mot avec le son à repérer surligné */
function wordHTML(it){if(!it.h)return esc(it.f);const sp=it.f.indexOf(' ')+1,i=it.f.indexOf(it.h,sp);if(i<0)return esc(it.f);return esc(it.f.slice(0,i))+'<mark>'+esc(it.h)+'</mark>'+esc(it.f.slice(i+it.h.length))}
const isNum=p=>/^\d+$/.test(p);

/* ---------- 1. Découvrir ---------- */
let vi=0;
function startVoir(){vi=0;showVoir()}
function showVoir(){const it=N.items[vi];
  $('fr-vc').textContent=(vi+1)+' / '+N.items.length;$('fr-vp').textContent=it.p||'🗓️';$('fr-vp').className='pic'+(isNum(it.p)?' num':'');
  $('fr-vw').innerHTML=wordHTML(it)+(it.h?`<div style="font-size:22px;color:var(--soft);font-weight:400">le son « ${esc(it.h)} »</div>`:'');$('fr-va').textContent=it.a;
  $('fr-vprev').disabled=vi===0;$('fr-vnext').textContent=vi===N.items.length-1?'Terminé ✓':'Suivant →';
  {const GL=window.GL||{fr2en:{}};$('fr-aide').innerHTML=window.AIDE?AIDE.html({en:GL.fr2en[it.f]||''}):''}
  A.show('fr-voir');setTimeout(()=>speak(it.f),250);
}
$('fr-vs').addEventListener('click',()=>speak(N.items[vi].f));
$('fr-vl').addEventListener('click',()=>speak(N.items[vi].f,true));
$('fr-vprev').addEventListener('click',()=>{if(vi>0){vi--;showVoir()}});
$('fr-vnext').addEventListener('click',()=>{if(vi<N.items.length-1){vi++;showVoir()}else{done(N,'voir');openNotion()}});

/* ---------- 2 et 3. Écouter / Lire ---------- */
let Q=null;
function startQuiz(k){Q={k,list:shuffle(N.items).slice(0,QN),i:0,ok:0,first:true};showQ()}
function showQ(){const it=Q.list[Q.i];Q.first=true;
  $('fr-qw').textContent=(Q.k==='ecoute'?'Écoutez puis touchez la bonne réponse':'Lisez puis touchez la bonne image')+' · '+(Q.i+1)+' / '+Q.list.length;
  $('fr-qp').innerHTML=Q.k==='ecoute'?'<button class="big primary" id="fr-qs" style="min-height:96px;font-size:28px">🔊 Écouter</button><button class="big ghost" id="fr-ql" style="min-height:96px">🐢 Lentement</button>':`<span class="word">${wordHTML(it)}</span>`;
  const others=shuffle(N.items.filter(x=>x!==it&&!(it.p&&x.p===it.p)&&x.a!==it.a)).slice(0,2),opts=shuffle([it,...others]);
  const asWord=Q.k==='ecoute'&&!N.pic;
  $('fr-qc').innerHTML=opts.map(o=>`<button data-f="${esc(o.f)}">${asWord?`<span class="w">${esc(o.f)}</span>`:`<span class="p${isNum(o.p)?' num':''}">${esc(o.p)}</span>`}${Q.k==='lire'||!N.pic&&!asWord?`<span class="ar">${esc(o.a)}</span>`:''}</button>`).join('');
  $('fr-qm').className='msg';$('fr-qn').innerHTML='';
  if($('fr-qs')){$('fr-qs').onclick=()=>speak(it.f);$('fr-ql').onclick=()=>speak(it.f,true)}
  A.show('fr-q');if(Q.k==='ecoute')setTimeout(()=>speak(it.f),300);
}
$('fr-qc').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||Q.answered)return;const it=Q.list[Q.i];
  if(b.dataset.f===it.f){b.classList.add('good');Q.answered=true;if(Q.first)Q.ok++;speak(it.f);
    qmsg('good',pick(BRAVO)+`<br><b>${esc(it.f)}</b> · <span class="ar">${esc(it.a)}</span>`);
    const last=Q.i===Q.list.length-1;$('fr-qn').innerHTML=`<button class="big primary" id="fr-qnext">${last?'Voir le résultat':'Suivant →'}</button>`;
    $('fr-qnext').onclick=()=>{Q.answered=false;if(last)endQuiz();else{Q.i++;showQ()}};
  }else{b.classList.add('bad');Q.first=false;qmsg('try','Pas tout à fait. '+(Q.k==='ecoute'?'Écoutez encore et réessayez.':'Relisez doucement et réessayez.'))}
});
function qmsg(k,h){const m=$('fr-qm');m.className='msg on '+k;m.innerHTML=h}
function endQuiz(){const good=Q.ok>=Math.ceil(Q.list.length*.6);if(good)done(N,Q.k);
  $('fr-qw').textContent='Fin de la série';
  $('fr-qp').innerHTML=`<div><div style="font-size:64px">${good?'🌟':'💪'}</div><div class="word" style="font-size:34px">${Q.ok} / ${Q.list.length} du premier coup</div></div>`;
  $('fr-qc').innerHTML='';qmsg(good?'good':'info',good?'Bravo ! Une étoile pour ce thème.':'Bon travail. Refaites « Découvrir » puis réessayez, ça viendra.');
  $('fr-qn').innerHTML='<button class="big primary" id="fr-qa">Recommencer</button><button class="big ghost" id="fr-qb">← Retour au thème</button>';
  $('fr-qa').onclick=()=>startQuiz(Q.k);$('fr-qb').onclick=openNotion;
}

/* ---------- 4 et 5. Recopier / Dictée : zone d'écriture ---------- */
const cv=$('fr-cv'),ctx=cv.getContext('2d');
let strokes=[],cur=null,lines=1,dpr=1,penSeen=false,fs=60;
function sizePad(){
  const w=$('fr-pad').clientWidth,lh=Math.max(120,Math.min(180,innerHeight*.18)),h=Math.round(lh*lines);dpr=Math.min(2,devicePixelRatio||1);
  cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);$('fr-ghost').style.height=h+'px';
  // le modèle léger est posé exactement sur la ligne d'écriture, la ligne pointillée marque la hauteur des petites lettres
  fs=parseFloat(getComputedStyle($('fr-ghost')).fontSize)||60;
  for(const d of $('fr-ghost').children){d.style.height=lh+'px';d.style.paddingBottom=Math.max(0,lh*.32-fs*.22)+'px'}
  redraw();
}
function redraw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines;ctx.clearRect(0,0,W,H);
  for(let k=0;k<lines;k++){const base=Math.round(lh*k+lh*.68)+.5,mid=Math.round(lh*k+lh*.68-fs*.52)+.5;
    ctx.strokeStyle='#e4d9bf';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(18,base);ctx.lineTo(W-18,base);ctx.stroke();
    ctx.strokeStyle='#efe6d0';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(18,mid);ctx.lineTo(W-18,mid);ctx.stroke()}
  ctx.setLineDash([]);ctx.strokeStyle='#c9b993';for(let k=1;k<lines;k++){const y=Math.round(lh*k)+.5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  ctx.strokeStyle='#1d1b16';ctx.lineCap='round';ctx.lineJoin='round';for(const s of strokes)drawStroke(s);
}
function drawStroke(s){const p=s.p;if(!p.length)return;
  if(p.length===1){ctx.beginPath();ctx.arc(p[0][0],p[0][1],2.4,0,7);ctx.fillStyle='#1d1b16';ctx.fill();return}
  for(let k=1;k<p.length;k++){ctx.lineWidth=2.2+3*(p[k][3]||.5);ctx.beginPath();ctx.moveTo(p[k-1][0],p[k-1][1]);ctx.lineTo(p[k][0],p[k][1]);ctx.stroke()}}
function pos(e){const r=cv.getBoundingClientRect(),k=r.width?cv.offsetWidth/r.width:1;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k,Math.round(e.timeStamp),e.pressure||.5]}
function accept(e){if(e.pointerType==='pen'){penSeen=true;return true}if(e.pointerType==='mouse')return true;return A.cfg().finger||!penSeen}
let eraseMode=false,erasing=null,sdrag=false,ctxErase=false;
/* Copie de la gomme du Coran (index.html), même réglage 'sour-pen' : à garder identique.
   Gomme du S Pen (même approche que le carnet maths) :
   1. bouton Gomme à l'écran ;
   2. bout gomme d'un stylet (bit 32) ou bouton latéral vu comme « clic droit » (bit 2, button 2 ou 5) ;
   3. S Pen Samsung (Galaxy Tab, Chrome) : bouton enfoncé + contact = AUCUN pointerdown, seulement des
      pointermove avec buttons=1 et pression 0. Un vrai trait commence toujours par pointerdown : donc un
      pointermove « posé » sans trait en cours = le bouton est enfoncé, on gomme ;
   4. règle apprise sur cette tablette par le test « Régler le bouton du S Pen » (Réglages). */
const penRule=()=>LS.get('sour-pen',{})||{};
const penErase=e=>{const R=penRule();return ctxErase
  ||(e.pointerType==='pen'&&((e.buttons&2)||(e.buttons&32)||e.button===2||e.button===5))
  ||(!!R.mask&&(e.buttons&R.mask))||(!!R.ptype&&e.pointerType===R.ptype)};
const showErase=on=>$('fr-pad').classList.toggle('erasing',!!on);
function eraseAt(x,y){const r=16,n=strokes.length;strokes=strokes.filter(s=>!s.p.some(q=>Math.abs(q[0]-x)<r&&Math.abs(q[1]-y)<r));if(strokes.length!==n)redraw()}
function eraseEv(e){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ev of(evs.length?evs:[e])){const q=pos(ev);eraseAt(q[0],q[1])}}
function setErase(on){eraseMode=on;$('fr-eraser').setAttribute('aria-pressed',on);$('fr-eraser').textContent=on?'Gomme activée':'Gomme';showErase(on)}
$('fr-eraser').addEventListener('click',()=>setErase(!eraseMode));
// bouton du stylet : la tablette peut lancer une sélection de texte ou un menu ; on les bloque sur le cahier
document.addEventListener('selectstart',e=>{const t=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;if(t&&t.closest&&t.closest('.pad'))e.preventDefault()});
cv.addEventListener('dragstart',e=>e.preventDefault());
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(!penRule().ctx)return;ctxErase=true;
  if(cur&&cur.p.length<6){strokes.splice(strokes.indexOf(cur),1);erasing=cur.id;cur=null;redraw()}showErase(true)});
cv.addEventListener('pointerdown',e=>{if(!accept(e))return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(eraseMode||penErase(e)){erasing=e.pointerId;showErase(true);eraseEv(e);return}
  cur={id:e.pointerId,p:[pos(e)]};strokes.push(cur);$('fr-tip').style.display='none';redraw()});
cv.addEventListener('pointermove',e=>{
  if(erasing===e.pointerId){e.preventDefault();eraseEv(e);return}
  // cas Samsung : stylet « posé » (buttons=1) sans pointerdown = bouton latéral enfoncé
  if(!cur&&e.pointerType==='pen'&&(e.buttons&1)){e.preventDefault();sdrag=true;showErase(true);eraseEv(e);return}
  if(!cur&&sdrag&&e.pointerType==='pen'&&!(e.buttons&1)){sdrag=false;showErase(eraseMode)}
  if(!cur&&e.pointerType==='pen')showErase(eraseMode||penErase(e)); // survol bouton enfoncé : le cahier passe en gomme
  if(cur&&e.pointerId===cur.id&&penErase(e)){if(cur.p.length<6)strokes.splice(strokes.indexOf(cur),1);cur=null;erasing=e.pointerId;showErase(true);redraw();eraseEv(e);return}
  if(!cur||e.pointerId!==cur.id)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const q=pos(ev),l=cur.p[cur.p.length-1];if(Math.abs(q[0]-l[0])+Math.abs(q[1]-l[1])<1.2)continue;cur.p.push(q);ctx.lineWidth=2.2+3*(q[3]||.5);ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}});
const endS=e=>{ctxErase=false;if(erasing===e.pointerId){erasing=null;showErase(eraseMode);return}if(cur&&e.pointerId===cur.id){if(cur.p.length===1)redraw();cur=null}};
cv.addEventListener('pointerup',endS);cv.addEventListener('pointercancel',endS);
cv.addEventListener('pointerleave',()=>{if(!cur&&erasing==null){sdrag=false;showErase(eraseMode)}});
addEventListener('resize',()=>{if($('fr-w').classList.contains('on'))sizePad()});

/* ---------- lecture de l'écriture (Google, français) ---------- */
async function recog(){
  const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines,by=Array.from({length:lines},()=>[]);
  for(const s of strokes){if(!s.p.length)continue;const cy=s.p.reduce((a,q)=>a+q[1],0)/s.p.length;by[Math.max(0,Math.min(lines-1,Math.floor(cy/lh)))].push(s)}
  return Promise.all(by.filter(ss=>ss.length).map(async ss=>{
    const t0=ss[0].p[0][2],top=Math.min(...ss.map(s=>Math.min(...s.p.map(q=>q[1]))))-10;
    const ink=ss.map(s=>[s.p.map(q=>Math.round(q[0])),s.p.map(q=>Math.round(q[1]-top)),s.p.map(q=>q[2]-t0)]);
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
    try{const r=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:Math.round(W),writing_area_height:Math.round(lh+20)},ink,language:'fr'}]})});
      const j=await r.json();if(j[0]!=='SUCCESS')throw new Error('refus');return (j[1][0][1]||[]).slice(0,8);
    }finally{clearTimeout(to)}
  }));
}

/* ---------- comparaison, mot par mot ----------
   vert : juste · orange : presque (accent oublié, une lettre) · rouge : à revoir · pointillés : oublié
   Les majuscules et la ponctuation ne comptent pas. */
const deacc=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');
const toks=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/'/g,"' ").split(/[\s\-]+/).map(w=>w.replace(/[^\p{L}\p{N}]/gu,'')).filter(Boolean);
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function wstate(e,g){if(e===g)return'ok';const de=deacc(e),dg=deacc(g);if(de===dg)return'acc';const l=lev(de,dg);return(l===1&&de.length>=3)||(l===2&&de.length>=7)?'mid':l<=Math.ceil(de.length/2)?'bad':'no'}
function compareFr(expected,got){
  const E=toks(expected),G=toks(got),n=E.length,m=G.length,cost={ok:0,acc:.2,mid:.4,bad:.8,no:9},D=[];
  for(let i=0;i<=n;i++){D[i]=new Array(m+1).fill(0);D[i][0]=i}for(let j=0;j<=m;j++)D[0][j]=j;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+cost[wstate(E[i-1],G[j-1])]);
  const words=new Array(n).fill('miss'),accW=new Array(n).fill(0);let i=n,j=m,extra=0;
  while(i>0||j>0){
    if(i>0&&j>0){const s=wstate(E[i-1],G[j-1]);if(D[i][j]===D[i-1][j-1]+cost[s]){words[i-1]=s==='acc'?'mid':s;if(s==='acc')accW[i-1]=1;i--;j--;continue}}
    if(i>0&&D[i][j]===D[i-1][j]+1){i--;continue}
    extra++;j--;
  }
  // un accent oublié (é, ç, œ…) compte comme réussi : on le montre en orange, sans bloquer
  const acc=accW.some(Boolean);
  return {words,perfect:words.every((w,k)=>w==='ok'||accW[k])&&extra===0,score:words.reduce((a,w)=>a+({ok:2,mid:1}[w]||0),0)-extra,acc,read:got};
}
function bestFr(cands,expected){
  if(!cands.length)return null;const sel=cands.map(()=>0),txt=()=>cands.map((c,i)=>c[sel[i]]||'').join(' ');
  let cur=compareFr(expected,txt());
  for(let i=0;i<cands.length;i++)for(let k=1;k<cands[i].length;k++){const o=sel[i];sel[i]=k;const r=compareFr(expected,txt());if(r.score>cur.score)cur=r;else sel[i]=o}
  return compareFr(expected,txt());
}

/* ---------- déroulé de l'écriture ---------- */
let W=null;
function startWrite(k){W={k,list:shuffle(N.items).slice(0,5),i:0,ok:0};showW()}
const cur_=()=>W.list[W.i];
// mot affiché tel qu'écrit ; chaque morceau prend la pire couleur de ses parties (« m'appelle » = m + appelle)
const WORST=['miss','bad','mid','ok'];
function renderW(res){
  const it=cur_(),el=$('fr-wv'),pic=it.p?`<span class="p">${esc(it.p)}</span> `:'';
  if(W.k==='copie'||res){el.classList.remove('hid');let k=0;
    el.innerHTML=pic+it.f.split(' ').map(w=>{const n=toks(w).length,ss=res?res.words.slice(k,k+n):[];k+=n;const c=WORST.find(o=>ss.includes(o))||'';return `<span class="w ${c}">${esc(w)}</span>`}).join(' ');
  }else if(W.hint>0){const f=it.f,full=W.hint>=f.length;el.classList.remove('hid');el.innerHTML=pic+`<span class="w hint">${esc(f.slice(0,W.hint))}${full?'':'…'}</span>`}
  else{el.classList.add('hid');el.innerHTML=`<span>${it.p?esc(it.p)+' ':''}Écoutez 🔊 puis écrivez le mot de tête. Besoin d'aide ? Touchez « Indice ».</span>`}
}
function showW(){
  const it=cur_();W.hint=0;W.tries=0;W.got=0;strokes=[];setErase(false);
  lines=it.f.length>16?2:1;
  $('fr-ww').textContent=(W.k==='copie'?'Recopier':'Dictée')+' · '+(W.i+1)+' / '+W.list.length;
  $('fr-whint').hidden=W.k==='copie';
  $('fr-ghost').innerHTML=W.k==='copie'?splitLines(it.f).map(t=>`<div class="gl">${esc(t)}</div>`).join(''):'';
  $('fr-wm').className='msg';$('fr-wn').innerHTML='';$('fr-check').disabled=false;$('fr-check').textContent='Vérifier';$('fr-tip').style.display='';
  renderW(null);A.show('fr-w');requestAnimationFrame(sizePad);setTimeout(()=>speak(it.f),300);
}
function splitLines(f){if(lines===1)return[f];const ws=f.split(' ');let best=1,diff=1e9;for(let k=1;k<ws.length;k++){const a=ws.slice(0,k).join(' ').length,b=ws.slice(k).join(' ').length;if(Math.abs(a-b)<diff){diff=Math.abs(a-b);best=k}}
  return [ws.slice(0,best).join(' '),ws.slice(best).join(' ')]}
$('fr-wlisten').addEventListener('click',()=>speak(cur_().f));
$('fr-wslow').addEventListener('click',()=>speak(cur_().f,true));
$('fr-whint').addEventListener('click',()=>{W.hint=Math.min(cur_().f.length,W.hint+2);renderW(null)});
$('fr-undo').addEventListener('click',()=>{strokes.pop();redraw()});
$('fr-clear').addEventListener('click',()=>{strokes=[];redraw();$('fr-wm').className='msg';renderW(null)});
function wmsg(k,h){const m=$('fr-wm');m.className='msg on '+k;m.innerHTML=h}
$('fr-check').addEventListener('click',async()=>{
  if(!strokes.length){wmsg('info','Écrivez d\'abord le mot dans le cahier avec le stylet ✍️');return}
  const b=$('fr-check');b.disabled=true;b.innerHTML='<span class="wait"></span> Je lis…';$('fr-wm').className='msg';$('fr-wn').innerHTML='';
  let res=null;try{res=bestFr(await recog(),cur_().f)}catch(e){res=null}finally{b.disabled=false;b.textContent='Revérifier'}
  W.tries++;
  if(!res){selfCheck();return}
  renderW(res);
  const nb={ok:0,mid:0,bad:0,miss:0};res.words.forEach(w=>nb[w]++);
  const read=`<small>Vérification n° ${W.tries}. Vous pouvez corriger avec la gomme puis revérifier.<br>L'appli a lu : « ${esc(res.read)||'—'} »</small>`;
  if(res.perfect){if(!W.got){W.got=1;W.ok++}wmsg('good',pick(BRAVO)+(res.acc?'<br>Petit détail : regardez les accents en orange (é è à ç œ).':'')+read);speak(cur_().f);nextW(true)}
  else{const parts=[];if(nb.mid)parts.push(nb.mid+' presque juste'+(nb.mid>1?'s':'')+' (orange'+(res.acc?' : regardez les accents é è à ç':'')+')');if(nb.bad)parts.push(nb.bad+' à revoir (rouge)');if(nb.miss)parts.push(nb.miss+' oublié'+(nb.miss>1?'s':'')+' (pointillés)');
    wmsg('try',pick(COURAGE)+(nb.ok?`<br>${nb.ok} mot${nb.ok>1?'s':''} juste${nb.ok>1?'s':''} en vert 👍`:'')+(parts.length?'<br>'+parts.join(' · '):'')+read);nextW(false)}
});
function selfCheck(){
  const el=$('fr-wv');el.classList.remove('hid');el.innerHTML=`<span class="w">${esc(cur_().f)}</span>`;
  wmsg('info','Je n\'arrive pas à lire l\'écriture en ce moment (pas d\'internet ?). Comparez vous-même avec le mot affiché :');
  $('fr-wn').innerHTML='<button class="big goldb" id="fr-selfok">C\'est juste ✓</button><button class="big ghost" id="fr-again">Je recommence</button>';
  $('fr-selfok').onclick=()=>{if(!W.got){W.got=1;W.ok++}wmsg('good',pick(BRAVO));nextW(true)};$('fr-again').onclick=againW;
}
function againW(){strokes=[];W.hint=0;W.tries=0;redraw();$('fr-check').textContent='Vérifier';$('fr-wm').className='msg';$('fr-wn').innerHTML='';$('fr-tip').style.display='';renderW(null)}
function nextW(ok){const last=W.i===W.list.length-1;
  $('fr-wn').innerHTML=`<button class="big ${ok?'ghost':'primary'}" id="fr-again">${ok?'Encore une fois':'Recommencer ce mot'}</button>`+(ok||!last?`<button class="big ${ok?'primary':'ghost'}" id="fr-wnext">${last?'Terminer 🎉':ok?'Mot suivant →':'Passer à la suite'}</button>`:'');
  $('fr-again').onclick=againW;if($('fr-wnext'))$('fr-wnext').onclick=()=>{if(last)endW();else{W.i++;showW()}};
}
function endW(){const good=W.ok>=Math.ceil(W.list.length*.6);if(good)done(N,W.k);
  const el=$('fr-wv');el.classList.remove('hid');el.innerHTML=`<div class="party"><div style="font-size:56px">${good?'🌟':'💪'}</div><div style="font-size:24px">${W.ok} / ${W.list.length} mots réussis. ${good?'Bravo, une étoile !':'Continuez, ça vient !'}</div></div>`;
  strokes=[];redraw();$('fr-wm').className='msg';$('fr-ghost').innerHTML='';
  $('fr-wn').innerHTML='<button class="big primary" id="fr-wa">Recommencer</button><button class="big ghost" id="fr-wb">← Retour au thème</button>';
  $('fr-wa').onclick=()=>startWrite(W.k);$('fr-wb').onclick=openNotion;
}

/* bug 9 : prénom réglable (sour-prenom) dans les phrases, phrase neutre si vide */
(function(){const g=k=>{try{const v=localStorage.getItem(k);return v==null?'':JSON.parse(v)}catch(e){return ''}};const p=g('sour-prenom');NOTIONS.forEach(th=>(th.items||[]).forEach(it=>{if(typeof it.f==='string'&&it.f.indexOf('Amina')>=0)it.f=p?it.f.replace(/Amina/g,p):'Je me présente.'}))})();
window.FR={open,_t:{compareFr,toks,NOTIONS}};
})();
