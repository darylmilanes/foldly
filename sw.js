const cacheName='foldly-3.3'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','game.js','studio.js','sound.js','export.js','v31.css','v3.css','figures.js','fold.wav','manifest.webmanifest','icon-192.png','icon-512.png','favicon.ico'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(Promise.all([caches.delete('foldly-3.2.1'),caches.delete('foldly-3.2'),caches.delete('foldly-3.1'),caches.delete('foldly-3.0'),caches.delete('foldly-2.0'),caches.delete('foldly-1.5'),caches.delete('foldly-1.2'),caches.delete('foldly-1.1.1'),caches.delete('foldly-1.0'),caches.delete('foldly-1.1'),self.clients.claim()]))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))}
