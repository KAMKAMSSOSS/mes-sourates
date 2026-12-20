/* Lecteur vocal flottant continu (v2.2.0) + gestionnaire universel des boutons flottants.
   1) Lit tout ce qui est visible à l'écran, petit à petit (phrase par phrase), avec surbrillance progressive
      et défilement automatique jusqu'en bas de la page (y compris les longs cours PDF / images via OCR Gemini + cache).
   2) Traduit en direct dans la langue choisie dans Réglages (avec cache local hors ligne et repli doux).
   3) Bouton flottant présent PARTOUT (accueil, applis, cours Tajwîd, etc.) tant qu'il n'est pas jeté.
   4) Tous les boutons flottants peuvent être déplacés ou jetés définitivement dans une poubelle stratégique
      (glisser vers le haut), et réaffichés depuis la Boîte à outils, les Réglages ou le Mode admin.
   Clés localStorage : 'sour-flottants-jetes', 'sour-flottants-pos', 'sour-ocr-cache', 'sour-trad-cache'. */
(()=>{
const LS={
  get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const el=(t,p,...k)=>{const e=document.createElement(t);Object.entries(p||{}).forEach(([key,val])=>{if(key==='role'||key.startsWith('data-')||key.startsWith('aria-'))e.setAttribute(key,String(val));else e[key]=val});e.append(...k.filter(x=>x!=null&&x!==false));return e};
const byId=id=>document.getElementById(id);

/* ---------- Catalogue des boutons flottants gérés ---------- */
const DEFS=[
  {id:'lecteur',nom:'Lecture audio continue',icone:'🎧',sel:'#lecteur-fab'},
  {id:'micro',nom:'Micro « Mes audios »',icone:'🎤',sel:'#au-fab'},
  {id:'retour',nom:'Bouton « Retour »',icone:'←',sel:'#retour-fab'},
  {id:'outils',nom:'Boutons d’assistance',icone:'🧰',sel:'#mama-flottants'},
  {id:'voyant',nom:'Voyant IA',icone:'🔎',sel:'#mama-voyant'},
  {id:'dock',nom:'Dock du bas',icone:'⚡',sel:'#mama-dock'},
  {id:'cnup',nom:'Flèche haut de liste',icone:'↑',sel:'#cn-up'}
];
const KEY_JETES='sour-flottants-jetes';
const KEY_POS='sour-flottants-pos';
const KEY_OCR='sour-ocr-cache';
const KEY_TRAD='sour-trad-cache';

const getJetes=()=>{const a=LS.get(KEY_JETES,[]);return Array.isArray(a)?a:[]};
const setJetes=a=>LS.set(KEY_JETES,[...new Set(a)]);
const estJete=id=>getJetes().includes(id);
const getPos=()=>{const o=LS.get(KEY_POS,{});return o&&typeof o==='object'?o:{}};
const setPos=o=>LS.set(KEY_POS,o);

/* ---------- CSS ---------- */
const styleMasque=el('style',{id:'flottants-masque'});
document.head.append(styleMasque,el('style',{id:'lecteur-css',textContent:`
#lecteur-fab{position:fixed;right:max(14px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);z-index:10008;width:74px;height:74px;border-radius:50%;border:3px solid #fff;background:linear-gradient(145deg,#5b3fd6,#1f4e8c);color:#fff;font:inherit;font-size:32px;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .12s,box-shadow .12s}
#lecteur-fab.actif{background:linear-gradient(145deg,#2e7d4f,#165c3a);box-shadow:0 0 0 5px rgba(46,125,79,.32),0 6px 20px rgba(0,0,0,.35)}
#lecteur-fab:active{transform:scale(.95)}
#lecteur-fab.perso{transform:none}
#lecteur-fab .lf-badge{position:absolute;right:-4px;bottom:-4px;background:#b8862b;color:#fff;font-size:12px;font-weight:800;padding:2px 6px;border-radius:10px;border:2px solid #fff;line-height:1.1}
#lecteur-fab[hidden]{display:none!important}
body.lect-drag{user-select:none;-webkit-user-select:none}
#flottant-poubelle{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%) translateY(-130%);z-index:10050;min-width:min(320px,86vw);padding:14px 20px;border-radius:26px;border:3px dashed #fff;background:rgba(179,38,30,.95);color:#fff;font:inherit;font-size:21px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 8px 28px rgba(0,0,0,.45);transition:transform .18s ease,background .12s,scale .12s;pointer-events:auto}
#flottant-poubelle.on{transform:translateX(-50%) translateY(0)}
#flottant-poubelle.over{background:#d93025;transform:translateX(-50%) translateY(0) scale(1.08);box-shadow:0 0 0 8px rgba(217,48,37,.35),0 10px 30px rgba(0,0,0,.5)}
#lecteur-barre{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10015;width:min(640px,96vw);background:rgba(22,58,106,.97);color:#fff;border:3px solid #fff;border-radius:24px;padding:10px 12px;box-shadow:0 8px 28px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:8px}
#lecteur-barre[hidden]{display:none!important}
body.mama-admin-on #lecteur-barre{bottom:86px}
#lecteur-barre .lb-sub{font-size:19px;line-height:1.35;background:rgba(255,255,255,.14);border-radius:14px;padding:7px 11px;max-height:92px;overflow:auto;word-break:break-word}
#lecteur-barre .lb-prog{height:6px;background:rgba(255,255,255,.25);border-radius:6px;overflow:hidden}
#lecteur-barre .lb-prog i{display:block;height:100%;background:#ffd76a;width:0;transition:width .25s}
#lecteur-barre .lb-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:nowrap}
#lecteur-barre .lb-btn{flex:1 1 auto;min-width:48px;min-height:54px;border:2px solid rgba(255,255,255,.5);border-radius:16px;background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:21px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:4px 8px}
#lecteur-barre .lb-btn.pri{background:#2e7d4f;border-color:#fff}
#lecteur-barre .lb-btn.stop{background:#b3261e;border-color:#fff}
#lecteur-barre .lb-cnt{font-size:15px;font-weight:700;white-space:nowrap;padding:0 4px;font-variant-numeric:tabular-nums}
.lect-bloc-actif{outline:5px solid #5b3fd6!important;outline-offset:4px!important;border-radius:12px!important;box-shadow:0 0 0 8px rgba(91,63,214,.16)!important}
.lect-bloc-lu{background-image:linear-gradient(rgba(46,125,79,.07),rgba(46,125,79,.07))}
mark.lect-phrase-active{background:#ffe57f!important;color:#1d1b16!important;border-radius:6px;padding:1px 4px;box-shadow:0 0 0 2px #5b3fd6}
mark.lect-phrase-lu{background:rgba(46,125,79,.16);color:inherit;border-radius:4px;padding:0 2px}
#lect-toast{position:fixed;left:50%;top:max(18px,env(safe-area-inset-top));transform:translateX(-50%);z-index:10060;width:min(540px,92vw);background:#1d1b16;color:#fff;border-radius:20px;padding:12px 16px;font:inherit;font-size:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 8px 24px rgba(0,0,0,.4)}
#lect-toast button{font:inherit;font-size:17px;font-weight:700;min-height:46px;padding:4px 12px;border-radius:12px;border:2px solid #ffd76a;background:transparent;color:#ffd76a;cursor:pointer;white-space:nowrap}
#flottants-modal{position:fixed;inset:0;z-index:10040;background:rgba(29,27,22,.6);display:flex;align-items:flex-end;justify-content:center;padding:14px}
#flottants-modal .fm-box{width:min(640px,100%);max-height:88vh;overflow:auto;background:var(--bg,#f7f1e3);color:var(--ink,#1d1b16);border-radius:26px;padding:20px}
#flottants-modal .fm-row{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:2px solid var(--line,#e4d9bf);padding:10px 0;flex-wrap:wrap}
#flottants-modal .fm-nom{font-size:20px;font-weight:700;flex:1 1 200px}
#flottants-modal .fm-act{min-height:56px;padding:6px 14px;border-radius:14px;border:2px solid var(--line,#e4d9bf);background:var(--paper,#fff);color:var(--ink,#1d1b16);font:inherit;font-size:18px;font-weight:700;cursor:pointer}
#flottants-modal .fm-act.pri{background:var(--lapis,#1f4e8c);color:#fff;border-color:var(--lapis,#1f4e8c)}
#flottants-modal .fm-act.del{background:#fdeceb;color:#b3261e;border-color:#b3261e}
@media(max-width:600px){#lecteur-fab{width:64px;height:64px;font-size:27px}#lecteur-barre .lb-btn{min-height:50px;font-size:18px;padding:4px 6px}}
#maj-badge{position:fixed;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:10025;display:flex;align-items:center;gap:6px;background:linear-gradient(135deg,#c98a12,#a56908);color:#fff;border:3px solid #fff;border-radius:24px;padding:6px 10px 6px 12px;box-shadow:0 5px 18px rgba(0,0,0,.32);font:inherit;font-size:16px;font-weight:800;max-width:min(340px,84vw)}
#maj-badge[hidden]{display:none!important}
#maj-badge .mb-go{background:transparent;border:0;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer;display:flex;align-items:center;gap:6px;padding:4px 2px;min-height:40px;text-align:left}
#maj-badge .mb-dot{width:11px;height:11px;border-radius:50%;background:#ffe57f;flex:0 0 auto;animation:maj-pulse 1.6s ease-in-out infinite}
@keyframes maj-pulse{50%{transform:scale(1.35);opacity:.65}}
#maj-badge .mb-ico{background:rgba(255,255,255,.22);border:0;color:#fff;border-radius:50%;width:36px;height:36px;font-size:17px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
@media(prefers-reduced-motion:reduce){#maj-badge .mb-dot{animation:none}}
@media(max-width:600px){#maj-badge{font-size:14px;padding:4px 7px 4px 10px}#maj-badge .mb-go{font-size:14px}#maj-badge .mb-ico{width:32px;height:32px;font-size:15px}}
`}));

/* ---------- Application des masques et positions ---------- */
function appliquerMasques(){
  const jetes=getJetes();
  const regles=DEFS.filter(d=>jetes.includes(d.id)).map(d=>d.sel+'{display:none!important}');
  styleMasque.textContent=regles.join('\n');
  if(jetes.includes('lecteur'))stop();
}
function clampPos(elNode,left,top){
  const r=elNode.getBoundingClientRect();
  const w=r.width||74,h=r.height||74;
  return{
    left:Math.max(6,Math.min(innerWidth-w-6,Math.round(left))),
    top:Math.max(6,Math.min(innerHeight-h-6,Math.round(top)))
  };
}
function appliquerPositions(){
  const pos=getPos();
  DEFS.forEach(d=>{
    const p=pos[d.id],node=document.querySelector(d.sel);
    if(!node||!p||d.id==='dock')return;
    const c=clampPos(node,p.left,p.top);
    node.style.left=c.left+'px';
    node.style.top=c.top+'px';
    node.style.right='auto';
    node.style.bottom='auto';
    if(d.id==='lecteur')node.classList.add('perso');
  });
}
function reinitialiserPos(id){
  const pos=getPos();delete pos[id];setPos(pos);
  const d=DEFS.find(x=>x.id===id);
  const node=d&&document.querySelector(d.sel);
  if(node){
    node.style.left='';node.style.top='';node.style.right='';node.style.bottom='';
    if(id==='lecteur')node.classList.remove('perso');
  }
}

let toastTimer=0;
function toast(msg,undoFn){
  byId('lect-toast')?.remove();
  const t=el('div',{id:'lect-toast',role:'status'},el('span',{textContent:msg}));
  if(undoFn){const b=el('button',{type:'button',textContent:'↩ Annuler'});b.addEventListener('click',()=>{t.remove();undoFn()});t.append(b)}
  document.body.append(t);
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.remove(),undoFn?8000:3500);
}

function jeter(id){
  const d=DEFS.find(x=>x.id===id);if(!d)return;
  const avant=getJetes();
  if(!avant.includes(id))setJetes([...avant,id]);
  appliquerMasques();
  toast(d.icone+' « '+d.nom+' » rangé. Réafficher : Boîte à outils ou Réglages.',()=>{setJetes(avant);appliquerMasques();appliquerPositions()});
  window.dispatchEvent(new Event('flottants-change'));
}
function reafficher(id){
  setJetes(getJetes().filter(x=>x!==id));
  reinitialiserPos(id);
  appliquerMasques();
  window.dispatchEvent(new Event('flottants-change'));
}
function toutReafficher(){
  setJetes([]);
  DEFS.forEach(d=>reinitialiserPos(d.id));
  appliquerMasques();
  toast('✅ Tous les boutons flottants sont réaffichés.');
  window.dispatchEvent(new Event('flottants-change'));
}
function ouvrirGestion(){
  byId('flottants-modal')?.remove();
  const box=el('div',{className:'fm-box'});
  const paint=()=>{
    const jetes=getJetes();
    const rows=DEFS.map(d=>{
      const cache=jetes.includes(d.id);
      const act=el('button',{type:'button',className:'fm-act '+(cache?'pri':'del'),textContent:cache?'♻️ Réafficher':'🗑 Jeter'});
      act.addEventListener('click',()=>{if(cache)reafficher(d.id);else jeter(d.id);paint()});
      return el('div',{className:'fm-row'},el('span',{className:'fm-nom',textContent:d.icone+' '+d.nom+(cache?' (caché)':'')}),act);
    });
    const reset=el('button',{type:'button',className:'big primary',style:'width:100%;margin-top:14px',textContent:'↺ Tout réafficher et remettre à leur place'});
    reset.addEventListener('click',()=>{toutReafficher();paint()});
    const close=el('button',{type:'button',className:'big ghost',style:'width:100%;margin-top:10px',textContent:'✕ Fermer'});
    close.addEventListener('click',()=>byId('flottants-modal')?.remove());
    box.replaceChildren(
      el('h2',{textContent:'♻️ Boutons flottants'}),
      el('p',{textContent:'Astuce : maintenez et glissez n’importe quel bouton flottant vers la poubelle rouge en haut pour le cacher définitivement. Vous pouvez toujours le réafficher ici.'}),
      ...rows,reset,close
    );
  };
  paint();
  const ov=el('div',{id:'flottants-modal',role:'dialog','aria-modal':'true','aria-label':'Boutons flottants'},box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});
  document.body.append(ov);
}

/* ---------- Drag & drop vers la poubelle stratégique ---------- */
let poubelle=null,dragIgnoreClick=false;
function assurerPoubelle(){
  if(!poubelle){
    poubelle=el('div',{id:'flottant-poubelle',role:'region','aria-label':'Zone poubelle'},el('span',{textContent:'🗑 Jeter ici pour cacher'}));
    document.body.append(poubelle);
  }
  return poubelle;
}
function surPoubelle(x,y){
  if(!poubelle)return false;
  const r=poubelle.getBoundingClientRect();
  return x>=r.left-24&&x<=r.right+24&&y>=r.top-24&&y<=r.bottom+36;
}
function brancherDrag(id,node){
  if(!node||node.dataset.dragInit==='1')return;
  node.dataset.dragInit='1';
  node.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(id==='outils'&&e.target.closest('button')&&node.children.length>1)return;
    const pid=e.pointerId,sx=e.clientX,sy=e.clientY;
    const rect=node.getBoundingClientRect();
    const ox=sx-rect.left,oy=sy-rect.top;
    let actif=false;
    const activer=()=>{
      if(actif)return;actif=true;
      assurerPoubelle().classList.add('on');
      document.body.classList.add('lect-drag');
      try{navigator.vibrate?.(35)}catch(_){}
    };
    const timer=setTimeout(activer,420);
    const move=ev=>{
      if(ev.pointerId!==pid)return;
      if(!actif&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>14)activer();
      if(!actif)return;
      ev.preventDefault();
      const c=clampPos(node,ev.clientX-ox,ev.clientY-oy);
      node.style.left=c.left+'px';node.style.top=c.top+'px';
      node.style.right='auto';node.style.bottom='auto';
      if(id==='lecteur')node.classList.add('perso');
      poubelle.classList.toggle('over',surPoubelle(ev.clientX,ev.clientY));
    };
    const fin=ev=>{
      if(ev.pointerId!==pid)return;
      clearTimeout(timer);
      removeEventListener('pointermove',move);
      removeEventListener('pointerup',fin);
      removeEventListener('pointercancel',fin);
      if(!actif)return;
      dragIgnoreClick=true;setTimeout(()=>{dragIgnoreClick=false},350);
      const dedans=surPoubelle(ev.clientX,ev.clientY);
      poubelle.classList.remove('on','over');
      document.body.classList.remove('lect-drag');
      if(dedans){
        reinitialiserPos(id);
        jeter(id);
      }else{
        const c=clampPos(node,ev.clientX-ox,ev.clientY-oy);
        const pos=getPos();pos[id]=c;setPos(pos);
      }
    };
    addEventListener('pointermove',move,{passive:false});
    addEventListener('pointerup',fin);
    addEventListener('pointercancel',fin);
  });
}
function attacherTousDrags(){
  DEFS.forEach(d=>{
    if(d.id==='dock')return;
    const node=document.querySelector(d.sel);
    if(node)brancherDrag(d.id,node);
  });
}

/* ---------- Utilitaires de découpage en phrases et surbrillance ---------- */
function decouperPhrases(texte){
  const t=String(texte||'').replace(/\s+/g,' ').trim();
  if(!t)return[];
  const brut=t.split(/(?<=[.!?؟؛।])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  const out=[];
  brut.forEach(s=>{
    if(s.length<=170){out.push(s);return}
    let reste=s;
    while(reste.length>170){
      let idx=reste.lastIndexOf('،',170);
      if(idx<60)idx=reste.lastIndexOf(',',170);
      if(idx<60)idx=reste.lastIndexOf(';',170);
      if(idx<60)idx=reste.lastIndexOf(' ',170);
      if(idx<40)idx=170;
      out.push(reste.slice(0,idx+1).trim());
      reste=reste.slice(idx+1).trim();
    }
    if(reste)out.push(reste);
  });
  return out;
}
function hashTxt(s){
  let h=0;const str=String(s);
  for(let i=0;i<str.length;i++){h=((h<<5)-h)+str.charCodeAt(i);h|=0}
  return Math.abs(h).toString(36)+'_'+str.length;
}
function vueActive(){return document.querySelector('main .view.on')||byId('v-home')}
function visible(x){
  return !!(x&&x.isConnected&&!x.hidden&&getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden'&&(x.offsetWidth||x.offsetHeight||x.getClientRects().length)&&x.getAttribute('aria-hidden')!=='true');
}

/* Collecte TOUT ce qui est lisible de haut en bas (aucune limite de 35 blocs !) */
function collecterSegments(){
  const vue=vueActive();if(!vue)return[];
  const sel='h1,h2,h3,h4,p,li,blockquote,figcaption,dt,dd,td,th,label,button,.card,.mt-nom,.bnom,.fr,.meta,.consigne,.tj-dua,.tj-nom,.ar,.msg,.tj-doc img,img.lect-ok';
  const tous=[...vue.querySelectorAll(sel)].filter(x=>
    visible(x)&&!x.closest('#lecteur-fab,#lecteur-barre,#flottant-poubelle,#mama-flottants,#mama-dock,#mama-guide-bar,#admin-bandeau,#mama-sheet,#mama-voyant,#au-fab,#retour-fab,#flottants-modal,#lect-toast')
  );
  const blocs=[];
  tous.forEach(x=>{
    if(x.tagName==='IMG'){
      const r=x.getBoundingClientRect();
      if(x.closest('.tj-doc')||(r.width>=220&&r.height>=150))blocs.push(x);
      return;
    }
    if(blocs.some(b=>b.tagName!=='IMG'&&b.contains(x)))return;
    if(x.querySelector('h1,h2,h3,h4,p,li,button,.tj-doc img'))return;
    const t=(x.innerText||x.textContent||'').replace(/\s+/g,' ').trim();
    if(t.length>1)blocs.push(x);
  });
  const segs=[];
  blocs.forEach(node=>{
    if(node.tagName==='IMG'){
      segs.push({node,type:'img',src:node.currentSrc||node.src||'',alt:node.alt||'Page de document',phrases:null});
      return;
    }
    const texte=(node.innerText||node.textContent||'').replace(/\s+/g,' ').trim();
    const phrases=decouperPhrases(texte);
    phrases.forEach((ph,pi)=>segs.push({node,type:'txt',texte:ph,pi,totalPhrases:phrases.length,estAr:!!node.closest('.ar,[dir="rtl"],[lang="ar"]')}));
  });
  return segs;
}

/* ---------- OCR d'une image/page PDF + cache ---------- */
function imageVersBase64(img){
  return new Promise((ok,ko)=>{
    try{
      const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
      if(!w||!h)return ko(new Error('dim'));
      const scale=Math.min(1,1100/w);
      const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      ok(c.toDataURL('image/jpeg',.72).split(',')[1]);
    }catch(e){ko(e)}
  });
}
async function ocrImage(seg){
  const cache=LS.get(KEY_OCR,{});
  const k=seg.src.replace(location.origin,'');
  if(cache[k]&&cache[k].length>5)return cache[k];
  const cfg=window.VOIX?.getLectCfg?.()||{ocr:true};
  if(cfg.ocr===false||navigator.onLine===false||!window.SOURATES?.services?.gemini)return seg.alt||'';
  const img=seg.node;
  if(!img.complete)await new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true});setTimeout(r,4000)});
  let data='';
  try{data=await imageVersBase64(img)}catch(e){return seg.alt||''}
  try{
    const g=await window.SOURATES.services.gemini('lecteur-ocr',[
      {text:'Lis et transcris fidèlement TOUT le texte visible sur cette page de cours ou document, dans l\'ordre de lecture (de haut en bas). Garde les phrases complètes et mets les harakât si c\'est de l\'arabe. Réponds uniquement avec le texte lu, sans commentaire.'},
      {mime:'image/jpeg',data}
    ],false);
    if(g&&g.ok&&g.texte&&g.texte.trim().length>3){
      const t=g.texte.trim();
      cache[k]=t;
      const ks=Object.keys(cache);if(ks.length>40)delete cache[ks[0]];
      LS.set(KEY_OCR,cache);
      return t;
    }
  }catch(e){}
  return seg.alt||'';
}

/* ---------- Traduction EN LIVE + cache ---------- */
async function traduireLive(texte,srcLang,targetLang){
  if(!targetLang||targetLang==='auto'||targetLang===srcLang)return texte;
  const cfg=window.VOIX?.getLectCfg?.()||{traduire:true};
  if(cfg.traduire===false)return texte;
  const k=targetLang+'|'+hashTxt(texte);
  const cache=LS.get(KEY_TRAD,{});
  if(cache[k])return cache[k];
  if(navigator.onLine===false||!window.SOURATES?.services?.gemini)return texte;
  const nomLang=window.VOIX?.label?.(targetLang)||targetLang;
  const consigneHar=targetLang==='ar'?' IMPORTANT : ajoute TOUTES les harakât complètes (voyelles arabes) sur chaque mot arabe.':'';
  try{
    const g=await window.SOURATES.services.gemini('lecteur-trad',[
      {text:'Traduis fidèlement cette phrase en '+nomLang+'.'+consigneHar+' Réponds uniquement avec la traduction, sans guillemets ni commentaire.\n\n'+texte}
    ],false);
    if(g&&g.ok&&g.texte&&g.texte.trim()){
      const out=g.texte.trim();
      cache[k]=out;
      const ks=Object.keys(cache);if(ks.length>250)delete cache[ks[0]];
      LS.set(KEY_TRAD,cache);
      return out;
    }
  }catch(e){}
  return texte;
}

/* ---------- Surbrillance progressive ---------- */
let savedDom=null;
function restaurerDom(){
  if(savedDom&&savedDom.node&&savedDom.node.isConnected){
    try{savedDom.node.innerHTML=savedDom.html}catch(e){}
  }
  savedDom=null;
}
function nettoyerSurbrillance(){
  restaurerDom();
  document.querySelectorAll('.lect-bloc-actif').forEach(x=>x.classList.remove('lect-bloc-actif'));
}
function surlignerSegment(seg,texteAffiche){
  document.querySelectorAll('.lect-bloc-actif').forEach(x=>{if(x!==seg.node){x.classList.remove('lect-bloc-actif');x.classList.add('lect-bloc-lu')}});
  if(savedDom&&savedDom.node!==seg.node)restaurerDom();
  seg.node.classList.add('lect-bloc-actif');
  try{seg.node.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}
  if(seg.type==='txt'&&seg.totalPhrases>1&&seg.node.children.length===0){
    const raw=seg.node.textContent||'';
    const pos=raw.indexOf(seg.texte);
    if(pos>=0){
      if(!savedDom)savedDom={node:seg.node,html:seg.node.innerHTML};
      const avant=raw.slice(0,pos),apres=raw.slice(pos+seg.texte.length);
      const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
      seg.node.innerHTML=(avant?'<mark class="lect-phrase-lu">'+esc(avant)+'</mark>':'')+'<mark class="lect-phrase-active">'+esc(seg.texte)+'</mark>'+esc(apres);
    }
  }
  const sub=byId('lecteur-sub');
  if(sub){
    sub.textContent=texteAffiche;
    const estRtl=window.VOIX?.detect?.(texteAffiche)==='ar'||window.VOIX?.detect?.(texteAffiche)==='ur';
    sub.dir=estRtl?'rtl':'ltr';
  }
}

/* ---------- Moteur de lecture continue non-stop ---------- */
let etat=null; // {segs, i, pause, annule}
let fab=null,barre=null;
function peindreBadge(){
  if(!fab)return;
  const lc=window.VOIX?.getLectCfg?.()||{lang:'auto'};
  let b=fab.querySelector('.lf-badge');
  if(lc.lang&&lc.lang!=='auto'){
    if(!b){b=el('span',{className:'lf-badge'});fab.append(b)}
    b.textContent=lc.lang.toUpperCase();
  }else if(b)b.remove();
}
function peindreBarre(){
  if(!barre)return;
  if(!etat){barre.hidden=true;fab?.classList.remove('actif');if(fab)fab.childNodes[0].textContent='🎧';return}
  barre.hidden=false;
  fab?.classList.add('actif');
  if(fab)fab.childNodes[0].textContent=etat.pause?'▶':'⏸';
  const tot=Math.max(1,etat.segs.length);
  const cur=Math.min(tot,etat.i+1);
  byId('lb-cnt').textContent=cur+' / '+tot;
  byId('lb-prog-i').style.width=Math.round(100*cur/tot)+'%';
  byId('lb-pause').textContent=etat.pause?'▶':'⏸';
  const lc=window.VOIX?.getLectCfg?.()||{lang:'auto'};
  byId('lb-lang').textContent='🌍 '+(lc.lang==='auto'?'AUTO':lc.lang.toUpperCase());
}
function stop(){
  if(etat)etat.annule=true;
  etat=null;
  window.VOIX?.stop();
  nettoyerSurbrillance();
  document.querySelectorAll('.lect-bloc-lu').forEach(x=>x.classList.remove('lect-bloc-lu'));
  peindreBarre();
}
async function lireCourant(){
  const my=etat;if(!my||my.annule||my.pause)return;
  if(my.i>=my.segs.length){
    stop();
    toast('✅ Fin de la page.');
    return;
  }
  const seg=my.segs[my.i];
  peindreBarre();
  let texte=seg.texte||'';
  if(seg.type==='img'){
    surlignerSegment(seg,'📷 Lecture de la page…');
    const ocr=await ocrImage(seg);
    if(my.annule||my!==etat||my.pause)return;
    const phrases=decouperPhrases(ocr);
    if(phrases.length>1){
      const ajouts=phrases.map((ph,pi)=>({node:seg.node,type:'img-txt',texte:ph,pi,totalPhrases:phrases.length,estAr:/[\u0600-\u06FF]/.test(ph)}));
      my.segs.splice(my.i,1,...ajouts);
      return lireCourant();
    }
    texte=phrases[0]||seg.alt||'Image';
  }
  const srcLang=seg.estAr?'ar':(window.VOIX?.detect?.(texte)||'fr');
  const lc=window.VOIX?.getLectCfg?.()||{lang:'auto',voice:'',rate:1,traduire:true};
  const targetLang=lc.lang==='auto'?srcLang:lc.lang;
  let aLire=texte;
  surlignerSegment(seg,texte);
  if(lc.lang!=='auto'&&lc.traduire!==false&&srcLang!==lc.lang){
    const tr=await traduireLive(texte,srcLang,lc.lang);
    if(my.annule||my!==etat||my.pause)return;
    if(tr&&tr!==texte){aLire=tr;const sub=byId('lecteur-sub');if(sub){sub.textContent=tr;sub.dir=(lc.lang==='ar'||lc.lang==='ur')?'rtl':'ltr'}}
  }
  window.VOIX?.say(aLire,targetLang,{
    voiceName:lc.voice||undefined,
    rate:lc.rate||1,
    onend:()=>{
      if(my.annule||my!==etat||my.pause)return;
      my.i++;
      setTimeout(()=>{if(!my.annule&&my===etat&&!my.pause)lireCourant()},120);
    }
  });
}
function demarrer(){
  if(estJete('lecteur'))return;
  if(etat){
    etat.pause=!etat.pause;
    if(etat.pause)window.VOIX?.stop();
    else lireCourant();
    peindreBarre();
    return;
  }
  const segs=collecterSegments();
  if(!segs.length){toast('Aucun texte à lire sur cet écran.');return}
  etat={segs,i:0,pause:false,annule:false};
  peindreBarre();
  lireCourant();
}
function deplacer(pas){
  if(!etat)return;
  window.VOIX?.stop();
  etat.i=Math.max(0,Math.min(etat.segs.length-1,etat.i+pas));
  etat.pause=false;
  peindreBarre();
  lireCourant();
}
function menuLangueRapide(){
  const lc=window.VOIX?.getLectCfg?.()||{lang:'auto',rate:1,traduire:true};
  const liste=[{code:'auto',nom:'Automatique (langue d’origine)'},...(window.VOIX?.langs?.()||[])];
  const ov=el('div',{id:'flottants-modal',role:'dialog','aria-modal':'true','aria-label':'Langue de lecture'});
  const box=el('div',{className:'fm-box'});
  box.append(el('h2',{textContent:'🌍 Langue de lecture'}));
  liste.forEach(x=>{
    const b=el('button',{type:'button',className:'fm-act '+(lc.lang===x.code?'pri':''),style:'width:100%;margin-top:8px;text-align:left',textContent:(lc.lang===x.code?'✅ ':'')+x.nom});
    b.addEventListener('click',()=>{
      window.VOIX?.setLectCfg({lang:x.code,voice:''});
      peindreBadge();peindreBarre();ov.remove();
      if(etat&&!etat.pause){window.VOIX?.stop();lireCourant()}
    });
    box.append(b);
  });
  const close=el('button',{type:'button',className:'big ghost',style:'width:100%;margin-top:12px',textContent:'✕ Fermer'});
  close.addEventListener('click',()=>ov.remove());
  box.append(close);ov.append(box);
  ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});
  document.body.append(ov);
}

/* ---------- Montage ---------- */
function monter(){
  if(byId('lecteur-fab'))return;
  fab=el('button',{id:'lecteur-fab',type:'button','aria-label':'Lire toute la page petit à petit (glisser vers le haut pour jeter)'},'🎧');
  fab.addEventListener('click',()=>{if(dragIgnoreClick)return;demarrer()});
  barre=el('div',{id:'lecteur-barre',hidden:true},
    el('div',{id:'lecteur-sub',className:'lb-sub',textContent:''}),
    el('div',{className:'lb-prog'},el('i',{id:'lb-prog-i'})),
    el('div',{className:'lb-row'})
  );
  // reconstruction propre de la ligne de boutons
  const row=barre.querySelector('.lb-row');
  const mk=(id,txt,lbl,cls,fn)=>{const b=el('button',{id,type:'button',className:'lb-btn '+(cls||''),textContent:txt,'aria-label':lbl});b.addEventListener('click',fn);return b};
  row.append(
    mk('lb-prev','⏮','Phrase précédente','',()=>deplacer(-1)),
    mk('lb-pause','⏸','Pause ou reprendre','pri',()=>{if(!etat)return;etat.pause=!etat.pause;if(etat.pause)window.VOIX?.stop();else lireCourant();peindreBarre()}),
    mk('lb-next','⏭','Phrase suivante','',()=>deplacer(1)),
    mk('lb-lang','🌍 AUTO','Changer la langue','',menuLangueRapide),
    el('span',{id:'lb-cnt',className:'lb-cnt',textContent:'0 / 0'}),
    mk('lb-stop','⏹','Arrêter','stop',stop)
  );
  document.body.append(fab,barre);
  assurerPoubelle();
  peindreBadge();
  appliquerMasques();
  appliquerPositions();
  attacherTousDrags();

  const majLock=()=>{
    const verrou=byId('lock')&&!byId('lock').hidden;
    const hide=!!verrou||estJete('lecteur');
    if(fab.hidden!==hide)fab.hidden=hide;
    if(verrou&&etat)stop();
  };
  majLock();
  let obsT=0;
  new MutationObserver(()=>{
    if(obsT)return;
    obsT=setTimeout(()=>{obsT=0;majLock();attacherTousDrags()},180);
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  window.addEventListener('lect-cfg-update',()=>{peindreBadge();peindreBarre()});
  window.addEventListener('resize',appliquerPositions);
  monterAlerteMaj();
  let lastView=vueActive()?.id;
  const main=document.querySelector('main');
  if(main)new MutationObserver(()=>{
    const nv=vueActive()?.id;
    if(nv&&nv!==lastView){lastView=nv;if(etat)stop()}
  }).observe(main,{subtree:true,attributes:true,attributeFilter:['class']});
}

/* ---------- Pastille discrète de nouvelle mise à jour (coin haut droit) ---------- */
let majBadge=null,majIgnore=false,majVer='';
function verLocale(){return (byId('ver')?.textContent||'').trim()}
function plusRecent(dist,loc){
  if(!dist||!loc||dist===loc)return false;
  const a=dist.split('.').map(n=>parseInt(n,10)||0),b=loc.split('.').map(n=>parseInt(n,10)||0);
  for(let i=0;i<Math.max(a.length,b.length);i++){
    const x=a[i]||0,y=b[i]||0;
    if(x!==y)return x>y;
  }
  return false;
}
function afficherMaj(v){
  if(majIgnore)return;
  if(byId('lock')&&!byId('lock').hidden)return;
  majVer=v||majVer;
  if(!majBadge){
    const go=el('button',{type:'button',className:'mb-go','aria-label':'Mettre à jour maintenant'},
      el('span',{className:'mb-dot','aria-hidden':'true'}),
      el('span',{id:'mb-txt',textContent:'✨ Nouvelle version'})
    );
    go.addEventListener('click',forcerMaj);
    const reg=el('button',{type:'button',className:'mb-ico',textContent:'⚙','aria-label':'Ouvrir Réglages pour forcer la mise à jour',title:'Réglages → Mettre à jour'});
    reg.addEventListener('click',()=>{majBadge.hidden=true;byId('opset')?.click();setTimeout(()=>{const btn=byId('sw-maj')||byId('maj-btn')||document.querySelector('#v-set button');if(btn&&/mettre/i.test(btn.textContent||''))btn.scrollIntoView({block:'center'})},200)});
    const x=el('button',{type:'button',className:'mb-ico',textContent:'✕','aria-label':'Fermer cet avis pour maintenant',title:'Fermer'});
    x.addEventListener('click',()=>{majIgnore=true;majBadge.hidden=true});
    majBadge=el('div',{id:'maj-badge',role:'status',hidden:true},go,reg,x);
    document.body.append(majBadge);
  }
  const t=byId('mb-txt');
  if(t)t.textContent='✨ Mise à jour'+(majVer?' v'+majVer:'')+' · Toucher';
  majBadge.hidden=false;
}
async function forcerMaj(){
  try{
    toast('🔄 Mise à jour en cours…');
    if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations){
      const regs=await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r=>r.update().catch(()=>{})));
    }
    if(window.caches){
      const ks=await caches.keys();
      await Promise.all(ks.filter(k=>k.startsWith('sourates-')).map(k=>caches.delete(k)));
    }
  }catch(e){}
  const u=new URL(location.href);u.searchParams.set('maj',String(Date.now()));
  location.replace(u.toString());
}
async function verifierMaj(){
  if(majIgnore||navigator.onLine===false)return;
  try{
    const r=await fetch('index.html?checkmaj='+Date.now(),{cache:'no-store'});
    if(!r.ok)return;
    const html=await r.text();
    const m=html.match(/const VERSION='([0-9.]+)'/);
    const loc=verLocale();
    if(m&&loc&&plusRecent(m[1],loc))afficherMaj(m[1]);
  }catch(e){}
}
function monterAlerteMaj(){
  setTimeout(verifierMaj,2500);
  setInterval(verifierMaj,300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifierMaj()});
  window.addEventListener('online',verifierMaj);
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){
    navigator.serviceWorker.getRegistration().then(reg=>{
      if(!reg)return;
      if(reg.waiting)afficherMaj('');
      reg.addEventListener('updatefound',()=>{
        const nw=reg.installing;if(!nw)return;
        nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)afficherMaj('')});
      });
    }).catch(()=>{});
  }
}

window.FLOTTANTS={DEFS,liste:()=>DEFS.map(d=>Object.assign({},d,{jete:estJete(d.id)})),estJete,jeter,reafficher,toutReafficher,ouvrirGestion,appliquerMasques,appliquerPositions};
window.LECTEUR={demarrer,stop,deplacer,ouvrirLangue:menuLangueRapide,collecterSegments,actif:()=>!!etat,afficherMaj,verifierMaj,forcerMaj};

if(document.readyState!=='loading')monter();else document.addEventListener('DOMContentLoaded',monter);
window.addEventListener('load',()=>{monter();attacherTousDrags();appliquerPositions()});
})();
