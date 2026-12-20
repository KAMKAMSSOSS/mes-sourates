/* Voix centrale (v2.2.0) : support multi-langues universel, détection automatique,
   voix locale / en ligne Google, et réglages du lecteur flottant continu.
   window.VOIX = {say(text,lang,{slow,rate,onend,missing}), stop(), get(lang), has(lang), name(lang),
                  list(lang), all(), detect(text), label(lang), langs(), getLectCfg(), setLectCfg(p), LANG, cfg}. */
(()=>{
const LSG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LSS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LANG={
  fr:{tag:'fr-FR',re:/^fr/i,pref:/^fr[-_]FR/i,test:'Bonjour, comment allez-vous ?',nom:'Français'},
  ar:{tag:'ar',re:/^ar/i,pref:/^ar/i,test:'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكِ؟',nom:'Arabe (الْعَرَبِيَّة)'},
  en:{tag:'en-US',re:/^en/i,pref:/^en[-_]US/i,test:'Hello, how are you today?',nom:'Anglais'},
  es:{tag:'es-ES',re:/^es/i,pref:/^es[-_]ES/i,test:'Hola, ¿cómo estás hoy?',nom:'Espagnol'},
  de:{tag:'de-DE',re:/^de/i,pref:/^de[-_]DE/i,test:'Hallo, wie geht es dir heute?',nom:'Allemand'},
  it:{tag:'it-IT',re:/^it/i,pref:/^it[-_]IT/i,test:'Ciao, come stai oggi?',nom:'Italien'},
  pt:{tag:'pt-PT',re:/^pt/i,pref:/^pt/i,test:'Olá, como está hoje?',nom:'Portugais'},
  tr:{tag:'tr-TR',re:/^tr/i,pref:/^tr[-_]TR/i,test:'Merhaba, bugün nasılsınız?',nom:'Turc'},
  ur:{tag:'ur-PK',re:/^ur/i,pref:/^ur/i,test:'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكِ؟',nom:'Ourdou'},
  nl:{tag:'nl-NL',re:/^nl/i,pref:/^nl/i,test:'Hallo, hoe gaat het vandaag?',nom:'Néerlandais'},
  ru:{tag:'ru-RU',re:/^ru/i,pref:/^ru/i,test:'Привет, как дела сегодня?',nom:'Russe'},
  zh:{tag:'zh-CN',re:/^zh/i,pref:/^zh/i,test:'你好，今天好吗？',nom:'Chinois'},
  ja:{tag:'ja-JP',re:/^ja/i,pref:/^ja/i,test:'こんにちは、お元気ですか？',nom:'Japonais'}
};
const cfg=()=>Object.assign({fr:'',en:'',ar:'',r:1},LSG('sour-voix',{}));
const LECT_DEF={lang:'auto',voice:'',rate:1,traduire:true,ocr:true};
const getLectCfg=()=>Object.assign({},LECT_DEF,LSG('sour-lect-cfg',{}));
function setLectCfg(p){const n=Object.assign(getLectCfg(),p||{});LSS('sour-lect-cfg',n);window.dispatchEvent(new Event('lect-cfg-update'));return n}
const all=()=>window.speechSynthesis?speechSynthesis.getVoices():[];
const shortCode=l=>String(l||'fr').toLowerCase().split(/[-_]/)[0]||'fr';
function langs(){
  const map={};Object.keys(LANG).forEach(k=>{map[k]={code:k,nom:LANG[k].nom,tag:LANG[k].tag}});
  all().forEach(v=>{const c=shortCode(v.lang);if(c&&!map[c])map[c]={code:c,nom:c.toUpperCase()+' ('+v.lang+')',tag:v.lang}});
  return Object.values(map);
}
const label=l=>{const c=shortCode(l);return LANG[c]?LANG[c].nom:String(l||c).toUpperCase()};
function meta(l){const c=shortCode(l);return LANG[c]||{tag:l||c,re:new RegExp('^'+c,'i'),pref:new RegExp('^'+c,'i'),test:'Hello',nom:c.toUpperCase()}}
const list=l=>{const m=meta(l);return all().filter(v=>m.re.test(v.lang))};
function get(l){
  const c=cfg(),lc=shortCode(l),m=meta(lc),vs=list(lc);
  if(c[lc]&&c[lc]!=='@google'){const v=vs.find(x=>x.name===c[lc]);if(v)return v}
  return vs.filter(v=>m.pref.test(v.lang)).sort((a,b)=>(b.localService-a.localService))[0]||vs.sort((a,b)=>(b.localService-a.localService))[0]||null;
}
const has=l=>!!get(l);
const name=l=>{const c=cfg(),lc=shortCode(l);if(c[lc]==='@google')return 'voix en ligne Google';const v=get(lc);return v?v.name:null};
function detect(text){
  const t=String(text||'');
  if(/[\u0600-\u06FF]/.test(t)){
    if(/[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t))return 'ur';
    return 'ar';
  }
  if(/[\u0400-\u04FF]/.test(t))return 'ru';
  if(/[\u3040-\u30FF]/.test(t))return 'ja';
  if(/[\u4E00-\u9FFF]/.test(t))return 'zh';
  const frScore=(t.match(/[éèêëàâùûôîïçœ«»’]/gi)||[]).length+(t.match(/\b(le|la|les|des|une|est|dans|pour|avec|sur|vous|pas|qui|que|touchez|écouter|lire|sourate|verset)\b/gi)||[]).length;
  const enScore=(t.match(/\b(the|and|is|are|to|of|in|you|your|hello|good|thank|please|water|house|book|open)\b/gi)||[]).length;
  if(enScore>frScore&&enScore>=2)return 'en';
  return 'fr';
}
let au=null,tk=0,wd=0;
function stop(){tk++;clearTimeout(wd);wd=0;if(au){au.onended=null;au.onerror=null;try{au.pause()}catch(e){}au=null}if(window.speechSynthesis)speechSynthesis.cancel()}
function viaDevice(t,l,o,my){
  if(!window.speechSynthesis){o.onend&&o.onend('none');return}
  const lc=shortCode(l),m=meta(lc),u=new SpeechSynthesisUtterance(t);
  let v=null;
  if(o.voiceName&&o.voiceName!=='@google'){v=all().find(x=>x.name===o.voiceName)||null}
  if(!v)v=get(lc);
  u.lang=v?v.lang:m.tag;if(v)u.voice=v;
  u.rate=Math.min(2,Math.max(.5,(o.rate||(o.slow?.6:.82))*cfg().r));
  let done=false;
  const fin=why=>{if(done||my!==tk)return;done=true;clearTimeout(wd);o.onend&&o.onend(why)};
  u.onend=()=>fin();
  u.onerror=()=>fin('err');
  // sécurité anti-blocage Chrome Android si onend ne se déclenche jamais
  const maxMs=Math.max(8000,Math.min(45000,t.length*180/Math.max(.5,u.rate)));
  clearTimeout(wd);wd=setTimeout(()=>fin('timeout'),maxMs);
  speechSynthesis.speak(u);
}
function viaGoogle(t,l,o,my,fallback){
  const lc=shortCode(l);
  const a=new Audio('https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl='+encodeURIComponent(lc)+'&q='+encodeURIComponent(t.slice(0,190)));
  au=a;
  a.playbackRate=Math.min(1.8,Math.max(.5,(o.slow?.75:1)*(o.rate?o.rate/.82:1)*cfg().r));
  let done=false;
  const fin=(fn)=>{if(done||my!==tk)return;done=true;clearTimeout(wd);au=null;fn()};
  a.onended=()=>fin(()=>o.onend&&o.onend());
  a.onerror=()=>fin(fallback);
  clearTimeout(wd);wd=setTimeout(()=>fin(()=>o.onend&&o.onend('timeout')),Math.max(10000,t.length*200));
  a.play().catch(()=>fin(fallback));
}
function say(t,l,o){
  o=o||{};const lc=shortCode(l||'fr');if(!t)return;stop();const my=tk,c=cfg();
  const forceGoogle=o.voiceName==='@google'||c[lc]==='@google';
  const dev=()=>viaDevice(t,lc,o,my);
  if(forceGoogle)return viaGoogle(t,lc,o,my,dev);
  if(o.voiceName&&all().some(x=>x.name===o.voiceName))return dev();
  if(has(lc))return dev();
  if(navigator.onLine!==false)return viaGoogle(t,lc,o,my,()=>{dev();o.missing&&o.missing()});
  dev();o.missing&&o.missing();
}
window.VOIX={say,stop,get,has,name,list,all,detect,label,langs,getLectCfg,setLectCfg,LANG,cfg};
if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{window.dispatchEvent(new Event('voix-update'))});

/* ---------- Réglages dans v-set ---------- */
function mount(){
  const set=document.getElementById('v-set');if(!set||document.getElementById('vx-box'))return;
  set.insertAdjacentHTML('beforeend',`<div id="vx-box" style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">Voix et lecture continue</h3>
  <p>Si une langue n'a pas de voix sur la tablette, l'appli utilise la voix en ligne de Google (il faut internet). Pour une voix qui marche sans internet : Paramètres de la tablette, Gestion globale, Langue et saisie, Synthèse vocale, moteur de Google, installer les données vocales.</p>
  <div id="vx-rows"></div>
  <label for="vx-r">Vitesse générale de la voix</label><select id="vx-r"><option value="0.7">Très lente</option><option value="0.8">Plus lente</option><option value="1">Normale</option><option value="1.2">Plus rapide</option></select>
  <h4 style="font-size:20px;margin:22px 0 6px">🎧 Bouton flottant de lecture continue (toute la page)</h4>
  <p>Choisissez la langue dans laquelle le bouton flottant lit l'écran de haut en bas. Si la langue est différente du texte affiché, l'appli traduit en direct avant de lire (avec internet / PC1).</p>
  <label for="vx-lect-lang">Langue de lecture du bouton flottant</label>
  <select id="vx-lect-lang"></select>
  <label for="vx-lect-voice">Voix précise pour la lecture continue</label>
  <select id="vx-lect-voice"></select>
  <label for="vx-lect-rate">Vitesse du lecteur continu</label>
  <select id="vx-lect-rate"><option value="0.65">Très lente (0,65×)</option><option value="0.85">Lente (0,85×)</option><option value="1">Normale (1×)</option><option value="1.2">Rapide (1,2×)</option><option value="1.4">Très rapide (1,4×)</option></select>
  <div class="row"><input type="checkbox" id="vx-lect-trad"><span>Traduire en direct si le texte est dans une autre langue</span></div>
  <div class="row"><input type="checkbox" id="vx-lect-ocr"><span>Lire aussi les pages PDF / images de cours (OCR avec cache hors ligne)</span></div>
  <div class="tools"><button type="button" class="big ghost" id="vx-lect-test">▶ Tester le lecteur</button><button type="button" class="big ghost" id="vx-flottants-btn">♻️ Boutons flottants</button></div>
  </div>`);
  const rows=document.getElementById('vx-rows');
  const paint=()=>{
    const c=cfg(),lc=getLectCfg();
    rows.innerHTML=['fr','en','ar'].map(l=>{
      const vs=list(l);
      return `<label for="vx-${l}">${LANG[l].nom} · ${has(l)?(c[l]==='@google'?'voix en ligne Google':'voix trouvée'):'pas de voix sur la tablette'}</label><select id="vx-${l}"><option value="">Automatique</option>${vs.map(v=>`<option value="${v.name.replace(/"/g,'')}" ${c[l]===v.name?'selected':''}>${v.name} (${v.lang})</option>`).join('')}<option value="@google" ${c[l]==='@google'?'selected':''}>Voix en ligne Google</option></select><div class="tools"><button type="button" class="big ghost" data-vt="${l}">▶ Tester la voix ${LANG[l].nom.toLowerCase()}</button></div>`;
    }).join('');
    document.getElementById('vx-r').value=String(c.r);
    const lSel=document.getElementById('vx-lect-lang');
    lSel.innerHTML=`<option value="auto" ${lc.lang==='auto'?'selected':''}>Automatique (langue d'origine du texte)</option>`+langs().map(x=>`<option value="${x.code}" ${lc.lang===x.code?'selected':''}>${x.nom}</option>`).join('');
    const vSel=document.getElementById('vx-lect-voice');
    const vList=lc.lang==='auto'?all():list(lc.lang);
    vSel.innerHTML=`<option value="" ${!lc.voice?'selected':''}>Automatique</option>`+vList.map(v=>`<option value="${v.name.replace(/"/g,'')}" ${lc.voice===v.name?'selected':''}>${v.name} (${v.lang})</option>`).join('')+`<option value="@google" ${lc.voice==='@google'?'selected':''}>Voix en ligne Google</option>`;
    document.getElementById('vx-lect-rate').value=String(lc.rate||1);
    document.getElementById('vx-lect-trad').checked=lc.traduire!==false;
    document.getElementById('vx-lect-ocr').checked=lc.ocr!==false;
  };
  paint();
  window.addEventListener('voix-update',paint);
  window.addEventListener('lect-cfg-update',paint);
  document.getElementById('opset')?.addEventListener('click',paint);
  set.addEventListener('change',e=>{
    const id=e.target.id;
    if(id==='vx-r'){const c=cfg();c.r=+e.target.value;LSS('sour-voix',c)}
    else if(/^vx-(fr|en|ar)$/.test(id)){const c=cfg();c[id.slice(3)]=e.target.value;LSS('sour-voix',c);paint()}
    else if(id==='vx-lect-lang'){setLectCfg({lang:e.target.value,voice:''})}
    else if(id==='vx-lect-voice'){setLectCfg({voice:e.target.value})}
    else if(id==='vx-lect-rate'){setLectCfg({rate:+e.target.value})}
    else if(id==='vx-lect-trad'){setLectCfg({traduire:e.target.checked})}
    else if(id==='vx-lect-ocr'){setLectCfg({ocr:e.target.checked})}
  });
  set.addEventListener('click',e=>{
    const b=e.target.closest('[data-vt]');
    if(b){const l=b.dataset.vt;say(LANG[l].test,l,{missing:()=>{b.textContent='Pas de voix : voir l\'explication ci-dessus'}});return}
    if(e.target.id==='vx-lect-test'){
      const lc=getLectCfg(),tl=lc.lang==='auto'?'fr':lc.lang;
      say(meta(tl).test,tl,{voiceName:lc.voice,rate:lc.rate});
    }
    if(e.target.id==='vx-flottants-btn'){window.FLOTTANTS?.ouvrirGestion()}
  });
}
if(document.readyState!=='loading')mount();else document.addEventListener('DOMContentLoaded',mount);
window.addEventListener('load',mount);
})();
