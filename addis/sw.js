// Keeps the Addis map on the phone so it opens without internet.
const V="addis-887025d75f",FILES=["app.css", "app.js", "data/streets.json", "data/transit.json", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "lib/maplibre-gl-worker.mjs", "lib/maplibre-gl.css", "lib/maplibre-gl.mjs", "manifest.webmanifest", "plan.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>Promise.all(["./",...FILES].map(f=>fetch(f,{cache:"no-cache"}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("addis-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
