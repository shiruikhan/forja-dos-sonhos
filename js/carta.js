/* Carta impressa do item fabricado (63 × 88 mm, formato de carta colecionável):
   arte em destaque, linha de tipo, caixa de regras (dano/CA, propriedades, efeito), flavor text
   e o selo do forjador (uma marca para cada personagem). Uso: CARTA.abrir({ it, va, pj, quando }). */
(function(){
"use strict";
const F = window.FORJA, FERR = window.FERRAMENTAS || {};
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- marcas dos forjadores: selo de cera de cada personagem (img/marcas/<id>.webp, gerado no ComfyUI
   e ampliado com 4x-UltraSharp antes de reduzir); "cera" é a cor de reserva enquanto a imagem não carrega ---------- */
const MARCAS = {
  heskan: { nome:"Heskan", cera:"#8b2e24", sobre:"Draconato vermelho, feiticeiro do caos: cabeça de dragão" },
  noi:    { nome:"Nói",    cera:"#b5561c", sobre:"Golias de fogo, bárbaro fanático: pico em chamas" },
  athens: { nome:"Athens", cera:"#6b1d1d", sobre:"Humano, bárbaro berserker: machados cruzados" },
  lyrien: { nome:"Lyrien", cera:"#2f6652", sobre:"Elfo silvestre, bardo da bravura: alaúde e espada" },
  lucius: { nome:"Lucius", cera:"#b08a2a", sobre:"Humano, clérigo da vida: sol radiante" },
  fenna:  { nome:"Fenna",  cera:"#5a2f6b", sobre:"Pequenina, ladina: adaga e lua crescente" }
};
const selo = (id,cls)=>{ const m = MARCAS[id]; if(!m) return "";
  return `<img class="${cls||"c-selo"}" src="img/marcas/${id}.webp" alt="" style="background:${m.cera}">`; };

/* ---------- flavor text: vem de data/itens.json (versão especial, senão o item); a categoria é só reserva ---------- */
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
const flavorDe = (it,va)=>(va&&va.flavor) || it.flavor || FLAVOR_CAT[it.cat] || "Saiu da forja ainda quente, e já tem histórias para contar.";

/* ---------- conteúdo ---------- */
const nomeVar = (v,it)=>v.nome.replace("{base}",it.nome);
const artaDe = (it,va)=>(va&&((va.imgs&&va.imgs[it.id])||(va.img&&!/\/parte-/.test(va.img)?va.img:"")))||it.img||"";
/* caixa de destaque no canto (como o poder/resistência da carta): dano da arma ou CA da armadura */
function destaque(info){
  const d = String(info||"").match(/^(\d+d\d+(?:\s*\+\s*\d+)?|\d+)\s+(\S+)/);
  if(d) return { v:d[1], s:d[2] };
  const ca = String(info||"").match(/CA\s*([+−-]?\s*\d+)/);
  if(ca) return { v:"CA "+ca[1].replace(/\s/g,""), s:"" };
  return null;
}
const RARIDADE = { "":"Comum", aprimorada:"Aprimorada", essencia:"de Essência" };
function cartaHTML(o){
  const { it, va } = o, tipo = va?va.tipo:"", nome = va?nomeVar(va,it):it.nome, src = artaDe(it,va), dq = destaque(it.info);
  const partes = String(it.info||"").split(" · "), dado = /^(\d+d\d+|\d+)\s/.test(partes[0]), d = dado ? partes.slice(1) : partes;
  /* regras do item: "efeito" (texto completo, com a Maestria das armas); sem ele, o que sobra do info */
  const negrito = t=>esc(t).replace(/(Maestria \([^)]*\):)/g,"<b>$1</b>");
  const regras = it.efeito ? `<p class="c-props">${negrito(it.efeito)}</p>`
    : d.length&&d.join("").trim() ? `<p class="c-props">${d.map(esc).join(" · ")}</p>` : "";
  const efeito = va ? `<p class="c-efeito"><b>${esc(va.tipo==="essencia"?"Essência":"Aprimorada")}:</b> ${esc(va.efeito)}</p>` : "";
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
      <div class="cd-selos" aria-hidden="true">${Object.keys(MARCAS).map(id=>`<button type="button" data-pj="${id}" title="${esc(MARCAS[id].nome+" — "+MARCAS[id].sobre)}">${selo(id,"cd-selo")}</button>`).join("")}</div>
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
