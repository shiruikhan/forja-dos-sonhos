/* Carta impressa do item fabricado (63 × 88 mm, formato de carta colecionável):
   arte em destaque, linha de tipo, caixa de regras (dano/CA, propriedades, efeito), flavor text
   e o selo do forjador (uma marca para cada personagem). Uso: CARTA.abrir({ it, va, pj, quando }). */
(function(){
"use strict";
const F = window.FORJA, FERR = window.FERRAMENTAS || {};
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- marcas dos forjadores (selo de cera: cor + símbolo, viewBox 24×24) ---------- */
const MARCAS = {
  heskan: { nome:"Heskan", cera:"#8b2e24", glifo:`<path d="M6.5 7.5h8l2 2.2-2 2.3h-8z" fill="currentColor"/><path d="M10 12v7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M17.5 5.5l1.2 1.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>` },
  noi:    { nome:"Nói",    cera:"#2f4d6b", glifo:`<path d="M12 4.5l5.5 5.5-5.5 5.5-5.5-5.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.6 13.4l-3 5.6M15.4 13.4l3 5.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>` },
  athens: { nome:"Athens", cera:"#55602c", glifo:`<circle cx="8.6" cy="10.5" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="15.4" cy="10.5" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12.5l-1.4 2.6h2.8z" fill="currentColor"/><path d="M5.5 6.5l3 1.5M18.5 6.5l-3 1.5M8 18.5c2.5 1.4 5.5 1.4 8 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>` },
  lyrien: { nome:"Lyrien", cera:"#2f6652", glifo:`<path d="M12 4c4.6 3.4 5.6 9.4 0 15.6C6.4 13.4 7.4 7.4 12 4z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.5v13M12 11l2.6-2M12 14.5l-2.6-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>` },
  lucius: { nome:"Lucius", cera:"#9a6f12", glifo:`<circle cx="12" cy="12" r="3.6" fill="currentColor"/><path d="M12 4v2.6M12 17.4V20M4 12h2.6M17.4 12H20M6.3 6.3l1.9 1.9M15.8 15.8l1.9 1.9M17.7 6.3l-1.9 1.9M8.2 15.8l-1.9 1.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>` },
  fenna:  { nome:"Fenna",  cera:"#673a6b", glifo:`<path d="M17.5 4.5C11 6 7 11 6.5 19.5 12 16 16.5 11.5 17.5 4.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 19.5L14 9M9.2 13.6l2.8.4M11 11l2.6.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>` }
};
const selo = (id,cls)=>{ const m = MARCAS[id]; if(!m) return "";
  return `<svg class="${cls||"c-selo"}" viewBox="0 0 24 24" aria-hidden="true" style="--cera:${m.cera}"><circle cx="12" cy="12" r="11.2" fill="var(--cera)"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="rgba(255,240,210,.55)" stroke-width=".7" stroke-dasharray="1.2 .9"/><g color="#f6e8c8">${m.glifo}</g></svg>`; };

/* ---------- flavor text: por versão especial e, sem versão, pela categoria do item ---------- */
const FLAVOR_VAR = {
  "espinho-manticora":"O espinho ainda lembra o céu, e odeia tudo o que voa.",
  "antitoxina-acida":"Arde na garganta como a mordida de um ankheg. Por isso funciona.",
  "mandibula-ankheg":"Moldada na mandíbula da fera; o ácido nunca secou de verdade.",
  "cura-divisivel":"Metade para você, metade para quem ficou para trás.",
  "arpeu-mimico":"O mímico fingia ser um baú. Agora finge ser um bom amigo.",
  "armadura-nucleo-ar":"O núcleo ainda sussurra com o vento. Às vezes, ele responde.",
  "antitoxina-duradoura":"Feita para longas marchas e noites ainda mais longas.",
  "arma-matriarca":"A matriarca morreu. O veneno dela, não.",
  "cura-sanguinea":"Vermelha demais para ser só ervas. Melhor não perguntar.",
  "armadura-asa-manticora":"Leve como asa, firme como couro: o chão parece mais perto.",
  "vela-essencia":"Uma chama que não se curva ao vento nem deixa a sombra esconder nada.",
  "antitoxina-potente":"Brilha fraco no frasco. Dizem que é a Essência rindo do veneno.",
  "racoes-revigorantes":"Pão duro, carne seca e uma faísca de magia no meio.",
  "arma-ungida":"Tocada pela Essência, corta o que o aço comum só arranha.",
  "armadura-ungida":"Quando a magia vem, a Essência no metal se lembra de resistir.",
  "acido-ankheg":"Derrete armadura, carne e, felizmente, gelo.",
  "veneno-entorpecente":"A aranha não mata depressa. Ela espera.",
  "veneno-matriarca":"Persistente como a teia que guardava os ovos dela.",
  "oleo-gosma":"Escorregadio, fedorento e absolutamente impossível de agarrar.",
  "estrepes-mimico":"Pisou? Ficou.",
  "roupas-vento-contido":"O vento do pico sopra forte. Estas roupas sopram de volta.",
  "municao-espinho-manticora":"Voam mais longe quando sabem que a presa tem asas.",
  "tenda-asa-manticora":"Lá fora, a nevasca. Aqui dentro, só o crepitar da fogueira.",
  "kit-stirge":"Quem diria que um bicho sugador de sangue ainda salvaria alguém.",
  "foco-vento-contido":"Um sopro preso no cristal, pronto para amparar quem cai.",
  "foco-espinho-manticora":"A ponta vibra quando há asas no céu.",
  "foco-faiscante":"Pequenas faíscas, grande insistência.",
  "foco-ungido":"A Essência dobra a magia na direção certa.",
  "simbolo-ungido":"A fé cura. A Essência só lembra a fé de caprichar.",
  "cantil-essencia":"Água morna no alto da montanha: o maior tesouro de todos.",
  "fogo-persistente":"O dragão traz o inverno. Nós trouxemos o fogo.",
  "municao-essencia":"Onde acerta, nada mais se esconde.",
  "amuleto-consagrado":"Quando o medo chega, ele aquece no peito.",
  "tocha-eterna":"Oito horas de luz e calor, mesmo sob a sombra branca do dragão.",
  "corda-essencia":"Ela sabe onde se segurar. Melhor que muito aventureiro.",
  "veneno-espectral":"Não envenena o corpo. Apaga-o.",
  "estacas-essencia":"Nem o vento da Espiral de Gelo as arranca.",
  "cura-fortificada":"Densa, dourada e com gosto de segunda chance.",
  "joia-luzente":"Uma luz fria que não derrete a neve nem a esperança.",
  "brincos-sussurrantes":"Um sussurro de um lado, uma resposta do outro.",
  "joia-do-vigia":"Ela nunca dorme. Por isso você pode.",
  "joia-passo-firme":"Gelo é só chão que ainda não aprendeu respeito.",
  "joia-ungida":"Quando tudo falha, ela pesa um pouco mais a seu favor.",
  "tiara-mente-clara":"O pensamento permanece, mesmo quando o mundo grita.",
  "joia-espinho-manticora":"Bonita de longe. Muito perigosa de perto.",
  "joia-vento-contido":"O vento não empurra quem o carrega no pulso."
};
const FLAVOR_CAT = {
  "Armas corpo a corpo":"Toda lâmina guarda a memória do martelo que a dobrou.",
  "Armaduras":"O aço não conhece o medo; quem o veste aprende com ele.",
  "Equipamento de ferro":"Ferro simples, feito para durar mais que a estrada.",
  "Ervas e poções":"Raízes amargas, fervura lenta e paciência de sobra.",
  "Provisões":"Nas montanhas, um bom caldo vale mais que ouro.",
  "Poções de Concentração":"Um gole de clareza quando a magia parece esgotada.",
  "Armas à distância":"A mão firme decide; a madeira só obedece.",
  "Couro e bolsas":"Costura dupla, couro curtido: não se abre nem na nevasca.",
  "Alquimia":"Agite com cuidado. Ou melhor: não agite.",
  "Munição":"Cada uma traz um nome. Só falta descobrir qual.",
  "Equipamento diverso":"Coisas pequenas salvam vidas grandes.",
  "Focos e símbolos":"O poder não está no objeto, mas ele sabe escutar.",
  "Madeira e construção":"Madeira do norte: dura, teimosa e honesta.",
  "Tecidos e roupas":"Fio por fio, contra o vento que desce do pico.",
  "Venenos":"Uma gota basta. Duas é desperdício.",
  "Joias":"Brilha como gelo ao sol, e é bem mais difícil de quebrar."
};
const flavorDe = (it,va)=>(va&&FLAVOR_VAR[va.id]) || FLAVOR_CAT[it.cat] || "Saiu da forja ainda quente, e já tem histórias para contar.";

/* ---------- conteúdo ---------- */
const nomeVar = (v,it)=>v.nome.replace("{base}",it.nome);
const artaDe = (it,va)=>(va&&((va.imgs&&va.imgs[it.id])||(va.img&&!/\/parte-/.test(va.img)?va.img:"")))||it.img||"";
/* caixa de destaque no canto (como o poder/resistência da carta): dano da arma ou CA da armadura */
function destaque(info){
  const d = String(info||"").match(/^(\d+d\d+(?:\s*\+\s*\d+)?)\s+(\S+)/);
  if(d) return { v:d[1], s:d[2] };
  const ca = String(info||"").match(/CA\s*([+−-]?\s*\d+)/);
  if(ca) return { v:"CA "+ca[1].replace(/\s/g,""), s:"" };
  return null;
}
const RARIDADE = { "":"Comum", aprimorada:"Aprimorada", essencia:"de Essência" };
function cartaHTML(o){
  const { it, va } = o, tipo = va?va.tipo:"", nome = va?nomeVar(va,it):it.nome, src = artaDe(it,va), dq = destaque(it.info);
  const partes = String(it.info||"").split(" · "), dado = /^\d+d\d+/.test(partes[0]), d = dado ? partes.slice(1) : partes;
  const regras = d.length&&d.join("").trim() ? `<p class="c-props">${d.map(esc).join(" · ")}</p>` : "";
  const efeito = va ? `<p class="c-efeito">${esc(va.efeito)}</p>` : "";
  const flavor = o.flavor!=null ? o.flavor : flavorDe(it,va);
  const m = MARCAS[o.pj], data = new Date(o.quando||Date.now()).toLocaleDateString("pt-BR");
  return `<div class="carta r-${tipo||"comum"}">
    <div class="c-moldura">
      <div class="c-topo"><span class="c-nome">${esc(nome)}</span><span class="c-preco">${esc(F.formatarMoeda(it.custo))}</span></div>
      <div class="c-arte">${src?`<img src="${esc(src)}" alt="">`:`<span class="c-sem-arte">⚒</span>`}</div>
      <div class="c-tipo"><span>${esc(it.cat)} — ${RARIDADE[tipo]||"Comum"}</span><span class="c-gema" aria-hidden="true"></span></div>
      <div class="c-texto">
        <div class="c-regras">${dado?`<p class="c-dano">${esc(partes[0])}</p>`:""}${regras}${efeito}</div>
        ${flavor.trim()?`<p class="c-flavor">${esc(flavor)}</p>`:""}
      </div>
      ${dq?`<div class="c-pt"><b>${esc(dq.v)}</b>${dq.s?`<small>${esc(dq.s)}</small>`:""}</div>`:""}
      <div class="c-rodape">
        ${m?selo(o.pj):""}
        <span class="c-autor">${m?`Forjado por <b>${esc(m.nome)}</b>`:"Forja dos Sonhos"}<br><small>${esc(FERR[it.ferramenta]||"")} · ${esc(data)}</small></span>
        <span class="c-marca-app">Forja dos Sonhos</span>
      </div>
    </div>
  </div>`;
}
/* encolhe a letra da caixa de regras até o texto caber (em mm, para sair igual no papel) */
function ajustar(carta){
  const nm = carta.querySelector(".c-nome");
  /* mede pelo Range (o zoom da prévia arredonda scrollWidth e esconde o corte das reticências) */
  const largo = ()=>{ const r = document.createRange(); r.selectNodeContents(nm); return r.getBoundingClientRect().width > nm.getBoundingClientRect().width+0.5; };
  if(nm){ let f = 3.35; nm.style.fontSize = f+"mm"; while(largo() && f>2.2){ f = +(f-0.05).toFixed(2); nm.style.fontSize = f+"mm"; } }
  const box = carta.querySelector(".c-texto"); if(!box) return;
  /* primeiro a letra desce até 2,3 mm; se ainda não couber, a arte encolhe (até 25 mm) e só então a letra desce mais */
  const arte = carta.querySelector(".c-arte"), passa = ()=>box.scrollHeight>box.clientHeight+1;
  let fs = 2.75, ah = 33; box.style.fontSize = fs+"mm"; if(arte) arte.style.flexBasis = ah+"mm";
  while(passa() && fs>2.3){ fs = +(fs-0.05).toFixed(2); box.style.fontSize = fs+"mm"; }
  while(arte && passa() && ah>25){ ah -= 0.5; arte.style.flexBasis = ah+"mm"; }
  while(passa() && fs>1.6){ fs = +(fs-0.05).toFixed(2); box.style.fontSize = fs+"mm"; }
}

/* ---------- diálogo de impressão ---------- */
let dlg, estado = null;
function montar(){
  if(dlg) return;
  dlg = document.createElement("dialog"); dlg.id = "cartaDlg"; dlg.className = "carta-dlg"; dlg.setAttribute("aria-label","Imprimir carta do item");
  dlg.innerHTML = `<div class="cd-corpo">
    <div class="cd-previa" id="cdPrevia"></div>
    <form class="cd-ctl" method="dialog">
      <h2>Carta do item</h2>
      <p class="cd-nota">Tamanho real: 63 × 88 mm (carta de jogo). Para cortar, imprima em escala 100%.</p>
      <label>Forjado por<select id="cdPj"><option value="">Sem marca do forjador</option>${Object.entries(MARCAS).map(([id,m])=>`<option value="${id}">${esc(m.nome)}</option>`).join("")}</select></label>
      <div class="cd-selos" aria-hidden="true">${Object.keys(MARCAS).map(id=>`<button type="button" data-pj="${id}" title="${esc(MARCAS[id].nome)}">${selo(id,"cd-selo")}</button>`).join("")}</div>
      <label>Texto de ambientação<textarea id="cdFlavor" rows="3" maxlength="180"></textarea></label>
      <label>Cópias<input type="number" id="cdQtd" min="1" max="9" value="1"></label>
      <div class="cd-acoes"><button type="button" class="detailbtn pri" id="cdImprimir">Imprimir</button><button type="submit" class="detailbtn sec">Fechar</button></div>
    </form></div>`;
  document.body.appendChild(dlg);
  const atualizar = ()=>{ estado.pj = dlg.querySelector("#cdPj").value; estado.flavor = dlg.querySelector("#cdFlavor").value; desenhar(); };
  dlg.querySelector("#cdPj").addEventListener("change",atualizar);
  dlg.querySelector("#cdFlavor").addEventListener("input",atualizar);
  dlg.querySelector(".cd-selos").addEventListener("click",e=>{ const b=e.target.closest("[data-pj]"); if(!b) return; dlg.querySelector("#cdPj").value=b.dataset.pj; atualizar(); });
  dlg.querySelector("#cdImprimir").addEventListener("click",imprimir);
  dlg.addEventListener("click",e=>{ if(e.target===dlg) dlg.close(); });
}
function desenhar(){
  const p = dlg.querySelector("#cdPrevia"); p.innerHTML = cartaHTML(estado);
  dlg.querySelectorAll(".cd-selos [data-pj]").forEach(b=>b.setAttribute("aria-pressed", b.dataset.pj===estado.pj));
  const c = p.querySelector(".carta"); ajustar(c);
  if(document.fonts && document.fonts.status!=="loaded") document.fonts.ready.then(()=>{ if(c.isConnected) ajustar(c); });
  const img = c.querySelector("img"); if(img && !img.complete) img.addEventListener("load",()=>ajustar(c),{once:true});
}
function imprimir(){
  const qtd = Math.max(1,Math.min(9,parseInt(dlg.querySelector("#cdQtd").value,10)||1));
  let area = document.getElementById("cartaPrint");
  if(!area){ area = document.createElement("div"); area.id = "cartaPrint"; document.body.appendChild(area); }
  const pv = dlg.querySelector("#cdPrevia"), fs = pv.querySelector(".c-texto").style.fontSize, fn = pv.querySelector(".c-nome").style.fontSize;
  area.innerHTML = Array.from({length:qtd},()=>cartaHTML(estado)).join("");
  area.querySelectorAll(".c-texto").forEach(b=>{ b.style.fontSize = fs; });
  area.querySelectorAll(".c-nome").forEach(b=>{ b.style.fontSize = fn; });
  const ab = pv.querySelector(".c-arte").style.flexBasis; area.querySelectorAll(".c-arte").forEach(b=>{ b.style.flexBasis = ab; });
  document.body.classList.add("imprime-carta");
  const fim = ()=>{ document.body.classList.remove("imprime-carta"); window.removeEventListener("afterprint",fim); };
  window.addEventListener("afterprint",fim);
  /* espera as imagens da área de impressão carregarem */
  Promise.all([...area.querySelectorAll("img")].map(i=>i.complete?0:new Promise(r=>{ i.onload=i.onerror=r; }))).then(()=>{ window.print(); setTimeout(fim,500); });
}
function abrir(o){
  montar();
  estado = { it:o.it, va:o.va||null, pj: MARCAS[o.pj]?o.pj:"", quando:o.quando||Date.now(), flavor: flavorDe(o.it,o.va||null) };
  dlg.querySelector("#cdPj").value = estado.pj;
  dlg.querySelector("#cdFlavor").value = estado.flavor;
  dlg.querySelector("#cdQtd").value = "1";
  dlg.showModal();
  desenhar();
}
window.CARTA = { abrir, MARCAS, selo, cartaHTML, flavorDe };
})();
