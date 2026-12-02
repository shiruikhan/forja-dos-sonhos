const CACHE = "forja-fc3481a7";
const IMGS_ITENS = ["./img/itens/acido-ankheg.png", "./img/itens/antitoxina-acida.png", "./img/itens/antitoxina-duradoura.png", "./img/itens/antitoxina-potente.png", "./img/itens/armadura-asa-manticora.png", "./img/itens/arpeu-mimico.png", "./img/itens/brincos-sussurrantes.png", "./img/itens/cantil-essencia.png", "./img/itens/corda-essencia.png", "./img/itens/cura-divisivel.png", "./img/itens/cura-fortificada.png", "./img/itens/cura-sanguinea.png", "./img/itens/estacas-essencia.png", "./img/itens/estrepes-mimico.png", "./img/itens/fogo-persistente.png", "./img/itens/kit-stirge.png", "./img/itens/municao-essencia.png", "./img/itens/oleo-gosma.png", "./img/itens/parte-espinho-manticora.png", "./img/itens/parte-essencia-concentrada.png", "./img/itens/parte-essencia.png", "./img/itens/parte-glandula-matriarca.png", "./img/itens/parte-mandibulas-ankheg.png", "./img/itens/parte-nucleo-ar.png", "./img/itens/racoes-revigorantes.png", "./img/itens/roupas-vento-contido.png", "./img/itens/tenda-asa-manticora.png", "./img/itens/tiara-mente-clara.png", "./img/itens/tocha-eterna.png", "./img/itens/vela-essencia.png", "./img/itens/veneno-entorpecente.png", "./img/itens/veneno-espectral.png", "./img/itens/veneno-matriarca.png", "./img/itens/base/adaga.png", "./img/itens/base/antitoxina.png", "./img/itens/base/arco-longo-entalhador.png", "./img/itens/base/cota-de-malha-parcial.png", "./img/itens/base/espada-longa.png", "./img/itens/base/kit-curandeiro.png", "./img/itens/base/lanca-de-montaria.png", "./img/itens/base/lanca-longa.png", "./img/itens/base/lanca.png", "./img/itens/base/machado-grande.png", "./img/itens/base/pocao-de-cura.png", "./img/itens/base/rapieira.png", "./img/itens/base/tocha-carpinteiro.png", "./img/itens/var/arma-matriarca--adaga.png", "./img/itens/var/arma-ungida--adaga.png", "./img/itens/var/espinho-manticora--adaga.png"];   /* GERADO por tools/versionar.js a partir de img/itens */
const ASSETS = [...IMGS_ITENS,
  "./", "./index.html", "./css/style.css?v=3b144ff5", "./js/forja.js?v=39bc01a9", "./js/app.js?v=728f74f5",
  "./data/itens.js?v=f91d0aef", "./data/criaturas.js?v=12c44d0f", "./favicon.svg", "./manifest.json",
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
