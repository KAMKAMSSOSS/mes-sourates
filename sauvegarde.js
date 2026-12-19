/* Sauvegarde globale (v1.5.0) : exporter / importer toute la progression dans Réglages. Aucune clé, aucun code d'accès n'est exporté. */
(()=>{
const $=id=>document.getElementById(id);
// La liste exclut le solde et le masque locaux (argent-dernier, argent-masque).
const KEYS=['sour-prog','sour-cfg','sour-pen','sour-fav','sour-last','fr-prog','en-prog','en-cfg','ar-prog','ar-cfg','sport-prog','kine-prog','sour-voix','sour-aide','sour-zoom','taj-prog','taj-notions','asma-prog','sour-histoires','sour-dialogues','sour-epaule','sour-epaule-reglage','sour-sport-reglage','sour-prenom','sour-mots','sour-courses','sour-courses-persos','sour-verres','sour-eau-historique','sour-eau-reglage','sour-mama-reglages','sour-apps','sour-grisees','sour-brouillon','sour-pieds','sour-glyc','sour-plats','sour-sante','sour-poids-courant','sour-gly-courant','sour-appareils','sour-mots-maison','sour-rappels','sour-reglages'];
const strip=(k,v)=>{if(v&&typeof v==='object'&&!Array.isArray(v)){const o=Object.assign({},v);delete o.key;delete o.apiKey;return o}return v};
const v=$('v-set');if(!v)return;
v.insertAdjacentHTML('beforeend',`<div style="border-top:2px solid var(--line);margin-top:30px;padding-top:6px"><h3 style="font-size:22px">Sauvegarde de la progression</h3>
<p>Un seul fichier avec tout (Coran, français, anglais, arabe, bouger, kiné). La clé Gemini et le code d'accès ne sont jamais inclus.</p>
<div class="tools"><button class="big ghost" id="sv-exp">Exporter</button><button class="big ghost" id="sv-imp">Importer</button><input type="file" id="sv-file" accept="application/json,.json" hidden></div><div class="msg" id="sv-msg"></div></div>`);
const msg=(t,ok)=>{const m=$('sv-msg');m.textContent=t;m.className='msg on '+(ok?'good':'try')};
$('sv-exp').addEventListener('click',()=>{const d={app:'mes-sourates',date:new Date().toISOString(),data:{}};
 for(const k of KEYS){const raw=localStorage.getItem(k);if(raw==null)continue;let x;try{x=strip(k,JSON.parse(raw))}catch(e){x=raw}d.data[k]=x}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='mes-sourates-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();msg('Fichier exporté.',true)});
$('sv-imp').addEventListener('click',()=>$('sv-file').click());
$('sv-file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.app!=='mes-sourates'||!d.data)throw 0;let n=0;
 for(const k of KEYS){if(!(k in d.data))continue;let val=d.data[k];if(/-cfg$/.test(k)){let cur={};try{cur=JSON.parse(localStorage.getItem(k)||'{}')}catch(x){}val=Object.assign({},val,cur.key?{key:cur.key}:{})}
  localStorage.setItem(k,JSON.stringify(val));n++}
 msg(n+' éléments importés. Fermez et rouvrez l\'appli.',true)}catch(x){msg('Fichier non reconnu.',false)}};r.readAsText(f);e.target.value=''});
})();
