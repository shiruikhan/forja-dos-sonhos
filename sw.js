const CACHE = "forja-132bf233";
const IMGS_ITENS = ["./img/itens/base/acido-alquimista.webp", "./img/itens/base/adaga.webp", "./img/itens/base/alabarda.webp", "./img/itens/base/amuleto-joalheiro.webp", "./img/itens/base/antitoxina.webp", "./img/itens/base/arco-longo-entalhador.webp", "./img/itens/base/ariete-portavel-carpinteiro.webp", "./img/itens/base/armadura-acolchoada-tecelao.webp", "./img/itens/base/armadura-de-couro-coureiro.webp", "./img/itens/base/armadura-de-placas.webp", "./img/itens/base/balde.webp", "./img/itens/base/baliza-carpinteiro.webp", "./img/itens/base/barril-carpinteiro.webp", "./img/itens/base/bau-carpinteiro.webp", "./img/itens/base/besta-leve-entalhador.webp", "./img/itens/base/besta-pesada-entalhador.webp", "./img/itens/base/bolsa-de-componentes-alquimista.webp", "./img/itens/base/broche-joalheiro.webp", "./img/itens/base/cajado-carpinteiro.webp", "./img/itens/base/cajado-entalhador.webp", "./img/itens/base/caldo-concentrado-cozinheiro.webp", "./img/itens/base/caneta-tinteiro-entalhador.webp", "./img/itens/base/cantil-coureiro.webp", "./img/itens/base/cesta-tecelao.webp", "./img/itens/base/cha-de-raiz-quente-herbalismo.webp", "./img/itens/base/chicote-coureiro.webp", "./img/itens/base/cimitarra.webp", "./img/itens/base/clava-entalhador.webp", "./img/itens/base/clava-grande-carpinteiro.webp", "./img/itens/base/colar-joalheiro.webp", "./img/itens/base/contrapeso-de-arma-ferreiro.webp", "./img/itens/base/cordao-tecelao.webp", "./img/itens/base/correias-de-ancoragem-coureiro.webp", "./img/itens/base/corrente.webp", "./img/itens/base/cota-de-malha-parcial.webp", "./img/itens/base/cota-de-malha.webp", "./img/itens/base/couraca-peitoral.webp", "./img/itens/base/couro-batido-coureiro.webp", "./img/itens/base/cravos-para-botas-ferreiro.webp", "./img/itens/base/dardo-entalhador.webp", "./img/itens/base/esferas-de-metal.webp", "./img/itens/base/espada-curta.webp", "./img/itens/base/espada-grande.webp", "./img/itens/base/espada-longa.webp", "./img/itens/base/estojo-de-mapa-ou-pergaminho-coureiro.webp", "./img/itens/base/estojo-de-virotes-de-besta-coureiro.webp", "./img/itens/base/flechas-20-entalhador.webp", "./img/itens/base/foco-arcano-cajado-entalhador.webp", "./img/itens/base/foco-arcano-cajado-joalheiro.webp", "./img/itens/base/foco-arcano-cetro-entalhador.webp", "./img/itens/base/foco-arcano-cetro-joalheiro.webp", "./img/itens/base/foco-arcano-cristal-entalhador.webp", "./img/itens/base/foco-arcano-orbe-entalhador.webp", "./img/itens/base/foco-arcano-varinha-entalhador.webp", "./img/itens/base/foco-arcano-varinha-joalheiro.webp", "./img/itens/base/foco-druidico-cajado-de-madeira-entalhador.webp", "./img/itens/base/foco-druidico-ramo-de-visco-entalhador.webp", "./img/itens/base/foco-druidico-varinha-de-teixo-entalhador.webp", "./img/itens/base/fogo-alquimico-alquimista.webp", "./img/itens/base/gibao-de-peles-coureiro.webp", "./img/itens/base/glaive.webp", "./img/itens/base/graxa-de-couro-coureiro.webp", "./img/itens/base/kit-curandeiro.webp", "./img/itens/base/lanca-longa.webp", "./img/itens/base/lanca.webp", "./img/itens/base/loriga-de-escamas.webp", "./img/itens/base/maca-estrela.webp", "./img/itens/base/maca.webp", "./img/itens/base/machado-grande.webp", "./img/itens/base/malho.webp", "./img/itens/base/mangual.webp", "./img/itens/base/manto-camuflado-de-neve-tecelao.webp", "./img/itens/base/martelo-de-guerra.webp", "./img/itens/base/martelo-leve.webp", "./img/itens/base/mochila-coureiro.webp", "./img/itens/base/oleo-alquimista.webp", "./img/itens/base/oleo-de-entorpecimento-veneno.webp", "./img/itens/base/oleo-termico-alquimista.webp", "./img/itens/base/panela-de-ferro.webp", "./img/itens/base/papel-alquimista.webp", "./img/itens/base/perfume-alquimista.webp", "./img/itens/base/pergaminho-coureiro.webp", "./img/itens/base/placas-parcial.webp", "./img/itens/base/pocao-concentracao-1.webp", "./img/itens/base/pocao-concentracao-2.webp", "./img/itens/base/pocao-concentracao-3.webp", "./img/itens/base/pocao-de-cura.webp", "./img/itens/base/racoes.webp", "./img/itens/base/rapieira.webp", "./img/itens/base/rede-tecelao.webp", "./img/itens/base/roupas-de-viagem-tecelao.webp", "./img/itens/base/saco-de-dormir-tecelao.webp", "./img/itens/base/saco-tecelao.webp", "./img/itens/base/sal-de-degelo-alquimista.webp", "./img/itens/base/simbolo-sagrado-amuleto-joalheiro.webp", "./img/itens/base/simbolo-sagrado-relicario-joalheiro.webp", "./img/itens/base/tiara-joalheiro.webp", "./img/itens/base/tocha-carpinteiro.webp", "./img/itens/base/tridente.webp", "./img/itens/base/tunica-tecelao.webp", "./img/itens/base/unguento-queimadura-frio-herbalismo.webp", "./img/itens/base/vela.webp", "./img/itens/base/veneno-basico-veneno.webp", "./img/itens/base/zarabatana-entalhador.webp"];   /* GERADO por tools/versionar.js a partir de img/itens */
const ASSETS = [...IMGS_ITENS,
  "./", "./index.html", "./css/style.css?v=3b144ff5", "./js/forja.js?v=39bc01a9", "./js/app.js?v=728f74f5",
  "./data/itens.js?v=d9277e2f", "./data/criaturas.js?v=12c44d0f", "./favicon.svg", "./manifest.json",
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
