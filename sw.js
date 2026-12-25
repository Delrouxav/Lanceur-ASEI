/* V1.2 DÉFINITIVE — sept applications, identité et périmètre PWA conservés. */
const CACHE='lanceur-asei-v1-2-definitive-recette-1',FILES=['./','./index.html','./style.css','./model.js?v=12d','./app.js?v=12d','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icons/proximite.png','./icons/pv.png','./icons/glpi.png','./icons/fichiers.png','./icons/planning.png','./icons/stock.png','./icons/recette.png'];
const PREFIX='lanceur-asei-';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(a=>new Request(new URL(a,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const manifest=new URL('manifest.webmanifest',scope);
 if(u.pathname===manifest.pathname){
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Manifest indisponible');return r}).catch(()=>caches.open(CACHE).then(c=>c.match(manifest.href))));
  return;
 }

 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request))));
});
