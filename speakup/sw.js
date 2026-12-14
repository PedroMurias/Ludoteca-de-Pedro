/* SpeakUp! offline cache: app shell first, images as they are used */
const C='speakup-v2-23',AC='speakup-audio-1';
const SHELL=['./','index.html','css/base.css','css/screens.css','css/games.css','css/v2.css','css/v3.css','css/fluency.css','js/data/vocab.js','js/data/w1.js','js/data/w3.js','js/data/teach.js','js/data/reading-writing.js','audio/manifest.js','js/core.js','js/voice.js','js/memory.js','js/reactions.js','js/engine.js','js/reading-writing-engine.js','js/screens.js','js/album.js','js/talk.js','js/fluency.js','js/cloud.js','img/login_kids.webp','img/login_bag.webp','js/app.js','img/map_w3.webp','img/map.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C&&k!=AC).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 if(/\.(js|css|html)$/.test(u.pathname)||u.pathname.endsWith('/')){e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))}
 else if(u.pathname.includes('/audio/')&&u.pathname.endsWith('.mp3'))e.respondWith(caches.open(AC).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r}))))
 else e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r})))});
