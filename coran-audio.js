/* Son du Coran (v1.6.0) : récitation de Mishary Alafasy verset par verset (https://everyayah.com, 64 kbps).
   Lecture normale : en ligne. « Garder sur la tablette » : les versets sont copiés dans le cache du navigateur (Cache API, nom 'sour-audio-v1')
   puis lus sans internet. Aucune donnée n'est envoyée. window.CA = {play, stop, count, dlSurah, dlAll, clear, stats} */
(()=>{
const BASE='https://everyayah.com/data/Alafasy_64kbps/',CN='sour-audio-v1';
const id=(n,i)=>String(n).padStart(3,'0')+String(i+1).padStart(3,'0');
const url=(n,i)=>BASE+id(n,i)+'.mp3';
const hasCache=()=>!!window.caches;
let au=null,blobUrl=null,token=0,pend=null;
function stop(){token++;if(au){au.onended=null;au.pause();au=null}if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}}
async function src(n,i){
 if(hasCache()){try{const c=await caches.open(CN),r=await c.match(url(n,i));if(r){const b=await r.blob();if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(b);return blobUrl}}catch(e){}}
 return url(n,i)}
/* play(n, [indices], {onverse(i), onend(), onerror()}) */
async function play(n,list,cb){
 stop();const my=token;cb=cb||{};let k=0;
 const next=async()=>{
  if(my!==token)return;
  if(k>=list.length){au=null;cb.onend&&cb.onend();return}
  const i=list[k];cb.onverse&&cb.onverse(i,k);
  const s=await src(n,i);if(my!==token)return;
  au=new Audio(s);au.onended=()=>{k++;next()};
  au.onerror=()=>{if(my!==token)return;au=null;cb.onerror&&cb.onerror()};
  try{await au.play()}catch(e){if(my===token){au=null;cb.onerror&&cb.onerror()}}
 };
 next()}
const playing=()=>!!au;
async function keys(){if(!hasCache())return[];const c=await caches.open(CN);return(await c.keys()).map(r=>r.url)}
/* stats : {total versets gardés, par sourate {n:nb}} */
async function stats(){const per={};let tot=0;for(const u of await keys()){const m=u.match(/(\d{3})(\d{3})\.mp3$/);if(m){per[+m[1]]=(per[+m[1]]||0)+1;tot++}}return{tot,per}}
let abort=false;
function cancel(){abort=true}
/* télécharge une liste de [n,i] avec 3 requêtes à la fois ; onprog(fait,total,erreurs) */
async function dl(items,onprog){
 if(!hasCache())throw new Error('Ce navigateur ne peut pas garder le son hors ligne.');
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 abort=false;const c=await caches.open(CN);let done=0,err=0,q=items.slice();
 const worker=async()=>{while(q.length&&!abort){const[n,i]=q.shift(),u=url(n,i);
  try{if(!(await c.match(u))){const r=await fetch(u,{mode:'cors'});if(!r.ok)throw 0;await c.put(u,r)}}catch(e){err++}
  done++;onprog&&onprog(done,items.length,err)}};
 await Promise.all([worker(),worker(),worker()]);return{done,err,total:items.length,aborted:abort}}
const surahItems=(n,len)=>Array.from({length:len},(_,i)=>[n,i]);
const dlSurah=(n,len,cb)=>dl(surahItems(n,len),cb);
function dlAll(cb){const S=window.CORAN||[];const it=[];for(const s of S)for(let i=0;i<s.v.length;i++)it.push([s.n,i]);return dl(it,cb)}
async function clear(){if(hasCache())await caches.delete(CN)}
window.CA={dl,play,stop,playing,stats,dlSurah,dlAll,cancel,clear,supported:hasCache};
})();
