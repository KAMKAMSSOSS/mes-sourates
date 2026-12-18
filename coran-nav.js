/* Navigation des 114 sourates (v1.6.0) : 5 rubriques larges (Accueil, Numéro, Parties, Nom, Taille), bouton « Continuer »,
   favorites, progression visible sur chaque carte, retour à chaque niveau. Dépend de window.CORAN (coran-data.js) et window.CAPP (index.html). */
(()=>{
const S=window.CORAN||[];if(!S.length)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const byN=n=>S[n-1];
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'');
const initial=s=>{const t=flat(s.fr.replace(/^(al|an|ar|as|at|ad|adh|ash|az|ath|âl)-/i,'')).replace(/[^a-z]/g,'');return(t[0]||'?').toUpperCase()};
const css=document.createElement('style');
css.textContent=`#cn .tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0 10px}
#cn .tabs button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:86px;border-radius:18px;border:3px solid var(--line);background:var(--paper);font:inherit;font-size:17px;font-weight:700;color:var(--ink);cursor:pointer;padding:6px 2px}
#cn .tabs button i{font-style:normal;font-size:30px;line-height:1}#cn .tabs button.on{background:var(--lapis);color:#fff;border-color:var(--lapis)}
#cn .path{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0 12px}#cn .path .t{flex:1;font-size:24px;font-weight:700;color:var(--lapis2)}
#cn h3{font-size:24px;margin:26px 0 10px;color:var(--lapis2)}
#cn .cont{width:100%;min-height:96px;font-size:26px;margin:6px 0 4px;text-align:start;justify-content:flex-start}
#cn .sc{position:relative;padding-inline-end:76px}
#cn .sc .no{position:absolute;top:14px;inset-inline-end:16px;width:54px;height:54px;border-radius:50%;background:var(--lapis);color:#fff;font-weight:700;font-size:22px;display:flex;align-items:center;justify-content:center}
#cn .sc.done{border-color:var(--ok)}#cn .sc.done .no{background:var(--ok)}#cn .sc.prog{border-color:var(--mid)}#cn .sc.prog .no{background:var(--mid)}
#cn .sc .nm{font-size:40px}
#cn .bar{height:12px;border-radius:8px;background:var(--line);overflow:hidden;margin-top:6px}#cn .bar b{display:block;height:100%;background:var(--ok)}#cn .sc.prog .bar b{background:var(--mid)}
#cn .lab{font-size:18px;color:var(--soft)}
#cn .fav{position:absolute;bottom:12px;inset-inline-end:12px;width:60px;height:60px;border-radius:50%;border:2px solid var(--line);background:var(--paper);font-size:32px;line-height:1;color:var(--gold);cursor:pointer}
#cn .fav.on{background:#fbefd7;border-color:var(--gold)}
#cn .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
#cn .tile{min-height:104px;border-radius:20px;border:3px solid var(--line);background:var(--paper);font:inherit;font-size:24px;font-weight:700;color:var(--lapis2);cursor:pointer;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
#cn .tile small{font-size:16px;color:var(--soft);font-weight:400}
#cn .pad9{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:420px;margin:12px auto}
#cn .pad9 button{min-height:84px;font:inherit;font-size:36px;font-weight:700;border-radius:20px;border:3px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer}
#cn .shown{text-align:center;margin:10px 0}#cn .shown .n{font-size:84px;font-weight:700;color:var(--lapis2);line-height:1}
#cn .chips{display:flex;flex-wrap:wrap;gap:10px}#cn .chips button{min-width:72px;min-height:72px;font:inherit;font-size:28px;font-weight:700;border-radius:18px;border:3px solid var(--line);background:var(--paper);color:var(--lapis2);cursor:pointer}
#cn input.q{width:100%;min-height:68px;font:inherit;font-size:24px;border-radius:18px;border:3px solid var(--line);padding:0 18px;margin-bottom:14px;user-select:text;-webkit-user-select:text}
#cn .note{color:var(--soft);font-size:19px}
#cn-up{position:fixed;right:18px;bottom:22px;width:72px;height:72px;border-radius:50%;border:0;background:var(--lapis);color:#fff;font-size:34px;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:20;cursor:pointer}
@media (max-width:640px){#cn .tabs button{font-size:14px}}`;
document.head.appendChild(css);
const root=$('cn');if(!root)return;
const up=document.createElement('button');up.id='cn-up';up.textContent='⬆';up.hidden=true;up.setAttribute('aria-label','Remonter en haut de la page');document.body.appendChild(up);
up.onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('scroll',()=>{up.hidden=!($('v-coran').classList.contains('on')&&scrollY>500)},{passive:true});
const prog=()=>LS.get('sour-prog',{});
const favs=()=>LS.get('sour-fav',[]);
function stat(s,P){const p=P[s.n]||{};let m=0,any=0;for(let i=0;i<s.v.length;i++){const q=p[i];if(q&&q.mem>0)m++;if(q&&(q.mem>0||q.copy>0))any++}return{m,any,len:s.v.length,done:m===s.v.length,prog:any>0&&m<s.v.length}}
function card(s,P,F,from){const st=stat(s,P),isF=F.includes(s.n),pct=Math.round(st.m*100/st.len);
 const lab=st.done?'✓ Terminée':st.m?st.m+' / '+st.len+' versets de mémoire':st.any?'Commencée · '+st.len+' versets':st.len+' versets · pas commencée';
 return `<div class="card sc ${st.done?'done':st.prog?'prog':''}" data-open="${s.n}" ${from!=null?`data-from="${from}"`:''} role="button" tabindex="0"><span class="no">${s.n}</span><span class="nm ar">${esc(s.ar)}</span><span class="fr">${esc(s.fr)}</span><span class="meta">${esc(s.sub)}${from?' · à partir du verset '+(from+1):''}</span><span class="lab">${lab}</span><span class="bar"><b style="width:${pct}%"></b></span><button class="fav ${isF?'on':''}" data-fav="${s.n}" aria-label="${isF?'Retirer des favorites':'Mettre en favorite'}">${isF?'★':'☆'}</button></div>`}
const cards=(arr,P,F,fromMap)=>`<div class="cards">${arr.map(s=>card(s,P,F,fromMap&&fromMap[s.n])).join('')}</div>`;
let tab='home',stack=[],typed='',qtxt='';
const TABS=[['home','⭐','Accueil'],['num','🔢','Numéro'],['juz','📖','Parties'],['nom','🔤','Nom'],['taille','📏','Taille']];
function tabs(){return `<div class="tabs">${TABS.map(t=>`<button data-tab="${t[0]}" class="${tab===t[0]&&!stack.length?'on':''}"><i>${t[1]}</i>${t[2]}</button>`).join('')}</div>`}
function listView(title,arr,note,fromMap){const P=prog(),F=favs();return `<div class="path"><button class="big ghost" data-back>← Retour</button><span class="t">${esc(title)} · ${arr.length}</span></div>${note?`<p class="note">${note}</p>`:''}${arr.length?cards(arr,P,F,fromMap):'<p class="note">Aucune sourate ici pour le moment.</p>'}<div class="tools"><button class="big ghost" data-back>← Retour</button><button class="big ghost" data-home>⭐ Accueil</button></div>`}
function body(){
 const P=prog(),F=favs();
 if(stack.length){const t=stack[stack.length-1];return listView(t.title,t.arr,t.note,t.fromMap)}
 if(tab==='home'){
  const L=LS.get('sour-last',null);let h='';
  if(L&&byN(L.n))h+=`<button class="big primary cont" data-open="${L.n}" data-from="${L.v||0}" data-go="1">▶ Continuer : ${esc(byN(L.n).fr)} · verset ${(L.v||0)+1}</button>`;
  const fv=F.map(byN).filter(Boolean);
  h+=`<h3>⭐ Mes favorites</h3>`+(fv.length?cards(fv,P,F):'<p class="note">Touchez ☆ sur une sourate pour la garder ici.</p>');
  const ip=S.filter(s=>stat(s,P).prog&&!F.includes(s.n));if(ip.length)h+=`<h3>🟠 En cours</h3>`+cards(ip,P,F);
  const dn=S.filter(s=>stat(s,P).done);if(dn.length)h+=`<h3>✅ Terminées · ${dn.length}</h3>`+`<details><summary class="big ghost" style="list-style:none">Voir les ${dn.length} terminées</summary><div style="margin-top:12px">${cards(dn,P,F)}</div></details>`;
  h+=`<h3>Raccourcis</h3><div class="tiles"><button class="tile" data-short="amma">🌙 Petites sourates<small>78 à 114</small></button><button class="tile" data-short="all">📚 Toutes<small>1 à 114</small></button><button class="tile" data-short="fatiha">1 · Al-Fâtiha</button><button class="tile" data-short="kahf">18 · Al-Kahf</button><button class="tile" data-short="yasin">36 · Yâ-Sîn</button><button class="tile" data-short="mulk">67 · Al-Mulk</button></div>`;
  h+=`<h3>🔊 Son hors ligne</h3><div id="cn-snd"></div>`;
  return h}
 if(tab==='num'){const sel=typed&&byN(+typed);
  let h=`<p class="note">Tapez le numéro de la sourate.</p><div class="shown"><div class="n">${typed||'…'}</div><div>${sel?esc(sel.fr)+(sel.sub!==sel.fr?' · '+esc(sel.sub):''):'<span class="note">entre 1 et 114</span>'}</div></div><div class="pad9">`+[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')+`<button data-d="back" aria-label="Effacer">⌫</button><button data-d="0">0</button><button data-d="ok" ${sel?'':'disabled'} style="background:var(--lapis);color:#fff">▶</button></div>`;
  h+=`<h3>Ou par groupes de 10</h3><div class="tiles">`;
  for(let a=1;a<=114;a+=10){const b=Math.min(a+9,114);h+=`<button class="tile" data-blk="${a}">${a} – ${b}<small>${esc(byN(a).fr)}</small></button>`}
  return h+'</div>'}
 if(tab==='juz'){let h=`<p class="note">Le Coran est coupé en 30 parties (juz). Touchez une partie pour voir ses sourates.</p><div class="tiles">`;
  for(let j=1;j<=30;j++){const first=S.find(s=>s.jz.some(z=>z[0]===j));h+=`<button class="tile" data-juz="${j}">Partie ${j}<small>${esc(first.fr)}</small></button>`}
  return h+'</div>'}
 if(tab==='nom'){
  const letters=[...new Set(S.map(initial))].sort();
  let h=`<input class="q" id="cn-q" type="search" placeholder="🔎 Chercher une sourate (nom ou numéro)" value="${esc(qtxt)}" autocomplete="off"><div id="cn-res"></div><h3>Par lettre</h3><div class="chips">${letters.map(l=>`<button data-let="${l}">${l}</button>`).join('')}</div>`;
  return h}
 if(tab==='taille'){const g=[['Courtes','3 à 10 versets',s=>s.v.length<=10],['Moyennes','11 à 50 versets',s=>s.v.length>10&&s.v.length<=50],['Longues','51 à 100 versets',s=>s.v.length>50&&s.v.length<=100],['Très longues','plus de 100 versets',s=>s.v.length>100]];
  window.__sz=g;return `<p class="note">Choisissez la longueur.</p><div class="tiles">${g.map((x,i)=>`<button class="tile" data-sz="${i}">${x[0]}<small>${x[1]} · ${S.filter(x[2]).length} sourates</small></button>`).join('')}</div><h3>Révélation</h3><div class="tiles"><button class="tile" data-rev="M">Mecquoises<small>${S.filter(s=>s.t==='M').length} sourates</small></button><button class="tile" data-rev="D">Médinoises<small>${S.filter(s=>s.t==='D').length} sourates</small></button></div>`}
}
let sndTimer=0;
async function paintSnd(){const el=$('cn-snd');if(!el)return;
 if(!window.CA||!CA.supported()){el.innerHTML='<p class="note">Ce navigateur ne peut pas garder le son hors ligne.</p>';return}
 const st=await CA.stats();const T=6236;
 el.innerHTML=`<p>${st.tot===0?'Aucun son gardé sur la tablette.':st.tot>=T?'✓ Tout le son est gardé sur la tablette ('+st.tot+' versets).':st.tot+' versets sur '+T+' gardés sur la tablette.'}</p><div class="tools"><button class="big ghost" id="cn-dlall">⬇ Garder tout le son (environ 450 Mo)</button><button class="big ghost" id="cn-dlclr" ${st.tot?'':'hidden'}>🗑 Effacer le son gardé</button></div><div class="bar" id="cn-dlbar" hidden><b style="width:0"></b></div><p class="note" id="cn-dlmsg">Le son se lit aussi sans rien garder, avec internet. Vous pouvez aussi garder une seule sourate depuis sa page.</p>`;
 $('cn-dlall').onclick=async()=>{const b=$('cn-dlall');if(b.dataset.run){CA.cancel();return}
  if(!confirm('Garder tout le son du Coran sur la tablette (environ 450 Mo) ? Il faut du Wi-Fi et un peu de patience. Vous pouvez arrêter quand vous voulez.'))return;
  b.dataset.run=1;b.textContent='⏹ Arrêter';$('cn-dlbar').hidden=false;
  try{const r=await CA.dlAll((d,t,e)=>{$('cn-dlbar').firstChild.style.width=Math.round(d*100/t)+'%';$('cn-dlmsg').textContent=d+' / '+t+' versets'+(e?' · '+e+' à reprendre':'')});
   $('cn-dlmsg').textContent=r.aborted?'Arrêté. Ce qui est déjà gardé reste disponible, vous pouvez reprendre plus tard.':r.err?r.err+' versets n\'ont pas pu être gardés (pas de connexion ?). Relancez pour finir.':'Terminé.'}
  catch(e){$('cn-dlmsg').textContent=e.message}
  delete b.dataset.run;paintSnd()};
 const c=$('cn-dlclr');if(c)c.onclick=async()=>{if(!confirm('Effacer le son gardé sur la tablette ? Il restera lisible avec internet.'))return;await CA.clear();paintSnd()}}
function render(){root.innerHTML=tabs()+'<div id="cn-body">'+body()+'</div>';if(tab==='home'&&!stack.length)paintSnd();if(tab==='nom'&&!stack.length)search();}
function search(){const el=$('cn-res');if(!el)return;const q=flat(qtxt).trim();if(!q){el.innerHTML='';return}
 const r=S.filter(s=>String(s.n)===q||flat(s.fr).includes(q)||flat(s.sub).includes(q)).slice(0,12);const P=prog(),F=favs();
 el.innerHTML=r.length?cards(r,P,F):'<p class="note">Rien trouvé. Essayez une autre écriture, par exemple « baqara » ou « kahf ».</p>'}
const push=(title,arr,note)=>{stack.push({title,arr,note});render();scrollTo(0,0)};
root.addEventListener('input',e=>{if(e.target.id==='cn-q'){qtxt=e.target.value;search()}});
root.addEventListener('click',e=>{
 const t=e.target;let b;
 if((b=t.closest('[data-fav]'))){e.stopPropagation();const n=+b.dataset.fav;let F=favs();F=F.includes(n)?F.filter(x=>x!==n):[...F,n];LS.set('sour-fav',F);const y=scrollY;render();scrollTo(0,y);return}
 if((b=t.closest('[data-open]'))){window.CAPP.open(+b.dataset.open,b.dataset.from!=null?+b.dataset.from:0,!!b.dataset.go);return}
 if((b=t.closest('[data-tab]'))){tab=b.dataset.tab;stack=[];render();return}
 if(t.closest('[data-back]')){stack.pop();render();return}
 if(t.closest('[data-home]')){stack=[];tab='home';render();return}
 if((b=t.closest('[data-short]'))){const k=b.dataset.short;
  if(k==='amma')push('Petites sourates',S.filter(s=>s.n>=78).reverse(),'Du plus petit numéro de la fin vers le début : 114, 113, 112…');
  else if(k==='all')push('Toutes les sourates',S.slice());
  else window.CAPP.open({fatiha:1,kahf:18,yasin:36,mulk:67}[k],0);return}
 if((b=t.closest('[data-d]'))){const d=b.dataset.d;
  if(d==='back')typed=typed.slice(0,-1);else if(d==='ok'){if(byN(+typed))window.CAPP.open(+typed,0);return}
  else{let n=typed+d;if(+n>114||n==='0'||(n.length>1&&n[0]==='0'))n=d==='0'?'':d;typed=n.slice(0,3)}
  render();return}
 if((b=t.closest('[data-blk]'))){const a=+b.dataset.blk;push(a+' – '+Math.min(a+9,114),S.slice(a-1,a+9));return}
 if((b=t.closest('[data-juz]'))){const j=+b.dataset.juz,arr=S.filter(s=>s.jz.some(z=>z[0]===j));
  const fm={};arr.forEach(s=>{const z=(s.jz||[]).find(z=>z[0]===j);if(z&&z[1]>0)fm[s.n]=z[1]});stack.push({title:'Partie '+j,arr,note:'Les sourates de cette partie.',fromMap:fm});render();scrollTo(0,0);return}
 if((b=t.closest('[data-let]'))){const l=b.dataset.let;push('Lettre '+l,S.filter(s=>initial(s)===l));return}
 if((b=t.closest('[data-sz]'))){const g=window.__sz[+b.dataset.sz];push(g[0],S.filter(g[2]));return}
 if((b=t.closest('[data-rev]'))){push(b.dataset.rev==='M'?'Sourates mecquoises':'Sourates médinoises',S.filter(s=>s.t===b.dataset.rev));return}
});
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-open]')){e.preventDefault();e.target.click()}});
window.CN={render:()=>{render()},reset:()=>{stack=[];tab='home';typed=''},back:()=>{if(stack.length){stack.pop();render();return true}return false}};
})();
