/* Çevrimdışı çalışma: bütün dosyalar ilk açılışta indirilir. SURUM ve DOSYA yayında otomatik doldurulur (.github/workflows/yayin.yml) */
const SURUM='yerel',DOSYA=[];
self.addEventListener('install',e=>e.waitUntil(caches.open('mk-'+SURUM).then(async c=>{for(let i=0;i<DOSYA.length;i+=8)await c.addAll(DOSYA.slice(i,i+8).map(u=>new Request(u,{cache:'reload'})))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(q=>q.startsWith('mk-')&&q!=='mk-'+SURUM).map(q=>caches.delete(q)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;e.respondWith(caches.open('mk-'+SURUM).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
