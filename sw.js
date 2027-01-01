'use strict';
const root=self.registration.scope;
const cacheName='photoshape-mobile-R2-'+root;
const allowed=['./','icon-180.png','icon-192.png','icon-512.png','app.webmanifest'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(allowed.map(url=>new Request(url,{cache:'reload',credentials:'omit',mode:'same-origin'}))))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 if(e.data!=='check-app'||!e.ports[0])return;
 e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 const ok=(await Promise.all(allowed.map(url=>c.match(url)))).every(r=>r&&r.ok);
 e.ports[0].postMessage(ok?'R2':'missing')
 })())
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const key=req.url===root+'index.html'||req.url===root+'index'?root:req.url;
 if(!allowed.includes(key))return;
 event.respondWith(caches.open(cacheName).then(async c=>(await c.match(key))||fetch(req)))
});
