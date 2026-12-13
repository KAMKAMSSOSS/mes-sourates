/* Aide à la lecture (v1.7.0) : transcription en lettres latines et traductions, au choix dans Réglages, pour tous les modules.
   Affichage condensé selon le nombre de langues cochées : 1 ou 2 = lignes simples ; 3 ou 4 = deux colonnes ; 5 et plus = les 3 premières, le reste dans « Voir plus ».
   Données du Coran chargées à la demande (trad-*.js, Tanzil). Clé : 'sour-aide' = {langs:[...], on:true}.
   window.AIDE = {cfg, html(parts), coran(n,idxs), ensure(cb), lat(texteArabeVoyellé)} ; événement 'aide-update' quand le choix change. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LG=[['tr','Transcription','lettres latines','TR',0],['fr','Français','','FR',0],['en','Anglais','','EN',0],['ar','Arabe','le sens en arabe','AR',1],['es','Espagnol','','ES',0],['tk','Turc','','TR+',0],['ur','Ourdou','','UR',1],['de','Allemand','','DE',0]];
const FILE={tr:'trad-tr.js',fr:'trad-fr.js',en:'trad-en.js',es:'trad-es.js',tk:'trad-tk.js',ur:'trad-ur.js',de:'trad-de.js'};
const TAG={tr:'abc',fr:'FR',en:'EN',ar:'AR',es:'ES',tk:'TR',ur:'UR',de:'DE'};
const cfg=()=>Object.assign({langs:[],on:true},LS('sour-aide',{}));
const save=c=>{localStorage.setItem('sour-aide',JSON.stringify(c));window.dispatchEvent(new Event('aide-update'))};
/* transcription latine approximative d'un texte arabe vocalisé */
const L={'ء':"'",'ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'dh','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':"'",'غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'a','ؤ':"'",'ئ':"'",'أ':"'",'إ':"'"};
function lat(s){s=String(s||'').replace(/[\u06D6-\u06ED\u0653-\u0655]/g,m=>m==='\u0653'?m:'');const ch=[...s];let out='',pv='',i=0;
 const V={'\u064E':'a','\u064F':'u','\u0650':'i'};
 while(i<ch.length){const c=ch[i];let marks='';let j=i+1;while(j<ch.length&&/[\u064B-\u0652\u0670\u0653]/.test(ch[j])){marks+=ch[j];j++}
  const sh=marks.includes('\u0651'),vow=(marks.match(/[\u064E\u064F\u0650]/)||[''])[0],tn=(marks.match(/[\u064B\u064C\u064D]/)||[''])[0],sk=marks.includes('\u0652'),dg=marks.includes('\u0670');
  let o='';
  if(c===' '){out+=' ';pv='';i=j;continue}
  if(c==='ا'||c==='ٱ'){ if(!marks&&pv==='a'&&out&&!/ $/.test(out)){o='a'}else if(!marks&&(out===''||/ $/.test(out))){o='a'}else o=''; if(vow)o=V[vow]; if(dg)o='aa'; }
  else if(c==='آ'){o="'aa"}
  else if(c==='ى'){o='aa'}
  else if(c==='و'||c==='ي'){const w=c==='و';
   if(!vow&&!tn&&!sh&&(sk||!marks)&&((w&&pv==='u')||(!w&&pv==='i'))&&!(sk&&false)){o=w?'u':'i'}
   else if(!vow&&!tn&&!marks&&pv==='a'&&(out.length)){o=w?'w':'y'}
   else o=(w?'w':'y')}
  else o=L[c]||(/[\u0600-\u06FF]/.test(c)?'':c);
  if(sh&&o)o=o+o;
  if(vow){o+=V[vow];pv=V[vow]}else if(tn){o+=({'\u064B':'an','\u064C':'un','\u064D':'in'})[tn];pv=''}else if(dg){pv='a'}else if(c==='ا'&&o==='a'){pv=''}else{pv=(sk?'':pv)}
  if(c==='ة'&&!vow&&!tn){o='h'}
  out+=o;i=j}
 return out.replace(/(^|\s)al([a-z]{1,2})\2/g,'$1a$2$2').replace(/(^|\s)'(?=[aui])/g,'$1\'').replace(/aa+/g,'aa').replace(/\s+/g,' ').trim()}
const rtl=l=>l==='ur'||l==='ar';
function html(parts){const c=cfg();if(!c.on)return'';const use=c.langs.filter(l=>parts[l]);if(!use.length)return'';
 const row=l=>`<div class="ai-r"><span class="ai-t">${TAG[l]}</span><span class="ai-x" ${rtl(l)?'dir="rtl" lang="'+(l==='ur'?'ur':'ar')+'"':''}>${esc(parts[l])}</span></div>`;
 const n=use.length,cls=n<=2?'ai1':'ai2';
 if(n<=4)return `<div class="aide ${cls}">${use.map(row).join('')}</div>`;
 return `<div class="aide ai2">${use.slice(0,3).map(row).join('')}</div><details class="ai-more"><summary>Voir plus (${n-3})</summary><div class="aide ai2">${use.slice(3).map(row).join('')}</div></details>`}
const loaded={};
function ensure(cb){const c=cfg();const need=c.langs.filter(l=>FILE[l]&&!(window.TRAD&&window.TRAD[l]));if(!need.length){cb&&cb();return}
 let left=need.length;need.forEach(l=>{if(loaded[l]){if(--left===0)cb&&cb();return}const s=document.createElement('script');s.src=FILE[l];s.onload=()=>{loaded[l]=1;if(--left===0)cb&&cb()};s.onerror=()=>{loaded[l]=0;if(--left===0)cb&&cb()};document.head.appendChild(s)})}
function coran(n,idxs){const c=cfg(),T=window.TRAD||{},p={};if(!c.on)return p;
 for(const l of c.langs){if(!T[l]||!T[l][n-1])continue;const a=T[l][n-1];p[l]=idxs.length>1?idxs.map(i=>(i+1)+'. '+(a[i]||'')).join('  '):(a[idxs[0]]||'')}return p}
const css=document.createElement('style');
css.textContent=`.aide{margin:12px 0 0;display:grid;gap:8px 18px;text-align:start;user-select:text;-webkit-user-select:text}.aide.ai1{grid-template-columns:1fr}.aide.ai2{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
.ai-r{display:flex;gap:10px;align-items:baseline;background:#fff9ea;border:2px solid var(--line);border-radius:16px;padding:8px 14px;line-height:1.4;font-size:clamp(17px,2.4vw,21px)}
.ai-t{flex:0 0 auto;font-size:13px;font-weight:700;color:#fff;background:var(--lapis);border-radius:8px;padding:2px 7px}.ai-x{flex:1}
.aide.ai2 .ai-r{font-size:clamp(16px,2.1vw,19px)}.ai-more{margin-top:8px}.ai-more summary{cursor:pointer;font-size:18px;font-weight:700;color:var(--lapis2);padding:8px 0}
.ai-set label.ck{display:flex;gap:14px;align-items:center;min-height:62px;font-size:21px;border:2px solid var(--line);border-radius:16px;background:var(--paper);padding:8px 16px;margin:8px 0}.ai-set input[type=checkbox]{width:30px;height:30px}`;
document.head.appendChild(css);
function mount(){const set=$('v-set');if(!set||$('ai-box'))return;
 set.insertAdjacentHTML('beforeend',`<div id="ai-box" class="ai-set" style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">Aide : transcription et traductions</h3>
 <p>Cochez les langues à afficher sous les textes. Plus il y en a, plus l'affichage se resserre : au-delà de 4, le reste se range dans « Voir plus ».</p><div id="ai-list"></div>
 <label class="ck"><input type="checkbox" id="ai-on"> Afficher l'aide</label>
 <p style="font-size:17px">Disponible : Coran (toutes les langues, transcription de Tanzil), Arabe, Bouger et Kiné (transcription, français, anglais, arabe selon les textes), Anglais (français, arabe). Les gloses anglaises (Français, Arabe) et françaises (Anglais) sont écrites à la main. Les traductions du Coran se téléchargent une fois (environ 1 Mo par langue) puis restent sur la tablette.</p><p id="ai-msg" class="note"></p></div>`);
 const paint=()=>{const c=cfg();$('ai-list').innerHTML=LG.map(g=>`<label class="ck"><input type="checkbox" data-l="${g[0]}" ${c.langs.includes(g[0])?'checked':''}> ${g[1]}${g[2]?' <span style="color:var(--soft);font-size:17px">('+g[2]+')</span>':''}</label>`).join('');$('ai-on').checked=c.on};
 paint();$('opset').addEventListener('click',paint);
 set.addEventListener('change',e=>{const c=cfg();
  if(e.target.id==='ai-on'){c.on=e.target.checked;save(c);return}
  const l=e.target.dataset&&e.target.dataset.l;if(!l)return;c.langs=e.target.checked?[...new Set([...c.langs,l])]:c.langs.filter(x=>x!==l);
  save(c);$('ai-msg').textContent=FILE[l]&&e.target.checked&&!(window.TRAD&&window.TRAD[l])?'Chargement de la langue…':'';ensure(()=>{$('ai-msg').textContent='';window.dispatchEvent(new Event('aide-update'))})})}
window.AIDE={cfg,html,coran,ensure,lat,save};
if(document.readyState!=='loading')mount();else document.addEventListener('DOMContentLoaded',mount);
window.addEventListener('load',mount);
})();
