/* « Bouger chaque jour » et « Kiné douce » (v1.5.0) : moteur commun.
   Un personnage SVG original (hijab et tenue ample violet/noir) articulé, animé par requestAnimationFrame : pas de GIF, pas de vidéo, pas de bibliothèque.
   Dépend de window.APP (index.html). Les circuits sont dans sport.js et kine.js ; les mouvements sont enregistrés avec CORPS.mv().
   Sécurité : écran de précaution, rappels, bouton STOP à tout moment, aucun chrono pressant, aucune donnée de santé envoyée. L'appli ne donne aucun avis médical. */
(()=>{
const A=window.APP;if(!A)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const today=()=>new Date().toISOString().slice(0,10);
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const NUM=['وَاحِد','اِثْنَان','ثَلَاثَة','أَرْبَعَة','خَمْسَة','سِتَّة','سَبْعَة','ثَمَانِيَة','تِسْعَة','عَشَرَة','أَحَدَ عَشَرَ','اِثْنَا عَشَرَ'];

/* ---------- voix (arabe standard) ---------- */
let vAr=null;
function findVoices(){vAr=window.VOIX?VOIX.get('ar'):null}
function say(t,rate,done){window.VOIX&&VOIX.say(t,'ar',{rate:rate||.8,onend:done})}
const hush=()=>{window.VOIX&&VOIX.stop()};
/* v2.0.20 : réglages du dynamisme, publiés par l'admin dans 'sour-sport-reglage' (lus à chaque mouvement) */
const SPDEF={vitesse:1.4,ampl:1.3,style:'dyn',rebond:1,repos:5,demo:1,tenue:.7,reps:0,voix:'courte',rappels:true,respecter:false};
let _cfg=null,_cfgT=0;
const cfg=()=>{const n=Date.now();if(_cfg&&n-_cfgT<400)return _cfg;
 const r=Object.assign({},SPDEF,LS.get('sour-sport-reglage',{})||{}),f=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
 _cfgT=n;return _cfg={vitesse:f(r.vitesse,.6,2.2,1.4),ampl:f(r.ampl,1,2,1.3),style:r.style==='doux'?'doux':'dyn',rebond:f(r.rebond,0,2,1),repos:f(r.repos,0,30,5),demo:Math.round(f(r.demo,0,2,1)),
  tenue:f(r.tenue,.3,1,.7),reps:Math.round(f(r.reps,0,15,0)),voix:['complete','courte','aucune'].includes(r.voix)?r.voix:'courte',rappels:r.rappels!==false,respecter:r.respecter===true}};
/* « réduire les animations » du téléphone : ignoré par défaut (la tablette peut l'avoir activé sans le savoir) ; réglable par l'admin */
const RED=()=>REDUCED&&cfg().respecter;
/* kind : 'nom' (nom du mouvement), 'guide' (suis-moi, chiffres, repos), 'fin' (bravo) */
const talk=(kind,t,rate,done)=>{const v=cfg().voix;if(v==='aucune'||(v==='courte'&&kind==='guide')){done&&done();return}say(t,rate,done)};

/* ---------- le personnage ---------- */
const NEUTRAL={l_sa:8,l_ea:6,l_fw:0,r_sa:8,r_ea:6,r_fw:0,l_hip:0,l_ext:0,l_lift:0,l_fa:0,r_hip:0,r_ext:0,r_lift:0,r_fa:0,tl:0,tx:0,by:0,ht:0,sh:0,br:0,hc:0,wr:0,sm:1,wk:0};
const PKEYS=Object.keys(NEUTRAL);
function expand(o){const r={};for(const k in o){if(k.startsWith('b_')){r['l_'+k.slice(2)]=o[k];r['r_'+k.slice(2)]=o[k]}else r[k]=o[k]}return r}
const full=o=>Object.assign({},NEUTRAL,expand(o));
const MV={};
/* mv(id,{ar,fr,zone,scene,item,d,kf:[...],hold,reps}) : enregistre un mouvement ; scene = chair | stand | wall | standchair */
function mv(id,m){m.id=id;if(/respire/.test(id))m.calm=true;m.kf=m.kf.map(full);m.d=m.d||1.7;MV[id]=m;return m}
const SKIN='#f1c7a0',VIO='#5b2a9e',VIO2='#3b1d6e',LIL='#cdb8f5',BLK='#1a1426',CREAM='#fff7e6';
function charSVG(){return `<svg id="cz-svg" viewBox="0 0 400 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Personnage">
<circle cx="200" cy="240" r="190" fill="#e9e0fa"/><circle cx="200" cy="240" r="190" fill="none" stroke="${LIL}" stroke-width="6" opacity=".7"/>
<ellipse cx="200" cy="448" rx="120" ry="10" fill="#b9a6e6" opacity=".6"/>
<g id="cz-halo" opacity="0" fill="#ffb062"><ellipse id="cz-h1" cx="200" cy="300" rx="60" ry="40"/><ellipse id="cz-h2" cx="200" cy="300" rx="60" ry="40" opacity="0"/></g>
<g id="cz-scene"></g>
<g id="cz-body">
 <g id="cz-legs"></g>
 <g id="cz-torso">
  <path id="cz-tunic" d="M150 192 Q200 180 250 192 L262 300 L268 348 Q200 360 132 348 L138 300 Z" fill="${VIO}"/>
  <path d="M150 192 Q200 180 250 192 L252 215 Q200 204 148 215 Z" fill="${VIO2}"/>
  <g id="cz-armL"></g><g id="cz-armR"></g>
  <g id="cz-head">
   <path d="M148 120 Q148 66 200 66 Q252 66 252 120 L262 178 Q200 210 138 178 Z" fill="${VIO2}"/>
   <path d="M160 122 Q160 80 200 80 Q240 80 240 122 L240 150 Q200 168 160 150 Z" fill="${LIL}" opacity=".9"/>
   <ellipse cx="200" cy="120" rx="34" ry="38" fill="${SKIN}"/>
   <path d="M164 108 Q200 74 236 108 Q232 92 200 86 Q168 92 164 108Z" fill="${VIO2}"/>
   <ellipse id="cz-eyeL" cx="186" cy="118" rx="4.5" ry="5.5" fill="${BLK}"/><ellipse id="cz-eyeR" cx="214" cy="118" rx="4.5" ry="5.5" fill="${BLK}"/>
   <circle cx="176" cy="134" r="6" fill="#f0a39a" opacity=".55"/><circle cx="224" cy="134" r="6" fill="#f0a39a" opacity=".55"/>
   <path id="cz-mouth" d="M188 138 Q200 150 212 138" fill="none" stroke="#8a3b3b" stroke-width="3.5" stroke-linecap="round"/>
  </g>
 </g>
</g></svg>`}
const armPath=(side)=>`<g class="arm" data-s="${side}"><line class="ua" x1="0" y1="0" x2="0" y2="62" stroke="${VIO}" stroke-width="24" stroke-linecap="round"/><g class="fa" transform="translate(0,62)"><line x1="0" y1="0" x2="0" y2="56" stroke="${VIO}" stroke-width="20" stroke-linecap="round"/><g class="hand" transform="translate(0,56)"><circle r="11" fill="${SKIN}"/><g class="item"></g></g></g></g>`;
const legPath=(side)=>`<g class="leg" data-s="${side}"><line class="th" x1="0" y1="0" x2="0" y2="40" stroke="${BLK}" stroke-width="30" stroke-linecap="round"/><g class="sn" transform="translate(0,40)"><line x1="0" y1="0" x2="0" y2="64" stroke="${BLK}" stroke-width="26" stroke-linecap="round"/><g class="ft" transform="translate(0,64)"><ellipse cx="0" cy="6" rx="20" ry="10" fill="${VIO2}"/></g></g></g>`;
let cz=null;
function mountChar(box){box.innerHTML=charSVG();const svg=box.firstElementChild;
 const g=(id)=>svg.querySelector('#'+id);
 g('cz-armL').innerHTML=armPath('l');g('cz-armR').innerHTML=armPath('r');g('cz-legs').innerHTML=legPath('l')+legPath('r');
 cz={svg,body:g('cz-body'),torso:g('cz-torso'),head:g('cz-head'),armL:g('cz-armL').firstChild,armR:g('cz-armR').firstChild,legL:g('cz-legs').children[0],legR:g('cz-legs').children[1],scene:g('cz-scene'),halo:g('cz-halo'),mouth:g('cz-mouth'),eyeR:g('cz-eyeR'),h1:g('cz-h1'),h2:g('cz-h2'),stand:0}
 return cz}
const ZONE={legs:[[170,380,34,50],[230,380,34,50]],feet:[[170,430,30,16],[230,430,30,16]],back:[[200,250,60,52]],chest:[[200,232,50,32]],arms:[[118,260,26,50],[282,260,26,50]],shoulders:[[150,206,30,16],[250,206,30,16]],hands:[[100,300,22,22],[300,300,22,22]],neck:[[200,184,30,14]],all:[[200,290,120,150]]};
function setScene(s,item){if(!cz)return;cz.stand=(s==='stand'||s==='wall'||s==='standchair')?1:0;cz.itemKind=item||null;
 let h='';
 if(s==='chair'||!s)h=`<rect x="128" y="196" width="144" height="110" rx="14" fill="#d9c9a3" stroke="#b9a37a" stroke-width="3"/><rect x="118" y="298" width="164" height="18" rx="9" fill="#c4ae80"/><rect x="128" y="316" width="10" height="120" rx="4" fill="#a99468"/><rect x="262" y="316" width="10" height="120" rx="4" fill="#a99468"/>`;
 else if(s==='wall')h=`<rect x="332" y="120" width="68" height="330" fill="#e2d6f2"/><rect x="332" y="120" width="8" height="330" fill="#b9a6e6"/>`;
 else if(s==='standchair')h=`<rect x="36" y="250" width="56" height="12" rx="6" fill="#c4ae80"/><rect x="40" y="262" width="8" height="170" rx="4" fill="#a99468"/><rect x="80" y="262" width="8" height="170" rx="4" fill="#a99468"/><rect x="36" y="190" width="10" height="64" rx="4" fill="#c4ae80"/>`;
 cz.scene.innerHTML=h;
 for(const hd of cz.svg.querySelectorAll('.item'))hd.innerHTML=item==='bottle'?`<rect x="-6" y="-2" width="12" height="26" rx="4" fill="#79b8e8" stroke="#3f7fb0" stroke-width="2"/><rect x="-3" y="-6" width="6" height="5" fill="#3f7fb0"/>`:item==='band'?`<ellipse cx="0" cy="6" rx="12" ry="7" fill="none" stroke="#e0556f" stroke-width="5"/>`:''}
const R=(a)=>a*180/Math.PI;
function applyPose(P){if(!cz)return;const st=cz.stand,thL=st?70:34,snL=st?64:60;
 cz.body.setAttribute('transform',`translate(${P.tx},${P.by*-1})`);
 const br=1+P.br*0.025;
 cz.torso.setAttribute('transform',`rotate(${P.tl} 200 300) translate(0,${-P.sh}) translate(0,300) scale(1,${br}) translate(0,-300)`);
 cz.head.setAttribute('transform',`rotate(${P.ht} 200 175)`);
 const sx=P.sh;
 const arm=(el,side,sa,ea,fw,hc,wr)=>{const s=side==='l'?1:-1,x=side==='l'?150:250,len=1-0.5*fw;
  el.setAttribute('transform',`translate(${x},${200-sx}) rotate(${s*sa}) scale(1,${len})`);
  const f=el.querySelector('.fa');f.setAttribute('transform',`translate(0,62) rotate(${s*ea})`);
  el.querySelector('.hand').setAttribute('transform',`translate(0,56) rotate(${s*wr}) scale(${1-hc*0.25})`)};
 arm(cz.armL,'l',P.l_sa,P.l_ea,P.l_fw,P.hc,P.wr);arm(cz.armR,'r',P.r_sa,P.r_ea,P.r_fw,P.hc,P.wr);
 const leg=(el,side,hip,ext,lift,fa)=>{const s=side==='l'?1:-1,x=side==='l'?178:222,y=st?304:318;
  const lf=st?lift*40:lift*30;el.setAttribute('transform',`translate(${x},${y-lf}) rotate(${s*hip})`);
  el.querySelector('.th').setAttribute('y2',thL);el.querySelector('.sn').setAttribute('transform',`translate(0,${thL}) scale(1,${1-0.45*ext})`);
  el.querySelector('.sn line').setAttribute('y2',snL);el.querySelector('.ft').setAttribute('transform',`translate(0,${snL}) rotate(${fa})`)};
 leg(cz.legL,'l',P.l_hip,P.l_ext,P.l_lift,P.l_fa);leg(cz.legR,'r',P.r_hip,P.r_ext,P.r_lift,P.r_fa);
 cz.eyeR.setAttribute('ry',P.wk>.5?1.2:5.5);
 cz.mouth.setAttribute('d',`M188 ${138-P.sm} Q200 ${142+P.sm*8} 212 ${138-P.sm}`)}
function lerpPose(a,b,f){const r={};for(const k of PKEYS)r[k]=a[k]+(b[k]-a[k])*f;return r}
const ease=u=>0.5-0.5*Math.cos(Math.PI*u);
const AMPK=['l_sa','r_sa','l_ea','r_ea','l_hip','r_hip','l_fa','r_fa','tl','ht','tx','by','sh','wr','l_lift','r_lift','l_ext','r_ext'];
const CL={l_sa:[-12,120],r_sa:[-12,120],l_ea:[-5,165],r_ea:[-5,165],l_hip:[-35,35],r_hip:[-35,35],l_fa:[-45,45],r_fa:[-45,45],tl:[-12,12],ht:[-22,22],tx:[-45,45],by:[-30,30],sh:[-10,26],wr:[-45,45],l_lift:[0,1.3],r_lift:[0,1.3],l_ext:[0,1.15],r_ext:[0,1.15]};
const easeDyn=(u,c)=>{const c3=c+1;return 1+c3*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
function poseAt(m,t,slow,frames){const C=cfg(),KF=frames||m.kf,n=KF.length,d=m.d*slow*1000,tot=n*d,x=t%tot,i=Math.floor(x/d),u=(x-i*d)/d;
 const f=C.style==='dyn'&&!m.calm?easeDyn(u,.9*C.rebond+.001):ease(u);
 const P=lerpPose(KF[i],KF[(i+1)%n],f),g=m.calm?1:C.ampl;
 if(g!==1||C.style==='dyn'){for(const k of AMPK){const v=NEUTRAL[k]+(P[k]-NEUTRAL[k])*g;let hi=CL[k][1];if(m.wide&&(k==='l_sa'||k==='r_sa'))hi=170;P[k]=Math.max(CL[k][0],Math.min(hi,v))}}
 /* vie : rebond à chaque temps, tête et corps qui balancent */
 if(!m.calm&&C.rebond>0){P.by+=Math.sin(u*Math.PI)*5*C.rebond;P.ht+=Math.sin(t/260)*1.6*C.rebond;P.tx+=Math.sin(t/420)*2.2*C.rebond}
 return P}
function showHalo(zone,on){if(!cz)return;const z=ZONE[zone]||[];cz.halo.setAttribute('opacity',on&&z.length?(RED()?.28:.35):0);
 const set=(el,zz)=>{if(!zz){el.setAttribute('opacity',0);return}el.setAttribute('cx',zz[0]);el.setAttribute('cy',zz[1]);el.setAttribute('rx',zz[2]);el.setAttribute('ry',zz[3]);el.setAttribute('opacity',1)};
 set(cz.h1,z[0]);set(cz.h2,z[1])}

/* ---------- le module (une carte, un jeu de circuits) ---------- */
const MODS=[];
function make(c){
 const p=c.p,id=s=>p+'-'+s,key=c.key;
 let prog=Object.assign({days:[],faces:{},pre:0,resume:null,opts:{reps:c.reps,rest:8}},LS.get(key,{}));
 prog.opts=Object.assign({reps:c.reps,rest:8},prog.opts);
 const save=()=>LS.set(key,prog);
 const css=document.createElement('style');
 css.textContent=`.${p}c{background:#fff9ea;border:2px solid var(--line);border-radius:26px;padding:18px;text-align:center}
.${p}c .czbox{max-width:min(92vw,520px);margin:0 auto}.${p}c svg{width:100%;height:auto;display:block}
.cz-row{display:flex;gap:14px;flex-wrap:wrap;margin-top:14px}.cz-row .big{flex:1 1 200px;min-height:84px;font-size:26px}
.cz-stop{background:#b53b3b;color:#fff;min-height:96px!important;font-size:30px!important}
.cz-pic{font-size:clamp(80px,16vw,140px);line-height:1.15}.cz-big{font-size:clamp(28px,5vw,44px);font-weight:700;line-height:1.3;margin:4px 0}
.cz-count{font-size:clamp(70px,14vw,120px);font-weight:700;color:var(--lapis2);line-height:1}
.cz-count.pop{animation:czpop .3s ease-out}@keyframes czpop{0%{transform:scale(1.5)}100%{transform:scale(1)}}
.cz-breath{width:150px;height:150px;border-radius:50%;background:#cdb8f5;margin:14px auto;opacity:.8}
.cz-ar{font-family:"Amiri Quran","Noto Naskh Arabic",serif;direction:rtl;font-size:clamp(34px,6vw,54px);line-height:1.6}
.cz-pre{display:grid;gap:12px;margin:10px 0}.cz-pre div{display:flex;gap:16px;align-items:center;background:#fff9ea;border:2px solid var(--line);border-radius:22px;padding:14px 18px;text-align:start}
.cz-pre i{font-style:normal;font-size:56px}.cz-pre b{font-size:26px;display:block}.cz-pre span{font-size:19px;color:var(--soft)}
.cz-faces button{font-size:90px;background:#fff9ea;border:3px solid var(--line);border-radius:26px;min-height:150px;flex:1 1 150px}
.cz-flowers{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;font-size:34px;text-align:center}.cz-flowers span{background:#fff9ea;border-radius:12px;padding:6px 0}
.cz-halo-pulse{animation:czp 2.4s ease-in-out infinite}@keyframes czp{50%{opacity:.18}}
@media (prefers-reduced-motion:reduce){.cz-halo-pulse{animation:none}}`;
 document.head.appendChild(css);
 document.querySelector('main').insertAdjacentHTML('beforeend',`
<section class="view" id="${id('home')}"><h2>${c.ico} ${esc(c.title)}</h2>
 <div class="cz-row"><button class="big primary" id="${id('today')}" style="min-height:110px;font-size:32px">▶ Aujourd'hui</button></div>
 <p class="msg info on" id="${id('note')}" hidden></p>
 <h3 style="margin:22px 0 8px;color:var(--soft)">Je choisis</h3><div class="cards" id="${id('cards')}"></div>
 <div class="cz-row"><button class="big ghost" id="${id('short')}">⏱ Séance très courte</button><button class="big ghost" id="${id('cal')}">🌸 Mes fleurs</button></div>
</section>
<section class="view" id="${id('pre')}"><h2>${c.ico} Avant de commencer</h2><div class="cz-pre" id="${id('prel')}"></div><div class="cz-row"><button class="big primary" id="${id('preok')}">▶</button></div></section>
<section class="view" id="${id('rem')}"><div class="cz-pre" id="${id('reml')}"></div><div class="cz-row"><button class="big primary" id="${id('remok')}">▶</button><button class="big ghost" id="${id('remstop')}" style="flex:0 0 auto">⏸</button></div></section>
<section class="view" id="${id('face')}"><div class="${p}c"><div class="cz-big">Comment vas-tu aujourd'hui ?</div><div class="cz-ar" lang="ar">كَيْفَ حَالُكِ اليَوْم؟</div>
 <div class="cz-row cz-faces"><button data-f="g">😀</button><button data-f="m">😐</button><button data-f="b">😟</button></div></div></section>
<section class="view" id="${id('mv')}"><div class="${p}c"><div class="czbox" id="${id('box')}"></div>
 <div class="cz-big" id="${id('cap')}"></div><div class="cz-count" id="${id('cnt')}"></div><div class="cz-pic" id="${id('item')}" style="font-size:54px"></div><div id="${id('aide')}"></div></div>
 <div class="cz-row"><button class="big cz-stop" id="${id('stop')}">✋ STOP · Je me repose</button></div></section>
<section class="view" id="${id('rest')}"><div class="${p}c"><div class="cz-big" id="${id('rt')}">Repos</div><div class="cz-ar" id="${id('rar')}" lang="ar">اِرْتَاحِي</div><div class="cz-breath" id="${id('br')}"></div>
 <div class="cz-row"><button class="big primary" id="${id('rgo')}">▶ Continuer</button><button class="big ghost" id="${id('rend')}">🏁 Terminer</button></div></div></section>
<section class="view" id="${id('end')}"><div class="${p}c"><div class="cz-pic">🌸👏</div><div class="cz-big" id="${id('et')}"></div><div class="cz-ar" id="${id('ear')}" lang="ar"></div>
 <div class="cz-row"><button class="big primary" id="${id('ehome')}">▶</button></div></div></section>
<section class="view" id="${id('calv')}"><h2>🌸 Mes fleurs</h2><div class="cz-flowers" id="${id('fl')}"></div><div class="cz-row"><button class="big ghost" id="${id('calback')}">← Retour</button></div></section>`);
 /* réglages Kamel */
 $('v-set').insertAdjacentHTML('beforeend',`<div class="arkamel" id="${id('kamel')}" style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">${c.ico} ${esc(c.title)}</h3>
 <p id="${id('ktxt')}"></p><label for="${id('kreps')}">Nombre de répétitions par mouvement</label><select id="${id('kreps')}">${[4,5,6,8,10,12].map(n=>`<option>${n}</option>`).join('')}</select>
 <label for="${id('krest')}">Repos entre deux mouvements (secondes)</label><select id="${id('krest')}">${[5,8,12,20].map(n=>`<option>${n}</option>`).join('')}</select>
 <p style="font-size:16px">Variantes plus difficiles et progression automatique : non activées (aucune progression sans ton accord). Les rappels de prudence sont des rappels généraux : à faire valider par le médecin.</p>
 ${c.kine?`<p id="${id('kfaces')}"></p>`:''}
 <div class="tools"><button class="big ghost" id="${id('kpre')}">Revoir l'écran de précaution</button></div></div>`);
 const paintK=()=>{const x=prog.days.length;$(id('ktxt')).textContent='Jours faits : '+x+' · voix arabe : '+(vAr?'trouvée ('+vAr.name+')':'pas sur la tablette (voix en ligne Google utilisée, voir Réglages, Voix)');
  $(id('kreps')).value=String(prog.opts.reps);$(id('krest')).value=String(prog.opts.rest);
  if(c.kine){const f=Object.entries(prog.faces).slice(-14).map(([d,v])=>d.slice(5)+' '+({g:'😀',m:'😐',b:'😟'}[v]||'')).join(' · ');$(id('kfaces')).textContent='Visage du jour (14 derniers, local à la tablette) : '+(f||'aucun')}};
 $(id('kreps')).addEventListener('change',()=>{prog.opts.reps=+$(id('kreps')).value;save()});
 $(id('krest')).addEventListener('change',()=>{prog.opts.rest=+$(id('krest')).value;save()});
 $('opset').addEventListener('click',()=>{findVoices();paintK()});

 const toast=(t)=>{const n=$(id('note'));n.textContent=t;n.hidden=false};
 let circ=null,steps=[],si=0,short=false,mode='',t0=0,raf=0,reps=0,lastCycle=-1,slow=1,restTimer=0,stopped=false,gentle=false;
 const slowF=()=>(RED()?1.5:1)*(c.slow||1)/cfg().vitesse;
 function openHome(){stopAnim();hush();A.title(c.title);$(id('note')).hidden=true;
  $(id('cards')).innerHTML=c.circuits.map(k=>`<button class="card" data-c="${k.id}"><span class="ico" style="font-size:52px">${k.ic}</span><span class="fr">${esc(k.name)}</span><span class="meta">${esc(k.sub)}</span></button>`).join('');
  if(prog.days.length&&!prog.days.includes(today())&&prog.days[prog.days.length-1]!==today())toast('Content de te revoir 🌿');
  A.show(id('home'))}
 $(c.card).addEventListener('click',openHome);
 $(id('cards')).addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;start(c.circuits.find(k=>k.id===b.dataset.c),false)});
 $(id('today')).addEventListener('click',()=>{const r=prog.resume;if(r&&r.date===today()&&c.circuits.find(k=>k.id===r.c)){start(c.circuits.find(k=>k.id===r.c),!!r.short,r.i);return}
  const d=Math.floor(Date.now()/864e5);start(c.circuits[d%c.circuits.length],false)});
 $(id('short')).addEventListener('click',()=>{const d=Math.floor(Date.now()/864e5);start(c.circuits[d%c.circuits.length],true)});
 $(id('cal')).addEventListener('click',()=>{const n=35,cells=[];for(let i=n-1;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);cells.push(`<span>${prog.days.includes(d)?'🌸':'·'}</span>`)}
  $(id('fl')).innerHTML=cells.join('');A.title('🌸');A.show(id('calv'))});
 $(id('calback')).addEventListener('click',openHome);
 function preScreen(){$(id('prel')).innerHTML=c.pre.map(x=>`<div><i>${x[0]}</i><p style="margin:0"><b>${esc(x[1])}</b><span class="cz-ar" lang="ar" style="font-size:30px;display:block">${esc(x[2])}</span></p></div>`).join('');
  A.show(id('pre'));setTimeout(()=>say(c.pre.map(x=>x[2]).join('. '),.75),300)}
 $(id('preok')).addEventListener('click',()=>{prog.pre=1;save();hush();after_pre()});
 $(id('kpre')).addEventListener('click',()=>{go.after=()=>openHome();preScreen();A.show(id('pre'))});
 const go={after:null};
 function after_pre(){if(go.after){const f=go.after;go.after=null;f();return}remind()}
 function remind(){if(!cfg().rappels){afterRemind();return}$(id('reml')).innerHTML=c.rem.map(x=>`<div><i>${x[0]}</i><p style="margin:0"><b>${esc(x[1])}</b><span class="cz-ar" lang="ar" style="font-size:30px;display:block">${esc(x[2])}</span></p></div>`).join('');
  A.show(id('rem'));setTimeout(()=>say(c.rem.map(x=>x[2]).join('. '),.75),300)}
 $(id('remstop')).addEventListener('click',()=>{hush();openHome()});
 function afterRemind(){if(c.kine&&!(prog.faces[today()]))A.show(id('face'));else begin()}
 $(id('remok')).addEventListener('click',()=>{hush();afterRemind()});
 $(id('face')).addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;prog.faces[today()]=b.dataset.f;save();gentle=b.dataset.f==='b';
  if(gentle){choixDoux()}else begin()});
 let forceShort=false;
 function choixDoux(){const z=$(id('face'));z.querySelectorAll('.cz-choix').forEach(x=>x.remove());
  say('سَنَفْعَلُ شَيْئًا لَطِيفًا جِدًّا');
  const row=document.createElement('div');row.className='cz-row cz-choix';
  const b1=document.createElement('button');b1.className='big primary';b1.textContent='🌿 Séance très douce';
  b1.onclick=()=>{hush();forceShort=true;begin()};
  const b2=document.createElement('button');b2.className='big ghost';b2.textContent='🧘 Repos et respiration';
  b2.onclick=()=>{hush();restMode('Un moment de calme',true,()=>{forceShort=false;openHome()})};
  row.append(b1,b2);z.append(row)}
 function start(k,sh,from){circ=k;short=!!sh;steps=(short?k.short:k.steps).slice();si=from||0;gentle=false;
  prog.resume={date:today(),c:k.id,short,i:si};save();
  if(!prog.pre){go.after=()=>remind();preScreen();return}remind()}
 function showAide(m){const a=$(id('aide'));if(!a||!window.AIDE)return;const GL=window.GL||{fr2en:{}};a.innerHTML=AIDE.html({tr:AIDE.lat(m.ar),en:GL.fr2en[m.fr]||'',ar:m.ar})}
 function begin(){if(forceShort&&circ){short=true;steps=(circ.short||steps).slice();si=0;forceShort=false}
  runStep()}
 /* ----- boucle d'animation ----- */
 function stopAnim(){cancelAnimationFrame(raf);raf=0;clearTimeout(restTimer)}
 function runStep(){if(si>=steps.length){finish();return}
  const m=MV[steps[si]];if(!m){si++;runStep();return}
  prog.resume={date:today(),c:circ.id,short,i:si};save();
  mountChar($(id('box')));setScene(m.scene,m.item);showHalo(m.zone,true);cz.halo.classList.add('cz-halo-pulse');
  const C0=cfg();slow=m.calm?Math.max(slowF(),(RED()?1.5:1)*(c.slow||1)):slowF(); // un mouvement calme n'est jamais accéléré au-delà de v2.0.21
  reps=C0.reps||prog.opts.reps;if(gentle)reps=Math.min(4,reps);if(m.hold)reps=1;if(m.calm)reps=Math.min(reps,3);holdSw=0;
  $(id('cap')).textContent=m.fr;showAide(m);$(id('cnt')).textContent='';$(id('item')).textContent=(m.mat||'');
  stopped=false;mode=C0.demo&&!m.calm?'demo':'with';t0=performance.now();lastCycle=-1;if(mode==='with')$(id('cnt')).textContent=m.hold?'':'1 / '+reps;A.title(c.title+' '+(si+1)+' / '+steps.length);A.show(id('mv'));
  talk('nom',m.ar+(C0.demo?'. اُنْظُرِي إِلَيَّ':''),.85);tick()}
 let holdSw=0;
 function tick(){const m=MV[steps[si]],now=performance.now(),el=now-t0,cycle=m.kf.length*m.d*slow*1000;
  const cyc=Math.floor(el/cycle),C=cfg(),HOLD=m.hold?Math.max(5,Math.round(m.hold*C.tenue)):0;
  if(mode==='demo'){if(m.hold?el>=cycle*.5:cyc>=C.demo){mode='with';t0=performance.now();lastCycle=-1;holdSw=0;talk('guide','اِتْبَعِينِي الْآنَ'+(m.hold?'':'. '+NUM[0]),.8);$(id('cnt')).textContent=m.hold?'':'1 / '+reps;}}
  else if(mode==='with'){
   if(m.hold){const left=Math.ceil((HOLD*1000-el)/1000);$(id('cnt')).textContent=left>0?left:'';if(el>=HOLD*1000){mode='';next();return}}
   else{if(cyc!==lastCycle){lastCycle=cyc;if(cyc>=reps){mode='';talk('fin','أَحْسَنْتِ');next();return}$(id('cnt')).textContent=(cyc+1)+' / '+reps;{const cn=$(id('cnt'));cn.classList.remove('pop');void cn.offsetWidth;cn.classList.add('pop')}if(cyc>0)talk('guide',NUM[Math.min(cyc,NUM.length-1)],.9)}}}
  let HK=null,half=false;
  if(m.hold){HK=m.kf[0];if(m.kf.length>2){half=mode==='with'?el>=HOLD*500:el>=cycle/2;if(half)HK=m.kf[2];if(mode==='with'&&half&&!holdSw){holdSw=1;talk('guide','وَالْآنَ الرِّجْلُ الْأُخْرَى',.8)}}}
  // v2.1 : transition animée vers la pose tenue ; amplitude/style/vitesse admin ne sont plus écrasés par une pose figée.
  const P=poseAt(m,m.hold?Math.min(el,m.d*slow*1000):el,slow,m.hold&&HK?[m.kf[0],HK]:null);
  P.wk=(mode==='with'&&Math.floor(el/1500)%9===8)?1:0;applyPose(P);
  raf=requestAnimationFrame(tick)}
 function next(){stopAnim();showHalo('',false);si++;prog.resume={date:today(),c:circ.id,short,i:si};save();
  if(si>=steps.length){finish();return}if(cfg().repos>0)restMode('Repos',false,()=>runStep());else runStep()}
 function restMode(title,long,cb){stopAnim();hush();$(id('rt')).textContent=title;A.show(id('rest'));
  const secs=long?25:cfg().repos,br=$(id('br'));let t=performance.now();
  talk(long?'nom':'guide',long?'تَنَفَّسِي بِهُدُوء. شَهِيق. زَفِير':'اِرْتَاحِي. شَهِيق. زَفِير',.75);
  const loop=()=>{const e=(performance.now()-t)/1000,k=0.5-0.5*Math.cos(e*Math.PI/2.5);br.style.transform=`scale(${.7+.5*k})`;
   if(!long&&e>=secs){cb&&cb();return}
   restTimer=requestAnimationFrame(loop);raf=restTimer};
  loop();
  $(id('rgo')).onclick=()=>{stopAnim();hush();if(cb)cb();else if(si<steps.length)runStep();else openHome()};
  $(id('rend')).onclick=()=>{stopAnim();hush();openHome()}}
 $(id('stop')).addEventListener('click',()=>{stopAnim();hush();restMode('Je me repose',true,()=>runStep())});
 function finish(){stopAnim();hush();if(!prog.days.includes(today()))prog.days.push(today());prog.resume=null;save();
  const ph=pick(c.phrases);$(id('et')).textContent='Bravo ! 🎉';$(id('ear')).textContent=ph;A.title('Bravo');A.show(id('end'));talk('fin','أَحْسَنْتِ. '+ph,.75)}
 $(id('ehome')).addEventListener('click',openHome);
 $('home').addEventListener('click',()=>{stopAnim();hush()});
 MODS.push({p,key,open:openHome,prog:()=>prog});
 return{open:openHome}
}
window.CORPS={mv,make,MV,ZONE,full,cfg,SPDEF,_t:{applyPose,mountChar,setScene,poseAt,NEUTRAL}};
})();
