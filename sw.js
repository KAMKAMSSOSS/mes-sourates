const C='sourates-v1.7.0';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','francais.js','coran-data.js','coran-audio.js','coran-nav.js','anglais-data.js','anglais.js','arabe.js','corps.js','sport.js','kine.js','sauvegarde.js','voix.js','confort.js','aide.js','aide-gloses.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){ // cache d'abord (rapide), mise à jour en arrière-plan ; réseau si absent
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>null);return hit||net.then(r=>r||caches.match('index.html'))}));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // polices gardées pour le hors-ligne
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})));
  }
});
