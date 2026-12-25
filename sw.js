const C='sourates-v2.2.2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','socle.js','mama-core.js','mama-ui.js','mama-assistance.js','lecteur.js','contenu-plus.js','francais.js','coran-data.js','coran-audio.js','coran-nav.js','anglais-data.js','anglais.js','arabe.js','corps.js','sport.js','kine.js','sauvegarde.js','voix.js','argent.js','audios.js','confort.js','aide.js','aide-gloses.js','apps-foi.js','apps-vie.js','tajwid-data.js','tajwid.js','asma-data.js','asma.js','taj-r1-p1.jpg','taj-r1-p2.jpg','taj-r1.pdf','taj-c1-p1.jpg','taj-c1-p2.jpg','taj-c1-p3.jpg','taj-c1-p4.jpg','taj-c1.pdf','horsligne.js','suivi.js','epaule.js','gemini.js','admin.js','sw.js','trad-de.js','trad-en.js','trad-es.js','trad-fr.js','trad-tk.js','trad-tr.js','trad-ur.js','fonts/fonts.css','fonts/f00.woff2','fonts/f01.woff2','fonts/f02.woff2','fonts/f03.woff2','fonts/f04.woff2','fonts/f05.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sourates-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{
  if(e.data==='argent-sans-cache')e.ports[0]?.postMessage('argent-sans-cache');
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.pathname.startsWith('/argent/')||u.pathname.startsWith('/gemini/')||u.pathname.startsWith('/suivi/'))return;
  if(e.request.method!=='GET')return;
  if(u.searchParams.has('ping'))return; // témoin de réseau : jamais depuis le cache
  if(u.origin===location.origin){ // réseau d'abord, toujours revalidé (jamais le cache HTTP du navigateur) ; cache si hors ligne ou réseau trop lent
    e.respondWith(caches.has('sour-train').then(async train=>{
      if(train){const g=await caches.match(e.request,{ignoreSearch:true});if(g)return g} // mode train : la tablette d'abord
      return new Promise(res=>{let done=false;const fb=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
      const t=setTimeout(()=>{if(!done){done=true;fb().then(res)}},6000);
      fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}if(!done){done=true;clearTimeout(t);res(r)}}).catch(()=>{if(!done){done=true;clearTimeout(t);fb().then(res)}})})}));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // polices gardées pour le hors-ligne
    e.respondWith(caches.match(e.request,{ignoreVary:true}).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})));
  }
});
