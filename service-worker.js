const C='rt13-v46',F=['./','index.html','styles.css','app.js','fitur.js','excel.js','bahasa.js','akun.js','petugas.js','mercy.js','elegance.css','kop.js','logo-192.png','manifest.json','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(caches.open(C).then(async c=>{const ada=await c.match(e.request,{ignoreSearch:true});const baru=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(ada){e.waitUntil(baru.catch(()=>{}));return ada}return baru}))});
