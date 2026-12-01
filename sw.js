const CACHE = "forja-967ed64f";
const ASSETS = [
  "./", "./index.html", "./css/style.css?v=2bc17c8f", "./js/forja.js?v=39bc01a9", "./js/app.js?v=34737796",
  "./data/itens.js?v=480a35d6", "./data/criaturas.js?v=12c44d0f", "./favicon.svg", "./manifest.json",
  "./img/icon-192.png", "./img/icon-512.png", "./img/icon-512-maskable.png", "./img/apple-touch-icon.png"
];
self.addEventListener("install", e=>{
  /* cache:"reload" ignora o cache HTTP do navegador: a versão nova nunca guarda um arquivo antigo */
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
/* stale-while-revalidate: abre do cache na hora (offline) e atualiza em segundo plano */
self.addEventListener("fetch", e=>{
  if(e.request.method!=="GET") return;
  const url = new URL(e.request.url);
  if(url.hostname==="fonts.googleapis.com" || url.hostname==="fonts.gstatic.com"){
    e.respondWith(caches.match(e.request).then(cached=>cached || fetch(e.request).then(res=>{
      if(res && (res.ok || res.type==="opaque")){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); }
      return res;
    })));
    return;
  }
  if(url.origin!==location.origin) return;
  e.respondWith(caches.match(e.request).then(cached=>{
    const rede = fetch(e.request).then(res=>{
      if(res && res.status===200){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request, copy)); }
      return res;
    }).catch(()=>cached);
    return cached || rede;
  }));
});
