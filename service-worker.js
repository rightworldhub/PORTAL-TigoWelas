const C='rt13-v20',F=['./','index.html','styles.css','app.js','fitur.js','manifest.json','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const s=r.clone();caches.open(C).then(c=>c.put(e.request,s));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
