/* Consolidation de l'arabe (v1.5.0) : mini-bilan caché, carte de compétences (vue par Kamel seulement), séance du jour adaptative,
   révision espacée cachée, aucune sanction. Dépend de window.APP (index.html) : show, title, cfg, home.
   NB : la zone d'écriture (gomme S Pen, clé 'sour-pen') est une 4e copie, préfixe ar-. Si la gomme est corrigée un jour : index.html, francais.js, anglais.js ET arabe.js.
   Correction : Google Input Tools (langue ar) ; si la clé Gemini est saisie dans Réglages, Gemini sert de secours. Sans clé ni internet, tout fonctionne (comparaison seule). */
(()=>{
const A=window.APP;if(!A)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- contenu ----------
   Lettres : [glyphe, nom, famille de forme (couleur), mot exemple (voyellé), image, sens français, non-liante]
   Mots : [simple, voyellé, image, français]   (à faire relire par un locuteur : tachkil et sens) */
const FAMCOL=['#1f4e8c','#b8862b','#2e7d4f','#8b3f8b','#c0562b','#2a7f8f','#7a5c2e','#9c2f4a'];
const LET=[
['ا','أَلِف',7,'أَسَد','🦁','lion',1],['ب','بَاء',0,'بَطَّة','🦆','canard'],['ت','تَاء',0,'تُفَّاحَة','🍎','pomme'],['ث','ثَاء',0,'ثَعْلَب','🦊','renard'],
['ج','جِيم',1,'جَمَل','🐪','chameau'],['ح','حَاء',1,'حِصَان','🐴','cheval'],['خ','خَاء',1,'خَرُوف','🐑','mouton'],['د','دَال',2,'دَجَاجَة','🐔','poule',1],
['ذ','ذَال',2,'ذُرَة','🌽','maïs',1],['ر','رَاء',3,'رِيشَة','🪶','plume',1],['ز','زَاي',3,'زَرَافَة','🦒','girafe',1],['س','سِين',4,'سَمَكَة','🐟','poisson'],
['ش','شِين',4,'شَمْس','☀️','soleil'],['ص','صَاد',5,'صَقْر','🦅','faucon'],['ض','ضَاد',5,'ضِفْدَع','🐸','grenouille'],['ط','طَاء',6,'طَائِرَة','✈️','avion'],
['ظ','ظَاء',6,'ظَرْف','✉️','enveloppe'],['ع','عَيْن',7,'عِنَب','🍇','raisin'],['غ','غَيْن',7,'غَيْمَة','☁️','nuage'],['ف','فَاء',0,'فِيل','🐘','éléphant'],
['ق','قَاف',0,'قَمَر','🌙','lune'],['ك','كَاف',2,'كَلْب','🐶','chien'],['ل','لَام',2,'لَيْمُون','🍋','citron'],['م','مِيم',3,'مَوْز','🍌','banane'],
['ن','نُون',0,'نَجْمَة','⭐','étoile'],['ه','هَاء',4,'هَاتِف','📱','téléphone'],['و','وَاو',5,'وَرْدَة','🌹','rose',1],['ي','يَاء',0,'يَد','✋','main']
].map(r=>({id:'L:'+r[0],kind:'l',w:r[0],t:r[0],say:r[1],fam:r[2],ex:r[3],p:r[4],fr:'la lettre '+r[1].replace(/[\u064B-\u0652]/g,'')+' · '+r[5],nj:!!r[6]}));
const WORDS=(th,rows)=>({id:th[0],ic:th[1],t:th[2],items:rows.map(r=>({id:'W:'+r[0],kind:'w',w:r[0],t:r[1],say:r[1],p:r[2],fr:r[3]}))});
const AR_THEMES=[
{id:'lettres',ic:'🔤',t:'Les lettres',items:LET},
WORDS(['famille','👪','La famille'],[['أم','أُمّ','👩','la mère'],['أب','أَب','👨','le père'],['أخت','أُخْت','👧','la sœur'],['أخ','أَخ','👦','le frère'],['جدة','جَدّة','👵','la grand-mère'],['جد','جَدّ','👴','le grand-père'],['طفل','طِفْل','👶','l\'enfant'],['عائلة','عَائِلَة','👪','la famille']]),
WORDS(['corps','🧍','Le corps et la santé'],[['عين','عَيْن','👁️','l\'œil'],['أذن','أُذُن','👂','l\'oreille'],['يد','يَد','✋','la main'],['رجل','رِجْل','🦵','la jambe'],['قدم','قَدَم','🦶','le pied'],['قلب','قَلْب','❤️','le cœur'],['سن','سِنّ','🦷','la dent'],['رأس','رَأْس','🗣️','la tête']]),
WORDS(['maison','🏠','La maison'],[['بيت','بَيْت','🏠','la maison'],['باب','بَاب','🚪','la porte'],['نافذة','نَافِذَة','🪟','la fenêtre'],['سرير','سَرِير','🛏️','le lit'],['كرسي','كُرْسِيّ','🪑','la chaise'],['مفتاح','مِفْتَاح','🔑','la clé'],['هاتف','هَاتِف','📱','le téléphone'],['ساعة','سَاعَة','🕐','l\'heure'],['مطبخ','مَطْبَخ','🍳','la cuisine']]),
WORDS(['nourriture','🍞','Nourriture et courses'],[['خبز','خُبْز','🍞','le pain'],['ماء','مَاء','💧','l\'eau'],['حليب','حَلِيب','🥛','le lait'],['بيضة','بَيْضَة','🥚','l\'œuf'],['لحم','لَحْم','🥩','la viande'],['تفاح','تُفَّاح','🍎','les pommes'],['شاي','شَاي','🍵','le thé'],['قهوة','قَهْوَة','☕','le café'],['سوق','سُوق','🛒','le marché'],['مال','مَال','💵','l\'argent']]),
WORDS(['nombres','🔢','Les nombres'],[['واحد','وَاحِد','1️⃣','un'],['اثنان','اِثْنَان','2️⃣','deux'],['ثلاثة','ثَلَاثَة','3️⃣','trois'],['أربعة','أَرْبَعَة','4️⃣','quatre'],['خمسة','خَمْسَة','5️⃣','cinq'],['ستة','سِتَّة','6️⃣','six'],['سبعة','سَبْعَة','7️⃣','sept'],['ثمانية','ثَمَانِيَة','8️⃣','huit'],['تسعة','تِسْعَة','9️⃣','neuf'],['عشرة','عَشَرَة','🔟','dix']]),
WORDS(['temps','🌅','Le temps'],[['صباح','صَبَاح','🌅','le matin'],['مساء','مَسَاء','🌆','le soir'],['ليل','لَيْل','🌃','la nuit'],['اليوم','اليَوْم','📅','aujourd\'hui'],['غدا','غَدًا','➡️','demain'],['أمس','أَمْس','⬅️','hier'],['شمس','شَمْس','☀️','le soleil'],['قمر','قَمَر','🌛','la lune']]),
WORDS(['lieux','🕌','Lieux et trajets'],[['مسجد','مَسْجِد','🕌','la mosquée'],['مستشفى','مُسْتَشْفَى','🏥','l\'hôpital'],['مدرسة','مَدْرَسَة','🏫','l\'école'],['طريق','طَرِيق','🛣️','la route'],['سيارة','سَيَّارَة','🚗','la voiture'],['حافلة','حَافِلَة','🚌','le bus'],['طائرة','طَائِرَة','🛩️','l\'avion']]),
WORDS(['medecin','🧑‍⚕️','Médecin et rendez-vous'],[['طبيب','طَبِيب','🧑‍⚕️','le médecin'],['دواء','دَوَاء','💊','le médicament'],['مريضة','مَرِيضَة','🤒','malade'],['ألم','أَلَم','🤕','la douleur'],['موعد','مَوْعِد','🗓️','le rendez-vous'],['صيدلية','صَيْدَلِيَّة','🏪','la pharmacie']]),
WORDS(['fetes','🌙','Religion et fêtes'],[['قرآن','قُرْآن','📖','le Coran'],['دعاء','دُعَاء','🤲','la prière (invocation)'],['عيد','عِيد','🎉','la fête'],['هلال','هِلَال','🌙','le croissant']]),
WORDS(['phrases','💬','Phrases'],[['مرحبا','مَرْحَبًا','👋','bonjour'],['شكرا','شُكْرًا','🙏','merci'],['من فضلك','مِنْ فَضْلِكِ','🤲','s\'il te plaît'],['صباح الخير','صَبَاحُ الخَيْر','☀️','bonjour (le matin)'],['مع السلامة','مَعَ السَّلَامَة','🚪','au revoir'],['كيف حالك','كَيْفَ حَالُكِ','🤝','comment vas-tu ?']])
];
const ALLA=AR_THEMES.flatMap(t=>t.items.map(i=>Object.assign({th:t.id},i)));
const BYID=Object.fromEntries(ALLA.map(i=>[i.id,i]));
const BRAVO=['Bravo ! 🌟','Très bien !','Super !','Magnifique !','Bravo, tu avances bien !'];
const GENTLE=['On regarde la bonne réponse, doucement.','Ce n\'est pas grave, on le revoit plus tard.','Écoute encore, ça vient.'];
const SK=[['let','Lettres'],['lire','Lecture'],['ecrire','Écriture'],['ecoute','Écoute']];
/* niveau d'effort Gemini par phase : un seul tableau (non branché pour l'instant, voir fiche Kamel) */
const EFFORT_DEFAULT={plan:'high',correction:'medium',rapide:'low'};

/* ---------- mémoire ---------- */
let prog=Object.assign({items:{},days:[],sess:null,bilan:0,sk:{}},LS.get('ar-prog',{}));
let acfg=Object.assign({tk:'auto',n:4,effort:EFFORT_DEFAULT},LS.get('ar-cfg',{}));
const save=()=>LS.set('ar-prog',prog);
const today=()=>new Date().toISOString().slice(0,10);
const DAYS=[0,1,3,7];
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const W_=id=>prog.items[id]||(prog.items[id]={box:0,due:today(),seen:0});
function review(it,good){const w=W_(it.id);w.seen++;w.box=good?Math.min(3,w.box+1):0;w.due=addDays(today(),DAYS[w.box]);save()}
const isSeen=it=>!!prog.items[it.id];
function rec(k,ok){const a=prog.sk[k]||(prog.sk[k]=[]);a.push(ok?1:0);if(a.length>12)a.shift();save()}
const skAvg=k=>{const a=prog.sk[k]||[];return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const showTk=it=>acfg.tk==='always'||(acfg.tk==='auto'&&(!isSeen(it)||W_(it.id).box<2));
const disp=it=>it.kind==='w'&&showTk(it)?it.t:it.w;

/* ---------- voix ---------- */
let vAr=null;
function findVoices(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices();const l=vs.filter(v=>/^ar/i.test(v.lang));vAr=l.find(v=>v.localService)||l[0]||null}
if(window.speechSynthesis){findVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',findVoices)}
function say(t,slow){if(!window.speechSynthesis){note('Cette tablette ne sait pas lire à voix haute.');return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ar';if(vAr)u.voice=vAr;u.rate=slow?.6:.8;speechSynthesis.speak(u);
 if(!vAr)note('Pas de voix arabe sur la tablette. À installer dans les réglages Google de la tablette (voix de synthèse vocale).')}
const hush=()=>{if(window.speechSynthesis)speechSynthesis.cancel()};
const sayIt=(it,slow)=>say(it.say,slow);
function note(t){const m=$('ar-note');if(m){m.textContent=t;m.hidden=false}}

/* ---------- écrans ---------- */
const css=`
.arbig{background:#fff9ea;border:2px solid var(--line);border-radius:26px;padding:24px;text-align:center}
.arbig .pic{font-size:clamp(100px,18vw,170px);line-height:1.1}
.arw{font-family:"Amiri Quran","Noto Naskh Arabic","Droid Arabic Naskh","Traditional Arabic",serif;direction:rtl;font-size:clamp(64px,12vw,110px);line-height:1.6;margin:4px 0}
.arbig .fr{font-size:22px;color:var(--soft)}
.arbig .count{color:var(--soft);font-size:18px}
.arforms{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin-top:6px}
.arforms span{font-family:"Amiri Quran","Noto Naskh Arabic",serif;font-size:56px;direction:rtl;background:#fff;border:2px solid var(--line);border-radius:16px;padding:0 18px;min-width:80px}
.arrow{display:flex;gap:14px;flex-wrap:wrap;margin-top:16px}
.arrow .big{flex:1 1 200px;min-height:84px;font-size:26px}
.arok{background:#2e7d4f;color:#fff}
.archoices{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-top:16px}
.archoices button{min-height:170px;background:#fff9ea;border:3px solid var(--line);border-radius:24px;font:inherit;font-size:84px;cursor:pointer}
.archoices button.glyph{font-family:"Amiri Quran","Noto Naskh Arabic",serif;font-size:100px;line-height:1.5}
.archoices button.good{border-color:var(--ok);background:#e3f1e8}
.archoices button.soft{opacity:.45}
#ar-pad .ghosttxt{font-family:"Amiri Quran","Noto Naskh Arabic",serif;direction:rtl;color:rgba(31,78,140,.16);font-size:clamp(50px,8vw,84px);line-height:1;justify-content:flex-start;padding:0 16px}
#ar-pad .gl{display:flex;align-items:flex-end;justify-content:center}
#ar-eraser[aria-pressed=true]{background:var(--gold);color:#fff;border-color:var(--gold)}
.arkamel{border-top:2px solid var(--line);margin-top:30px;padding-top:6px}
.arkamel .bar{height:16px;background:#eee3c8;border-radius:8px;overflow:hidden;margin:2px 0 10px}.arkamel .bar i{display:block;height:100%;background:var(--lapis)}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.querySelector('main').insertAdjacentHTML('beforeend',`
<section class="view" id="ar">
  <h2>🌙 L'arabe</h2>
  <div class="arrow"><button class="big primary" id="ar-today" style="min-height:110px;font-size:32px">▶ Aujourd'hui</button></div>
  <p class="msg info on" id="ar-note" hidden></p>
  <h3 style="margin:26px 0 8px;color:var(--soft)">Je choisis</h3>
  <div class="cards" id="ar-cards"></div>
</section>
<section class="view" id="ar-n">
  <h2 id="ar-ntitle"></h2>
  <div class="modes" id="ar-acts"></div>
</section>
<section class="view" id="ar-voir">
  <div class="arbig"><div class="count" id="ar-vc"></div><div class="pic" id="ar-vp"></div><div class="arw" id="ar-vw" lang="ar" dir="rtl"></div><div class="arforms" id="ar-vf"></div><div class="fr" id="ar-vfr"></div></div>
  <div class="arrow"><button class="big primary" id="ar-vs">🔊</button><button class="big ghost" id="ar-vl">🐢</button><button class="big ghost" id="ar-vrec">🎤 Répéter</button></div>
  <p class="msg" id="ar-vmsg"></p>
  <div class="arrow"><button class="big arok" id="ar-vnext">▶</button></div>
  <div class="arrow"><button class="big ghost" id="ar-vstop" style="min-height:60px;font-size:18px">⏸ Je m'arrête</button></div>
</section>
<section class="view" id="ar-q">
  <div class="top"><span class="where" id="ar-qw"></span></div>
  <div class="arbig"><button class="big primary" id="ar-qs" style="min-height:110px;font-size:36px">🔊</button> <button class="big ghost" id="ar-ql" style="min-height:110px;font-size:30px">🐢</button><div class="arw" id="ar-qword" lang="ar" dir="rtl" hidden></div></div>
  <div class="archoices" id="ar-qc"></div>
  <div class="msg" id="ar-qm"></div>
  <div class="arrow"><button class="big arok" id="ar-qnext" hidden>▶</button></div>
</section>
<section class="view" id="ar-w">
  <div class="top"><span class="where" id="ar-ww"></span><button class="big ghost" id="ar-wlisten">🔊</button><button class="big ghost" id="ar-wslow">🐢</button></div>
  <div class="verse" id="ar-wv" style="font-family:inherit"></div>
  <div class="pad" id="ar-pad"><canvas id="ar-cv"></canvas><div class="ghosttxt" id="ar-ghost" lang="ar" dir="rtl"></div><span class="tip" id="ar-tip">Écris ici avec le stylet</span></div>
  <div class="tools">
    <button class="big ghost" id="ar-eraser" aria-pressed="false">Gomme</button>
    <button class="big ghost" id="ar-undo">↶</button>
    <button class="big ghost" id="ar-clear">Tout effacer</button>
    <button class="big primary" id="ar-check" style="flex:2 1 260px">Vérifier</button>
  </div>
  <div class="msg" id="ar-wm"></div>
  <div class="arrow"><button class="big arok" id="ar-wnext" hidden>▶</button></div>
</section>
<section class="view" id="ar-end">
  <div class="arbig"><div class="pic" id="ar-ep">🌟</div><div class="arw" style="font-size:40px;direction:ltr" id="ar-et"></div></div>
  <div class="arrow"><button class="big arok" id="ar-ehome">▶</button></div>
</section>`);

/* réglages Kamel (discret) : carte de compétences, points fragiles, séance, tachkil, effort Gemini */
$('v-set').insertAdjacentHTML('beforeend',`
<div class="arkamel" id="ar-kamel">
  <h3 style="font-size:22px">Arabe</h3>
  <div id="ar-map"></div>
  <p id="ar-prog-txt"></p><p id="ar-fragile"></p><p id="ar-voices"></p>
  <label for="ar-tk">Voyelles brèves (tachkil)</label>
  <select id="ar-tk"><option value="auto">Automatique (sur les mots nouveaux, retirées ensuite)</option><option value="always">Toujours</option><option value="never">Jamais</option></select>
  <label for="ar-n">Éléments nouveaux par séance</label>
  <select id="ar-nn"><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>8</option></select>
  <p style="font-size:16px">Niveau d'effort Gemini par phase (non branché : l'appli marche sans Gemini ; la clé saisie plus haut ne sert qu'à lire l'écriture en secours) : conception « ${EFFORT_DEFAULT.plan} », correction « ${EFFORT_DEFAULT.correction} », vérification rapide « ${EFFORT_DEFAULT.rapide} ».</p>
  <div class="tools"><button class="big ghost" id="ar-rebilan">Rejouer le mini-bilan</button></div>
</div>`);
function paintKamel(){
 $('ar-tk').value=acfg.tk;$('ar-nn').value=String(acfg.n);
 $('ar-map').innerHTML=SK.map(([k,n])=>{const a=skAvg(k);return `<div>${n} : ${a==null?'pas encore mesuré':Math.round(a*100)+' %'}</div><div class="bar"><i style="width:${a==null?0:Math.round(a*100)}%"></i></div>`}).join('');
 const seen=Object.keys(prog.items).length;
 $('ar-prog-txt').textContent='Jours faits : '+prog.days.length+' · éléments vus : '+seen+' / '+ALLA.length+' · bien installés : '+Object.values(prog.items).filter(w=>w.box>=3).length+' · mini-bilan : '+(prog.bilan>=4?'terminé':prog.bilan+' / 4');
 const fr=ALLA.filter(i=>isSeen(i)&&W_(i.id).box===0&&W_(i.id).seen>=2).slice(0,12);
 $('ar-fragile').textContent='Points fragiles : '+(fr.length?fr.map(i=>i.w).join(' · '):'aucun pour l\'instant');
 $('ar-voices').textContent='Voix arabe : '+(vAr?'trouvée ('+vAr.name+')':'NON trouvée, à installer dans les réglages Google de la tablette')}
$('ar-tk').addEventListener('change',()=>{acfg.tk=$('ar-tk').value;LS.set('ar-cfg',acfg)});
$('ar-nn').addEventListener('change',()=>{acfg.n=+$('ar-nn').value;LS.set('ar-cfg',acfg)});
$('ar-rebilan').addEventListener('click',()=>{prog.bilan=0;prog.sess=null;save();paintKamel()});
$('opset').addEventListener('click',()=>{findVoices();paintKamel()});

/* ---------- accueil arabe ---------- */
function open(){hush();A.title('L\'arabe');$('ar-note').hidden=true;
 $('ar-cards').innerHTML=AR_THEMES.map(t=>`<button class="card" data-t="${t.id}"><span class="ico" style="font-size:52px">${t.ic}</span><span class="fr">${esc(t.t)}</span><span class="meta">${t.items.length} éléments</span></button>`).join('');
 A.show('ar');if(!vAr&&window.speechSynthesis)setTimeout(()=>{findVoices();if(!vAr)note('Pas de voix arabe trouvée sur la tablette (voir Réglages).')},800)}
$('go-ar').addEventListener('click',open);
let T=null;
$('ar-cards').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;T=AR_THEMES.find(t=>t.id===b.dataset.t);themeMenu()});
function themeMenu(){hush();A.title(T.t);$('ar-ntitle').textContent=T.ic+' '+T.t;
 $('ar-acts').innerHTML=[['voir','👀 Découvrir','Image et son'],['ecoute','👂 Écouter','Touche la bonne réponse'],['lire','📖 Lire','Mot ↔ image'],['ecrire','✍️ Écrire','Au stylet']].map(a=>`<button class="mode" data-a="${a[0]}"><b>${a[1]}</b><span>${a[2]}</span></button>`).join('')+'<button class="mode" id="ar-back"><b>← Retour</b></button>';
 A.show('ar-n')}
$('ar-acts').addEventListener('click',e=>{if(e.target.closest('#ar-back')){open();return}const b=e.target.closest('[data-a]');if(!b)return;
 const k=b.dataset.a,back=()=>themeMenu();S=null;
 if(k==='voir')runVoir(T.items,back);else if(k==='ecoute')runQuiz(T.items,6,'ecoute',back,false);else if(k==='lire')runQuiz(T.items,6,'lire',back,false);else runWrite(shuffle(T.items).slice(0,4),back,false)});
$('home').addEventListener('click',hush);

/* ---------- séance du jour : mini-bilan puis parcours adaptatif ---------- */
let S=null;
const byId=ids=>ids.map(id=>BYID[id]).filter(Boolean);
const ids=a=>a.map(i=>i.id);
function bilanSteps(k){
 const L=shuffle(LET).slice(0,6),W=ALLA.filter(i=>i.kind==='w'&&i.th!=='phrases'),easy=W.slice(0,16),P=ALLA.filter(i=>i.th==='phrases');
 if(k===0)return[{k:'q',m:'ecoute',ids:ids(L),b:1},{k:'q',m:'lire',ids:ids(shuffle(easy).slice(0,4)),b:1}];
 if(k===1)return[{k:'q',m:'ecoute',ids:ids(shuffle(W).slice(0,6)),b:1},{k:'q',m:'lire',ids:ids(shuffle(W).slice(0,4)),b:1,tk:0}];
 if(k===2)return[{k:'w',ids:ids(shuffle(LET).slice(0,3)),b:1},{k:'w',ids:ids(shuffle(easy).slice(0,2)),b:1}];
 return[{k:'q',m:'ecoute',ids:ids(shuffle(P).slice(0,4)),b:1},{k:'w',ids:ids(shuffle(easy).slice(0,2)),b:1}]}
function buildSession(){
 if(prog.bilan<4)return{date:today(),steps:bilanSteps(prog.bilan),at:0,bil:1};
 const t=today(),nw=ALLA.filter(i=>!isSeen(i)).slice(0,acfg.n),due=shuffle(ALLA.filter(i=>isSeen(i)&&W_(i.id).due<=t)).slice(0,6);
 const steps=[];if(nw.length)steps.push({k:'voir',ids:ids(nw)});
 const quiz=[...nw,...due];if(quiz.length>=2)steps.push({k:'q',m:'ecoute',ids:ids(quiz)});
 const sl=skAvg('lire'),se=skAvg('ecrire'),pool=(nw.length?nw:due),wr=shuffle(pool).slice(0,3);
 if(pool.length){if(se!=null&&(sl==null||se<sl)||!pool.some(i=>i.kind==='w')&&wr.length)steps.push({k:'w',ids:ids(wr)});else steps.push({k:'q',m:'lire',ids:ids(pool)})}
 if(!steps.length&&due.length)steps.push({k:'q',m:'ecoute',ids:ids(due)});
 return{date:today(),steps,at:0}}
$('ar-today').addEventListener('click',()=>{
 if(!prog.sess||prog.sess.date!==today()||prog.sess.at>=prog.sess.steps.length){prog.sess=buildSession();save()}
 S=prog.sess;nextStep()});
function nextStep(){
 if(!S||S.at>=S.steps.length){finishDay();return}
 const s=S.steps[S.at],items=byId(s.ids),done=()=>{S.at++;save();nextStep()};
 if(!items.length){done();return}
 if(s.k==='voir')runVoir(items,done);else if(s.k==='q')runQuiz(items,items.length,s.m,done,!!s.b,s.tk);else runWrite(items,done,!!s.b)}
function finishDay(){hush();if(!prog.days.includes(today()))prog.days.push(today());
 if(S&&S.bil&&prog.bilan<4)prog.bilan++;S=null;save();
 $('ar-et').textContent='Bravo ! 🎉';A.title('Bravo');A.show('ar-end');say('برافو')}
$('ar-ehome').addEventListener('click',open);

/* ---------- Découvrir ---------- */
let L=[],li=0,afterL=null;
const famCol=it=>FAMCOL[it.fam%FAMCOL.length];
function runVoir(items,done){L=items;li=0;afterL=done;showVoir()}
function showVoir(){const it=L[li];A.title('🌙');$('ar-vc').textContent=(li+1)+' / '+L.length;$('ar-vp').textContent=it.p;
 if(it.kind==='l'){$('ar-vw').innerHTML=`<span style="color:${famCol(it)}">${esc(it.w)}</span>`;
  $('ar-vf').innerHTML=(it.nj?[it.w,'\u200D'+it.w]:[it.w,it.w+'\u200D','\u200D'+it.w+'\u200D','\u200D'+it.w]).map(f=>`<span lang="ar" style="color:${famCol(it)}">${esc(f)}</span>`).join('');
  $('ar-vfr').innerHTML=esc(it.fr)+'<br><span class="arw" style="font-size:44px;display:inline-block" lang="ar">'+esc(it.ex)+'</span>'}
 else{$('ar-vw').textContent=disp(it);$('ar-vf').innerHTML='';$('ar-vfr').textContent=it.fr}
 $('ar-vmsg').className='msg';A.show('ar-voir');setTimeout(()=>sayIt(it),250)}
$('ar-vs').onclick=()=>sayIt(L[li]);$('ar-vl').onclick=()=>sayIt(L[li],true);
$('ar-vnext').onclick=()=>{review(L[li],true);if(li<L.length-1){li++;showVoir()}else afterL()};
$('ar-vstop').onclick=()=>{hush();open()};
let mr=null,rch=[],rurl=null;
$('ar-vrec').onclick=async()=>{const m=$('ar-vmsg');
 if(mr&&mr.state==='recording'){mr.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){m.className='msg on info';m.textContent='Cette tablette ne sait pas enregistrer la voix.';return}
 try{const stm=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(stm);rch=[];m.className='msg';
  mr.ondataavailable=e=>rch.push(e.data);
  mr.onstop=()=>{stm.getTracks().forEach(t=>t.stop());const b=new Blob(rch,{type:mr.mimeType||'audio/webm'});if(rurl)URL.revokeObjectURL(rurl);rurl=URL.createObjectURL(b);$('ar-vrec').textContent='🎤 Répéter';sayIt(L[li]);setTimeout(()=>{try{new Audio(rurl).play()}catch(e){}},1800)};
  mr.start();$('ar-vrec').textContent='⏹ Stop';setTimeout(()=>{if(mr&&mr.state==='recording')mr.stop()},5000)
 }catch(e){m.className='msg on info';m.textContent='Le micro n\'est pas autorisé. Autorise-le dans Chrome (cadenas à côté de l\'adresse).'}};

/* ---------- Écouter / Lire : touche la bonne réponse ---------- */
let Q=null,Qd=null;
function runQuiz(items,n,m,done,bil,tk){Qd=done;Q={list:shuffle(items).slice(0,n),i:0,m,bil,tk};showQ()}
function skillOf(it,m){return it.kind==='l'?'let':m}
function showQ(){const it=Q.list[Q.i],m=Q.m;Q.first=true;Q.answered=false;
 $('ar-qw').textContent=(Q.i+1)+' / '+Q.list.length;
 const glyphOpt=it.kind==='l'&&m==='ecoute';
 const near=glyphOpt?LET.filter(x=>x.id!==it.id).sort((a,b)=>(b.fam===it.fam)-(a.fam===it.fam)||Math.random()-.5):ALLA.filter(x=>x.kind===it.kind&&x.id!==it.id&&x.p!==it.p);
 const others=(glyphOpt?near.slice(0,2):shuffle(near).slice(0,2)),opts=shuffle([it,...others]);
 $('ar-qc').innerHTML=opts.map(o=>glyphOpt?`<button class="glyph" lang="ar" data-i="${esc(o.id)}" style="color:${famCol(o)}">${esc(o.w)}</button>`:`<button data-i="${esc(o.id)}">${esc(o.p)}</button>`).join('');
 const wd=$('ar-qword');
 if(m==='lire'){wd.hidden=false;wd.textContent=it.kind==='l'?it.w:(Q.bil&&it.kind==='w'&&Q.tk===0?it.w:disp(it))}else wd.hidden=true;
 $('ar-qm').className='msg';$('ar-qnext').hidden=true;
 $('ar-qs').onclick=()=>sayIt(it);$('ar-ql').onclick=()=>sayIt(it,true);
 A.show('ar-q');if(m==='ecoute')setTimeout(()=>sayIt(it),300)}
$('ar-qc').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||Q.answered)return;const it=Q.list[Q.i];
 if(b.dataset.i===it.id){Q.answered=true;b.classList.add('good');rec(skillOf(it,Q.m),Q.first);if(!Q.bil)review(it,Q.first);
  const wd=$('ar-qword');wd.hidden=false;wd.textContent=it.kind==='l'?it.w+'  '+it.ex:it.w;sayIt(it);
  const m=$('ar-qm');m.className='msg on good';m.textContent=pick(BRAVO);
  const last=Q.i===Q.list.length-1;$('ar-qnext').hidden=false;$('ar-qnext').onclick=()=>{if(last)Qd();else{Q.i++;showQ()}};
 }else{if(Q.first)rec(skillOf(it,Q.m),false);Q.first=false;b.classList.add('soft');const m=$('ar-qm');m.className='msg on info';m.textContent=pick(GENTLE);sayIt(it,true)}});

const cv=$('ar-cv'),ctx=cv.getContext('2d');
let strokes=[],cur=null,lines=1,dpr=1,penSeen=false,fs=60;
function sizePad(){const w=$('ar-pad').clientWidth,lh=Math.max(120,Math.min(180,innerHeight*.18)),h=Math.round(lh*lines);dpr=Math.min(2,devicePixelRatio||1);
 cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);$('ar-ghost').style.height=h+'px';
 fs=parseFloat(getComputedStyle($('ar-ghost')).fontSize)||60;
 for(const d of $('ar-ghost').children){d.style.height=lh+'px';d.style.paddingBottom=Math.max(0,lh*.32-fs*.22)+'px'}redraw()}
function redraw(){ctx.setTransform(dpr,0,0,dpr,0,0);const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines;ctx.clearRect(0,0,W,H);
 for(let k=0;k<lines;k++){const base=Math.round(lh*k+lh*.68)+.5,mid=Math.round(lh*k+lh*.68-fs*.52)+.5;
  ctx.strokeStyle='#e4d9bf';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(18,base);ctx.lineTo(W-18,base);ctx.stroke();
  ctx.strokeStyle='#efe6d0';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(18,mid);ctx.lineTo(W-18,mid);ctx.stroke()}
 ctx.setLineDash([]);ctx.strokeStyle='#1d1b16';ctx.lineCap='round';ctx.lineJoin='round';for(const s of strokes)drawStroke(s)}
function drawStroke(s){const p=s.p;if(!p.length)return;
 if(p.length===1){ctx.beginPath();ctx.arc(p[0][0],p[0][1],2.4,0,7);ctx.fillStyle='#1d1b16';ctx.fill();return}
 for(let k=1;k<p.length;k++){ctx.lineWidth=2.2+3*(p[k][3]||.5);ctx.beginPath();ctx.moveTo(p[k-1][0],p[k-1][1]);ctx.lineTo(p[k][0],p[k][1]);ctx.stroke()}}
function pos(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,Math.round(e.timeStamp),e.pressure||.5]}
function accept(e){if(e.pointerType==='pen'){penSeen=true;return true}if(e.pointerType==='mouse')return true;return A.cfg().finger||!penSeen}
let eraseMode=false,erasing=null,sdrag=false,ctxErase=false;
/* Gomme S Pen : même logique que index.html / francais.js (règle 'sour-pen', cas Samsung = pointermove buttons=1 sans pointerdown) */
const penRule=()=>LS.get('sour-pen',{})||{};
const penErase=e=>{const R=penRule();return ctxErase||(e.pointerType==='pen'&&((e.buttons&2)||(e.buttons&32)||e.button===2||e.button===5))||(!!R.mask&&(e.buttons&R.mask))||(!!R.ptype&&e.pointerType===R.ptype)};
const showErase=on=>$('ar-pad').classList.toggle('erasing',!!on);
function eraseAt(x,y){const r=16,n=strokes.length;strokes=strokes.filter(s=>!s.p.some(q=>Math.abs(q[0]-x)<r&&Math.abs(q[1]-y)<r));if(strokes.length!==n)redraw()}
function eraseEv(e){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ev of(evs.length?evs:[e])){const q=pos(ev);eraseAt(q[0],q[1])}}
function setErase(on){eraseMode=on;$('ar-eraser').setAttribute('aria-pressed',on);$('ar-eraser').textContent=on?'Gomme activée':'Gomme';showErase(on)}
$('ar-eraser').addEventListener('click',()=>setErase(!eraseMode));
cv.addEventListener('dragstart',e=>e.preventDefault());
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(!penRule().ctx)return;ctxErase=true;if(cur&&cur.p.length<6){strokes.splice(strokes.indexOf(cur),1);erasing=cur.id;cur=null;redraw()}showErase(true)});
cv.addEventListener('pointerdown',e=>{if(!accept(e))return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(eraseMode||penErase(e)){erasing=e.pointerId;showErase(true);eraseEv(e);return}
 cur={id:e.pointerId,p:[pos(e)]};strokes.push(cur);$('ar-tip').style.display='none';redraw()});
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
addEventListener('resize',()=>{if($('ar-w').classList.contains('on'))sizePad()});

async function recog(){
 const W=cv.width/dpr,H=cv.height/dpr,lh=H/lines,by=Array.from({length:lines},()=>[]);
 for(const s of strokes){if(!s.p.length)continue;const cy=s.p.reduce((a,q)=>a+q[1],0)/s.p.length;by[Math.max(0,Math.min(lines-1,Math.floor(cy/lh)))].push(s)}
 return Promise.all(by.filter(ss=>ss.length).map(async ss=>{
  const t0=ss[0].p[0][2],top=Math.min(...ss.map(s=>Math.min(...s.p.map(q=>q[1]))))-10;
  const ink=ss.map(s=>[s.p.map(q=>Math.round(q[0])),s.p.map(q=>Math.round(q[1]-top)),s.p.map(q=>q[2]-t0)]);
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
  try{const r=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:Math.round(W),writing_area_height:Math.round(lh+20)},ink,language:'ar'}]})});
   const j=await r.json();if(j[0]!=='SUCCESS')throw new Error('refus');return(j[1][0][1]||[]).slice(0,8)}finally{clearTimeout(to)}}))}



/* ---------- comparaison indulgente (arabe) : voyelles brèves ignorées, alif/hamza/ya/ta marbuta assimilés ---------- */
const norm=s=>String(s).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064A ]/g,'').replace(/\s+/g,' ').trim();
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function arCompare(exp,cands){const E=norm(exp).replace(/ /g,'');let bst={st:'bad',read:''};
 for(const c of cands){const G=norm(c).replace(/ /g,'');const d=lev(E,G),st=d===0?'ok':(d<=1&&E.length>=3)||(d<=2&&E.length>=7)?'mid':'bad';
  const rank={ok:2,mid:1,bad:0};if(rank[st]>rank[bst.st]||!bst.read){bst={st,read:c}}}
 return bst}
async function recogGemini(){
 const cfg=A.cfg();if(!cfg||!cfg.key)throw new Error('pas de clé');
 const off=document.createElement('canvas');off.width=cv.width;off.height=cv.height;const c=off.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,off.width,off.height);c.drawImage(cv,0,0);
 const b64=off.toDataURL('image/jpeg',.8).split(',')[1];
 const prompt='Cette image contient de l\'écriture arabe manuscrite. Transcris EXACTEMENT les lettres écrites, sans rien corriger ni ajouter, ignore les lignes de guidage. Réponds uniquement avec le texte arabe. Si rien n\'est lisible, réponds -.';
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),30000);
 try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(cfg.model||'gemini-flash-latest')+':generateContent',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','x-goog-api-key':cfg.key},body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:'image/jpeg',data:b64}}]}],generationConfig:{temperature:0}})});
  const j=await r.json();if(!r.ok)throw new Error('erreur');const t=(j.candidates[0].content.parts||[]).map(p=>p.text||'').join(' ').trim();return t&&t!=='-'?[t]:[]}finally{clearTimeout(to)}}
async function recogAr(){let c=[];try{const r=await recog();c=(r[0]||[])}catch(e){c=[]}
 if(!c.length){try{c=await recogGemini()}catch(e){c=[]}}
 if(!c.length)throw new Error('illisible');return c}

let WL=[],wi=0,Wd=null,wgot=0,Wbil=false,wtry=0;
function runWrite(items,done,bil){WL=items;wi=0;Wd=done;Wbil=bil;showW()}
const wcur=()=>WL[wi];
const wexp=it=>it.kind==='l'?it.w:it.w;
function showW(){const it=wcur();strokes=[];setErase(false);wgot=0;wtry=0;lines=1;A.title('🌙');
 $('ar-ww').textContent=(wi+1)+' / '+WL.length;
 const g=it.kind==='l'?it.w:disp(it);$('ar-ghost').textContent=g;$('ar-ghost').style.fontSize=g.length>9?'clamp(36px,6vw,60px)':'';
 $('ar-wv').innerHTML=`<span style="font-size:1.4em">${esc(it.p)}</span> <span class="arw" style="font-size:44px" lang="ar">${esc(g)}</span>`;
 $('ar-wm').className='msg';$('ar-wnext').hidden=true;$('ar-check').disabled=false;$('ar-check').textContent='Vérifier';$('ar-tip').style.display='';
 A.show('ar-w');requestAnimationFrame(sizePad);setTimeout(()=>sayIt(it),300)}
$('ar-wlisten').onclick=()=>sayIt(wcur());$('ar-wslow').onclick=()=>sayIt(wcur(),true);
$('ar-undo').onclick=()=>{strokes.pop();redraw()};
$('ar-clear').onclick=()=>{strokes=[];redraw();$('ar-wm').className='msg'};
function wmsg(k,h){const m=$('ar-wm');m.className='msg on '+k;m.innerHTML=h}
function okW(good){if(!wgot){wgot=1;rec('ecrire',good);if(!Wbil)review(wcur(),good)}const last=wi===WL.length-1;const b=$('ar-wnext');b.hidden=false;b.textContent='▶';b.onclick=()=>{if(last)Wd();else{wi++;showW()}}}
$('ar-check').addEventListener('click',async()=>{
 if(!strokes.length){wmsg('info','Écris d\'abord avec le stylet ✍️');return}
 const b=$('ar-check');b.disabled=true;b.innerHTML='<span class="wait"></span>';let res=null;
 try{res=arCompare(wexp(wcur()),await recogAr())}catch(e){res=null}finally{b.disabled=false;b.textContent='Revérifier'}
 if(!res){wmsg('info','Je ne peux pas lire l\'écriture en ce moment (pas d\'internet ?). Compare toi-même avec le modèle :');
  const nb=$('ar-wnext');nb.hidden=false;nb.textContent='C\'est juste ✓';nb.onclick=()=>{okW(true);wmsg('good',pick(BRAVO))};return}
 wtry++;const read=`<small>L'appli a lu : « ${esc(res.read)||'—'} ». Tu peux gommer et revérifier autant de fois que tu veux.</small>`;
 if(res.st!=='bad'){wmsg('good',pick(BRAVO)+(res.st==='ok'?'':'<br>Presque parfait.')+read);sayIt(wcur());okW(res.st==='ok')}
 else{wmsg('try','On essaie encore ? Regarde bien le modèle.'+read);if(wtry>=2){const nb=$('ar-wnext');nb.hidden=false;nb.textContent='Suivant ▶';nb.onclick=()=>{okW(false);const last=wi===WL.length-1;if(last)Wd();else{wi++;showW()}}}}});

window.AR={open,_t:{norm,arCompare,AR_THEMES}};
})();
