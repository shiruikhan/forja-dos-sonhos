(function(){
"use strict";
const F = window.FORJA;
const VARIANTES = window.VARIANTES || [], ITENS = window.ITENS || [], CRIATURAS = window.CRIATURAS || [], FERR = window.FERRAMENTAS || {};
const $ = (s,r)=>(r||document).querySelector(s);
const BIGORNA = `<svg viewBox="0 0 32 32" width="88" height="88" aria-hidden="true"><path d="M5 11h17.5c2.2 0 4.2-1 5.5-2.6V13c0 2.6-2 4.6-4.6 4.6h-3.1l1.6 4.4H20l-1.4-4.4h-4.2l-1.4 4.4H9.6l1.6-4.4C8 17.6 5.6 15 5 11z" fill="currentColor"/><path d="M10.5 22h11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
const vazio = txt=>`<div class="empty">${BIGORNA}<p>${txt}</p></div>`;
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FERR_INFO = window.FERR_INFO || {};
const FERR_IDS = Object.keys(FERR);
const FERR_LETRA = {}, HAB_FERR = {}, LETRA_NOME = { x:"Outras ferramentas" };
FERR_IDS.forEach(id=>{ const i=FERR_INFO[id]||{}; FERR_LETRA[id]=i.letra||"?"; HAB_FERR[id]=i.atributo||""; LETRA_NOME[FERR_LETRA[id]] = FERR[id]; });
const LETRAS_OK = Object.keys(LETRA_NOME).join("");
/* letras atuais de cada parte de criatura, para atualizar materiais que já estavam na bolsa */
const U_PARTE = {};
CRIATURAS.forEach(c=>[...(c.comum||[]),...(c.rara||[])].forEach(p=>{ U_PARTE[p[0]] = p[1]||""; }));
const perfilVazio = ()=>{ const o={}; FERR_IDS.forEach(id=>{ o[id]=0; }); return o; };
const CAT_NOME = { comum:"Parte comum", rara:"Parte rara", regiao:"Material de região", essencia:"Essência Mágica", concentrada:"Essência Concentrada" };
const CAT_ORDEM = ["rara","comum","regiao","concentrada","essencia"];
const CAT_GRUPO = { rara:"Partes raras", comum:"Partes comuns", regiao:"Materiais de região", concentrada:"Essências Concentradas", essencia:"Essências Mágicas" };
const ABAS = [["forja","Forja"],["materiais","Materiais"],["coleta","Coleta"],["oficina","Oficina"]];
const TIPOS_CUSTOM = ["Besta","Monstruosidade","Gigante","Enxame","Planta","Gosma","Feérico","Dragão","Elemental","Ínfero","Aberração","Constructo","Celestial","Humanoide","Morto-vivo"];
const ND_OPCOES = [0,0.125,0.25,0.5,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30];
const MQ = window.matchMedia("(max-width:820px)");

/* ---------- persistência ---------- */
const LS = { perfil:"forja_perfil", inv:"forja_inv", reg:"forja_reg", aba:"forja_aba", rec:"forja_rec",
  pj:"forja_pj", senha:"forja_senha", sha:"forja_sha", pend:"forja_pend" };
/* sincronização das bolsas: endereço do Cloudflare Worker (vazio = só neste aparelho, como antes) */
const SYNC_URL = "https://forja-dos-sonhos-sync.shruikan.workers.dev";
const PJS = [["heskan","Heskan"],["noi","Nói"],["athens","Athens"],["lyrien","Lyrien"],["lucius","Lucius"],["fenna","Fenna"]];
const PJ_NOME = Object.fromEntries(PJS);
function ler(k,def){ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?def:v; }catch(e){ return def; } }
function gravar(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

const S = {
  aba: ler(LS.aba,"forja"), busca:"", soProf:false, soMat:false,
  sel:{ forja:null, materiais:null, coleta:null, oficina:null },
  perfil: Object.assign(perfilVazio(), ler(LS.perfil,{})),
  inv: ler(LS.inv,[]), reg: ler(LS.reg,[]), rec: ler(LS.rec,[]), varSel:null,
  pj: PJ_NOME[ler(LS.pj,"")] ? ler(LS.pj,"") : "", ver:"",
  uso:{}, ajud:0,
  col:{ res:"", c:0, r:0, aut:false, custom:{ nome:"", tipo:"Besta", nd:"1", tam:"0", comum:"", rara:"" } },
  novo:{ cat:"regiao", nome:"", nd:"1", qtd:"1" }
};
if(!ABAS.some(a=>a[0]===S.aba)) S.aba="forja";
const salvarInv = ()=>{ gravar(LS.inv,S.inv); agendarEnvio(); }, salvarReg=()=>gravar(LS.reg,S.reg), salvarPerfil=()=>gravar(LS.perfil,S.perfil), salvarRec=()=>gravar(LS.rec,S.rec);

/* ---------- inventário ---------- */
const chave = m=>`${m.cat}|${m.nome}|${m.nd==null?"":m.nd}`;
function invAdd(m,qtd){
  const k = chave(m); const ex = S.inv.find(x=>x.k===k);
  if(ex) ex.qtd += qtd; else S.inv.push({ k, cat:m.cat, nome:m.nome, nd:m.nd==null?null:m.nd, qtd, u:m.u||"" });
  salvarInv();
}
function invTirar(k,qtd){
  const m = S.inv.find(x=>x.k===k); if(!m) return;
  m.qtd -= qtd; if(m.qtd<=0) S.inv = S.inv.filter(x=>x.k!==k);
  salvarInv();
}
const invTotal = ()=>S.inv.reduce((s,m)=>s+m.qtd,0);

/* ---------- saneamento (backup restaurado e localStorage): só campos conhecidos, com o tipo certo ---------- */
const CATS = Object.keys(CAT_NOME), TIPOS_REG = ["fab","coleta","venda"];
const num = v=>{ const n = typeof v==="number"||typeof v==="string" ? +v : NaN; return isFinite(n)&&String(v).trim()!=="" ? n : null; };
const txt = v=>typeof v==="string"||typeof v==="number" ? String(v) : "";
function limparPerfil(p){
  const out = perfilVazio(); p = p&&typeof p==="object"?p:{};
  FERR_IDS.forEach(id=>{ out[id] = Math.max(0,Math.min(2,num(p[id])|0)); });
  return out;
}
function limparMat(m){
  if(!m||typeof m!=="object"||!CATS.includes(m.cat)) return null;
  const nome = txt(m.nome).trim(), qtd = Math.floor(num(m.qtd)||0);
  if(!nome||qtd<=0) return null;
  const nd = m.cat==="regiao"||m.nd==null ? null : num(m.nd);
  const u = (m.cat==="comum"||m.cat==="rara") && U_PARTE[nome]!=null ? U_PARTE[nome] : txt(m.u);
  return { cat:m.cat, nome, nd: nd!=null&&nd>=0 ? nd : null, qtd, u: u.split("").filter(l=>LETRAS_OK.includes(l)).join("") };
}
function limparInv(arr){
  const out = [];
  (Array.isArray(arr)?arr:[]).forEach(x=>{
    const m = limparMat(x); if(!m) return;
    const k = chave(m), ex = out.find(y=>y.k===k);
    if(ex) ex.qtd += m.qtd; else out.push({ k, cat:m.cat, nome:m.nome, nd:m.nd, qtd:m.qtd, u:m.u });
  });
  return out;
}
function limparReg(arr){
  const ids = new Set();
  return (Array.isArray(arr)?arr:[]).filter(r=>r&&typeof r==="object").map((r,i)=>{
    let id = txt(r.id); if(!/^[\w-]{1,40}$/.test(id) || ids.has(id)) id = "r"+Date.now()+"-"+i; ids.add(id);
    const quando = num(r.quando);
    return { id, t: TIPOS_REG.includes(r.t)?r.t:"coleta", quando: quando!=null?quando:Date.now(),
      titulo: txt(r.titulo), resumo: txt(r.resumo), detalhe: txt(r.detalhe), item: txt(r.item), var: txt(r.var), pj: txt(r.pj),
      mats: (Array.isArray(r.mats)?r.mats:[]).map(limparMat).filter(Boolean).map(m=>({nome:m.nome,cat:m.cat,nd:m.nd,qtd:m.qtd})) };
  });
}
const limparRec = a=>(Array.isArray(a)?a:[]).filter(x=>typeof x==="string");
S.perfil = limparPerfil(S.perfil); S.inv = limparInv(S.inv); S.reg = limparReg(S.reg); S.rec = limparRec(S.rec);
const elegivel = m=>m.cat==="comum"||m.cat==="rara"||m.cat==="regiao";
const abatePct = m=>F.abateDoMaterial(m)/100;
function valorVenda(m){            // NPC compra por metade: comum 5 PO × ND, rara 25 PO × ND
  if(m.cat==="comum") return Math.floor(500*(m.nd||0));
  if(m.cat==="rara") return Math.floor(2500*(m.nd||0));
  return null;
}
const ndTxt = nd=>nd==null?"—":F.rotuloND(nd);
const ndFaixaTxt = nd=>F.faixaND(nd||0).rotulo;
function descMaterial(m){
  if(m.cat==="regiao") return "Material de região · abate 5% do custo";
  if(m.cat==="essencia"||m.cat==="concentrada") return `${CAT_NOME[m.cat]}${m.nd!=null?" · ND "+ndTxt(m.nd):""} · usos situacionais`;
  return `${CAT_NOME[m.cat]} · ND ${ndTxt(m.nd)} · abate ${abatePct(m)}% do custo`;
}
const letras = u=>(u||"").split("").map(l=>LETRA_NOME[l]).filter(Boolean);
const combina = (m,ferr)=>!m.u || m.u.includes(FERR_LETRA[ferr]);
const tags = u=>letras(u).map(t=>`<span class="mini">${esc(t)}</span>`).join(" ");

/* ---------- utilitários de UI ---------- */
let toastT;
function aviso(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{t.hidden=true;},3200); }
function dataCurta(ts){ const d=new Date(ts); return d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}); }
const diasTxt = n=>`${n} dia${n===1?"":"s"}`;
const norm = s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const pctTxt = bp=>`${(bp/100).toLocaleString("pt-BR",{maximumFractionDigits:2})}%`;
const nivelFerr = id=>S.perfil[id]|0;
const ESTADOS = [["○","Sem kit"],["◐","Tenho o kit"],["●","Proficiente"]];

/* ---------- trilho ---------- */
function renderNav(){
  $("#nav").innerHTML = ABAS.map(([id,nm])=>{
    const n = id==="materiais"?invTotal(): id==="oficina"?S.reg.length : id==="coleta"?CRIATURAS.length : ITENS.length;
    return `<button type="button" data-act="aba" data-id="${id}" class="${S.aba===id?"active":""}" ${S.aba===id?'aria-current="page"':""}><span>${nm}</span><span class="n">${n}</span></button>`;
  }).join("");
  $("#ferrList").innerHTML = FERR_IDS.map(id=>{
    const n = nivelFerr(id), est=ESTADOS[n];
    return `<button type="button" class="ferr ${n===2?"prof":n===1?"tem":""}" data-act="ferr" data-id="${id}" title="${esc(FERR[id])}: ${est[1]}"><span class="ic" aria-hidden="true"><i></i><i></i></span><span>${esc(FERR[id])}</span><span class="est">${est[1]}</span></button>`;
  }).join("");
  renderSync();
  $("#contagem").innerHTML = `<b>${invTotal()}</b> ${invTotal()===1?"material":"materiais"} na bolsa`;
  $("#gFiltro").style.display = S.aba==="forja" ? "" : "none";
  $("#busca").placeholder = S.aba==="forja"?"Buscar item": S.aba==="coleta"?"Buscar criatura": S.aba==="materiais"?"Buscar material":"Buscar no registro";
  $("#fProf").checked = S.soProf; $("#fMat").checked = S.soMat;
}

/* ---------- lista ---------- */
function itensVisiveis(){
  const q = norm(S.busca);
  return ITENS.filter(it=>{
    if(q && !norm(it.nome).includes(q)) return false;
    if(S.soProf && nivelFerr(it.ferramenta)<1) return false;
    if(S.soMat && !S.inv.some(m=>elegivel(m)&&combina(m,it.ferramenta))) return false;
    return true;
  });
}
function listaForja(){
  const vis = itensVisiveis(); if(!vis.length) return `<div class="empty-list">Nenhum item encontrado.</div>`;
  const cats = []; vis.forEach(it=>{ if(!cats.includes(it.cat)) cats.push(it.cat); });
  return cats.map(cat=>{
    const arr = vis.filter(i=>i.cat===cat);
    return `<div class="grp"><div class="grp-head"><span>${esc(cat)}</span><span class="n">${arr.length}</span></div>`+
      arr.map(it=>{
        const n = nivelFerr(it.ferramenta);
        return `<div class="row ${S.sel.forja===it.id?"sel":""} ${n<1?"bloq":""}" data-act="sel" tabindex="0" role="button" data-id="${it.id}"><div class="main"><span class="nm">${esc(it.nome)}</span><span class="meta">${esc(FERR[it.ferramenta])}${n===0?" · sem o kit":n===1?" · desvantagem":""}</span></div><span class="dir">${F.formatarMoeda(it.custo)}</span></div>`;
      }).join("")+`</div>`;
  }).join("");
}
/* bolsa mostrada na aba Materiais: a minha (editável), a de outro personagem ou a do grupo (só leitura) */
const totalDe = inv=>inv.reduce((s,m)=>s+m.qtd,0);
const invDe = id=>id===S.pj ? S.inv : (Y.grupo[id] ? Y.grupo[id].inv : []);
const soLeitura = ()=>!!S.ver && S.ver!==S.pj;
function bolsaVista(){
  if(!soLeitura()) return S.inv;
  if(S.ver!=="grupo") return invDe(S.ver);
  const out = [];
  PJS.forEach(([id,nm])=>invDe(id).forEach(m=>{
    let ex = out.find(x=>x.k===m.k);
    if(!ex){ ex = Object.assign({}, m, { qtd:0, donos:[] }); out.push(ex); }
    ex.qtd += m.qtd; ex.donos.push([nm,m.qtd]);
  }));
  return out;
}
function seletorBolsa(){
  if(!syncOn()) return "";
  const meu = `Minha bolsa${S.pj?` (${PJ_NOME[S.pj]})`:" (este aparelho)"}`;
  const outros = PJS.filter(([id])=>id!==S.pj).map(([id,nm])=>`<option value="${id}" ${S.ver===id?"selected":""}>${esc(nm)}${Y.carregado?` · ${totalDe(invDe(id))}`:""}</option>`).join("");
  return `<div class="ver-bolsa"><label>Bolsa<select data-in="ver" aria-label="Bolsa mostrada"><option value="" ${soLeitura()?"":"selected"}>${esc(meu)}</option>${outros}<option value="grupo" ${S.ver==="grupo"?"selected":""}>Grupo (todos)</option></select></label></div>`;
}
function listaMateriais(){
  const q = norm(S.busca), ro = soLeitura(), inv = bolsaVista();
  let h = seletorBolsa();
  if(!ro) h += `<div class="row acao ${S.sel.materiais==="novo"?"sel":""}" data-act="sel" tabindex="0" role="button" data-id="novo"><div class="main"><span class="nm">+ Adicionar material</span><span class="meta">Partes, materiais de região ou essência</span></div></div>`;
  const vis = inv.filter(m=>!q||norm(m.nome).includes(q));
  if(!vis.length){
    const vazioTxt = !ro ? "Sua bolsa está vazia. Registre uma coleta ou adicione um material."
      : !Y.carregado ? (Y.st==="senha"?"Informe a senha da mesa para ver as outras bolsas.":"Carregando as bolsas…")
      : S.ver==="grupo" ? "As bolsas do grupo estão vazias." : `A bolsa de ${PJ_NOME[S.ver]} está vazia.`;
    return h+`<div class="empty-list">${inv.length?"Nada encontrado.":esc(vazioTxt)}</div>`;
  }
  CAT_ORDEM.forEach(cat=>{
    const arr = vis.filter(m=>m.cat===cat); if(!arr.length) return;
    h += `<div class="grp"><div class="grp-head"><span>${CAT_GRUPO[cat]}</span><span class="n">${arr.reduce((s,m)=>s+m.qtd,0)}</span></div>`+
      arr.map(m=>`<div class="row ${S.sel.materiais===m.k?"sel":""}" data-act="sel" tabindex="0" role="button" data-id="${esc(m.k)}">${marca(m)}<div class="main"><span class="nm">${esc(m.nome)}</span><span class="meta">${esc(m.donos?m.donos.map(d=>`${d[0]} ${d[1]}`).join(" · "):descMaterial(m))}</span></div><span class="qtd">${esc(m.qtd)}</span></div>`).join("")+`</div>`;
  });
  return h;
}
function listaColeta(){
  const q = norm(S.busca);
  const vis = CRIATURAS.filter(c=>!q||norm(c.nome).includes(q));
  let h = `<div class="grp-head"><span>${esc((window.AVENTURA&&window.AVENTURA.titulo)||"Criaturas")}</span><span class="n">${vis.length}</span></div>`;
  h += vis.map(c=>`<div class="row ${S.sel.coleta===c.id?"sel":""}" data-act="sel" tabindex="0" role="button" data-id="${c.id}"><div class="main"><span class="nm">${esc(c.nome)}</span><span class="meta">${esc(c.tipo)} · ND ${c.ndRotulo}</span></div><span class="dir">CD ${F.cdColeta(c.nd)}</span></div>`).join("");
  h += `<div class="row acao ${S.sel.coleta==="outra"?"sel":""}" data-act="sel" tabindex="0" role="button" data-id="outra"><div class="main"><span class="nm">Outra criatura…</span><span class="meta">Informe tipo e ND combinados com o Mestre</span></div></div>`;
  return h;
}
function listaOficina(){
  const q = norm(S.busca);
  const vis = S.reg.filter(r=>!q||norm(r.titulo).includes(q));
  if(!vis.length) return `<div class="empty-list">${S.reg.length?"Nada encontrado.":"Nenhuma fabricação registrada ainda."}</div>`;
  return vis.map(r=>`<div class="row ${S.sel.oficina===r.id?"sel":""}" data-act="sel" tabindex="0" role="button" data-id="${esc(r.id)}"><div class="main"><span class="nm">${esc(r.titulo)}</span><span class="meta">${r.t==="fab"?"Fabricação":r.t==="venda"?"Venda":"Coleta"} · ${dataCurta(r.quando)}</span></div><span class="dir">${esc(r.resumo||"")}</span></div>`).join("");
}
function renderLista(){
  $("#lista").innerHTML = ({forja:listaForja,materiais:listaMateriais,coleta:listaColeta,oficina:listaOficina})[S.aba]();
  $("#buscaLimpa").hidden = !S.busca;
}

/* ---------- detalhe: Forja (calculadora) ---------- */
/* ---------- versões especiais (receitas aprimoradas, Essência) e requisitos ---------- */
const variantesDe = it=>VARIANTES.filter(v=>F.varianteServe(v,it));
const varAtual = it=>variantesDe(it).find(v=>v.id===S.varSel)||null;
const nomeVar = (v,it)=>v.nome.replace("{base}",it.nome);
/* ---------- ilustrações ----------
   A arte vem da versão escolhida (v.img) ou do próprio item (it.img). O espaço da placa só existe quando
   alguma versão do item tem arte: assim trocar de versão não faz o cabeçalho pular. */
const GLIFO = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 11h17.5c2.2 0 4.2-1 5.5-2.6V13c0 2.6-2 4.6-4.6 4.6h-3.1l1.6 4.4H20l-1.4-4.4h-4.2l-1.4 4.4H9.6l1.6-4.4C8 17.6 5.6 15 5 11z" fill="currentColor"/><path d="M10.5 22h11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
const placa = (src,alt)=> src
  ? `<figure class="placa"><img src="${esc(src)}" alt="${esc(alt)}" width="200" height="200" decoding="async"></figure>`
  : `<figure class="placa vazia" aria-hidden="true">${GLIFO}</figure>`;
/* partes raras: a imagem vem das receitas que exigem a parte (arquivos parte-*.png) */
const IMG_PARTE = {};
VARIANTES.forEach(v=>{ if(v.exige&&v.exige.parte&&v.img&&/\/parte-/.test(v.img)) IMG_PARTE[v.exige.parte]=v.img; });
const imgMat = m=>m.cat==="rara"?(IMG_PARTE[m.nome]||""):"";
const marca = m=>{ const s=imgMat(m); return `<span class="thumb ${esc(m.cat)}">${s?`<img src="${esc(s)}" alt="" width="40" height="40" loading="lazy" decoding="async">`:`<span class="dot ${esc(m.cat)}"></span>`}</span>`; };
const acharParte = nome=>S.inv.find(m=>m.cat==="rara"&&m.nome===nome);
function acharEssencia(cat,qtd){
  const ordem = cat==="concentrada"?["concentrada"]:["essencia","concentrada"];   // a Concentrada pode ocupar o lugar de uma comum
  let falta=qtd; const out=[];
  ordem.forEach(c=>S.inv.filter(x=>x.cat===c).forEach(m=>{ if(falta<=0) return; const q=Math.min(m.qtd,falta); out.push({k:m.k,cat:m.cat,nd:m.nd,nome:m.nome,qtd:q}); falta-=q; }));
  return falta>0?null:out;
}
function requisitos(it,v){
  const out={linhas:[],gasto:[],parte:null,ok:true}, ex=(v&&v.exige)||it.exige;
  if(v&&v.tipo==="aprimorada"){ const t=S.rec.includes(v.id); out.linhas.push({ok:t,txt:"Receita"}); if(!t) out.ok=false; }
  if(!ex) return out;
  if(ex.parte){ const m=acharParte(ex.parte); out.parte=m||null; out.linhas.push({ok:!!m,txt:"Parte rara: "+ex.parte}); if(!m) out.ok=false; }
  if(ex.essencia){
    const n=ex.qtd||1, g=acharEssencia(ex.essencia,n);
    out.linhas.push({ok:!!g,txt:n+" "+(ex.essencia==="concentrada"?(n>1?"Essências Concentradas":"Essência Concentrada"):"Essência Mágica")});
    if(g) out.gasto=g; else out.ok=false;
  }
  return out;
}
/* regras do item para leitura: o "efeito" completo (com a Maestria das armas); nas armas, precedido do dano */
function regrasItem(it){
  if(!it.efeito) return it.info||"";
  const dano = String(it.info||"").split(" · ")[0];
  return /^\d+d\d+|^1 /.test(dano) ? dano+" · "+it.efeito : it.efeito;
}
function itemSel(){ return ITENS.find(i=>i.id===S.sel.forja)||null; }
function minUso(m){ const it=itemSel(); if(!it) return 0; const v=varAtual(it), p=v&&v.exige&&v.exige.parte?acharParte(v.exige.parte):null; return p&&p.k===m.k?1:0; }
const qUso = m=>Math.min(m.qtd,Math.max(S.uso[m.k]|0,minUso(m)));
function usosDaForja(){
  const usos = [];
  S.inv.filter(elegivel).forEach(m=>{
    const q = qUso(m); if(q>0) usos.push({k:m.k,cat:m.cat,nd:m.nd,qtd:q,nome:m.nome});
  });
  return usos;
}
function detalheForja(){
  const it = ITENS.find(i=>i.id===S.sel.forja);
  if(!it) return vazio("Escolha um item para calcular a fabricação.");
  const nivel = nivelFerr(it.ferramenta);
  const usos = usosDaForja(), r = F.calcular(it, usos, S.ajud);
  const mats = S.inv.filter(elegivel);
  let aviso = "";
  const cd = F.cdFabricacao(it.custo), vs = variantesDe(it), va = varAtual(it), rq = requisitos(it,va), bloqueia = nivel<1||!rq.ok;
  /* imagem de material (parte-*.png) nunca ilustra o item: o cabeçalho mostra o item (adaga é adaga, mesmo na versão de Mantícora) */
  const imgItem = v=>v?((v.imgs&&v.imgs[it.id])||(v.img&&!/\/parte-/.test(v.img)?v.img:"")):"";
  const arte = imgItem(va)||it.img||"", temArte = !!(it.img||vs.some(imgItem));
  if(nivel===0) aviso = `<div class="aviso">Você marcou que não tem ${esc(FERR[it.ferramenta])}. Para fabricar é preciso ter a ferramenta. Os números abaixo servem para planejar.</div>`;
  else if(nivel===1) aviso = `<div class="aviso">Sem proficiência você fabrica, mas no fim do trabalho faz <b>um teste de ${HAB_FERR[it.ferramenta]} com desvantagem</b> (sem bônus de proficiência) contra <b>CD ${cd}</b>. Se falhar, o tempo e a matéria-prima em dinheiro se perdem, mas as partes de criatura voltam para a bolsa.</div>`;
  const emUso = usos.reduce((s,u)=>s+u.qtd,0);
  const tempera = Math.min(100, r.abateBp/100);
  const subTempo = [r.tempoFinal!==r.tempoBase?`<s>${diasTxt(r.tempoBase)}</s>`:"", `qualidade <b>${r.qualidade.nome}</b>`, S.ajud?`${S.ajud} ajudante${S.ajud>1?"s":""}`:""].filter(Boolean).join(", ");
  return `<article class="detail">
    <div class="detail-bar"><button type="button" data-act="voltar">← Voltar</button></div>
    <header class="cabeca ${temArte?"com-arte":""}">
      <div class="cabeca-txt">
        <div class="eyebrow">${esc(it.cat)}, com <b>${esc(FERR[it.ferramenta])}</b></div>
        <h2>${esc(it.nome)}</h2>
        ${regrasItem(it)?`<p class="info">${esc(regrasItem(it))}</p>`:""}
      </div>
      ${temArte?placa(arte,va?nomeVar(va,it):it.nome):""}
    </header>
    <dl class="props">
      <dt>Preço de compra</dt><dd>${F.formatarMoeda(it.custo)}</dd>
      <dt>Matéria-prima</dt><dd>${F.formatarMoeda(r.custoBase)}</dd>
      <dt>Tempo</dt><dd>${diasTxt(r.tempoBase)}</dd>
      <dt>Proficiência</dt><dd>${["Sem kit","Não (teste com desvantagem, CD "+cd+")","Sim (sem teste)"][nivel]}</dd>
    </dl>
    ${aviso}
    ${vs.length?`<h3>Versão</h3><div class="chaves" role="group" aria-label="Versão do item"><button type="button" aria-pressed="${!va}" data-act="var" data-id="">Item comum</button>${vs.map(v=>`<button type="button" aria-pressed="${!!(va&&va.id===v.id)}" data-act="var" data-id="${v.id}">${esc(nomeVar(v,it))}</button>`).join("")}</div>`:""}
    ${va?`<p class="info efeito"><b>${esc(nomeVar(va,it))}.</b> ${esc(va.efeito)}</p>`:""}
    ${rq.linhas.length?`<h3>Requisitos</h3>${rq.linhas.map(l=>`<div class="mat-row"><div class="nome"><b>${esc(l.txt)}</b></div><span class="mini ${l.ok?"ok":"no"}">${l.ok?"tenho":"falta"}</span></div>`).join("")}${(va&&va.tipo==="aprimorada")?`<div class="acoes"><button type="button" class="detailbtn" data-act="receita" data-id="${va.id}" aria-pressed="${S.rec.includes(va.id)}">${S.rec.includes(va.id)?"Tenho a receita ✓ (tocar para desmarcar)":"Marcar que tenho a receita"}</button></div>`:""}`:""}
    <h3>Materiais da bolsa ${mats.length?`<small>${emUso?`${emUso} em uso`:"nenhum em uso"}</small>`:""}</h3>
    ${mats.length? mats.map(m=>{
        const q = qUso(m), ok = combina(m,it.ferramenta), mn = minUso(m);
        return `<div class="mat-row ${q>0?"usado":""}">${marca(m)}<div class="nome"><b>${esc(m.nome)}</b><span class="sub">${esc(descMaterial(m))}${m.u?(ok?`<span class="mini ok">combina</span>`:`<span class="mini no">confira com o Mestre</span>`):""}</span></div>
          <span class="passo"><button type="button" data-act="uso" data-k="${esc(m.k)}" data-d="-1" ${q<=mn?"disabled":""} aria-label="Usar uma a menos: ${esc(m.nome)}">−</button><span class="v" aria-live="polite">${q}</span><span class="de">/ ${m.qtd}</span><button type="button" data-act="uso" data-k="${esc(m.k)}" data-d="1" ${q>=m.qtd?"disabled":""} aria-label="Usar uma a mais: ${esc(m.nome)}">+</button></span></div>`;
      }).join("") : `<p class="nota">Você ainda não tem partes nem materiais. Registre uma coleta ou adicione um material.</p>`}
    <div class="mat-row ${S.ajud?"usado":""}"><div class="nome"><b>Ajudantes</b><span class="sub">O tempo é dividido pelo número de trabalhadores. Normalmente só 1 ajudante; mais, só se o Mestre permitir.</span></div>
      <span class="passo"><button type="button" data-act="ajud" data-d="-1" ${S.ajud<=0?"disabled":""} aria-label="Menos ajudantes">−</button><span class="v">${S.ajud}</span><button type="button" data-act="ajud" data-d="1" ${S.ajud>=3?"disabled":""} aria-label="Mais ajudantes">+</button></span></div>
    <p class="nota">Os dias não precisam ser seguidos. ${nivel>=2?"Com proficiência não há teste: cumpridos os requisitos, o item sai pronto.":"Faça o teste quando o trabalho terminar e registre o resultado."}</p>
    <div class="fim"></div>
    <section class="bigorna" aria-label="Resultado da fabricação">
      <div class="tempera" title="Abate no custo: ${pctTxt(r.abateBp)}"><i style="width:${tempera}%"></i></div>
      <div class="linhas">
        <div><span class="bg-l">Matéria-prima a pagar</span><span class="bg-v" data-golpe="custo">${F.formatarMoeda(r.custoFinal)}</span>
          <span class="bg-s">${r.abateBp>0?`<s>${F.formatarMoeda(r.custoBase)}</s>, abate de <b>${pctTxt(r.abateBp)}</b>`:`sem abate`}</span></div>
        <div><span class="bg-l">Tempo (dias de 8 h)</span><span class="bg-v" data-golpe="tempo">${diasTxt(r.tempoFinal)}</span>
          <span class="bg-s">${subTempo}</span></div>
      </div>
      <div class="acoes">
        ${nivel>=2?`<button type="button" class="detailbtn pri" data-act="fabricar" ${bloqueia?"disabled":""}>Registrar fabricação</button>`
          :`<button type="button" class="detailbtn pri" data-act="fabricar" data-ok="1" ${bloqueia?"disabled":""}>Passou no teste</button><button type="button" class="detailbtn" data-act="fabricar" data-ok="0" ${bloqueia?"disabled":""}>Falhou no teste</button>`}
        <button type="button" class="detailbtn" data-act="carta" title="Carta para entregar ao jogador (63 × 88 mm)">Imprimir carta</button>
        <button type="button" class="detailbtn sec" data-act="zerar-uso" ${usos.length||S.ajud?"":"disabled"}>Limpar seleção</button>
      </div>
    </section>
  </article>`;
}

/* ---------- detalhe: Materiais ---------- */
/* sugestões do campo Nome conforme o tipo: partes das criaturas liberadas (com o ND de origem),
   as Essências e o que já passou pela bolsa com esse tipo */
function sugestoesNovo(cat){
  const out = new Map();
  if(cat==="comum"||cat==="rara")
    CRIATURAS.forEach(c=>(c[cat]||[]).forEach(p=>{ if(!out.has(p[0])) out.set(p[0],{nome:p[0],nd:c.nd,rot:`${c.nome} · ND ${F.rotuloND(c.nd)}`}); }));
  if(cat==="essencia") out.set("Essência Mágica",{nome:"Essência Mágica",nd:null,rot:""});
  if(cat==="concentrada") out.set("Essência Concentrada",{nome:"Essência Concentrada",nd:null,rot:""});
  S.inv.filter(m=>m.cat===cat&&!out.has(m.nome)).forEach(m=>out.set(m.nome,{nome:m.nome,nd:m.nd,rot:"Já esteve na bolsa"}));
  return [...out.values()].sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));
}
const PH_NOVO = { comum:"Ex.: Carapaça de Ankheg", rara:"Ex.: Glândula de Ácido de Ankheg", regiao:"Ex.: Minério de ferro", essencia:"Essência Mágica", concentrada:"Essência Concentrada" };
function detalheMateriais(){
  if(S.sel.materiais==="novo"){
    const n=S.novo, comNd = n.cat==="comum"||n.cat==="rara"||n.cat==="essencia"||n.cat==="concentrada";
    const sugestoes = sugestoesNovo(n.cat);
    return `<article class="detail"><div class="detail-bar"><button type="button" data-act="voltar">← Voltar</button></div>
      <div class="eyebrow">Bolsa de materiais</div><h2>Adicionar material</h2>
      <p class="info">Use para o que o Mestre entregou ou o que você encontrou fora de uma coleta.</p>
      <div class="campos">
        <label>Tipo<select data-in="novo.cat">${CAT_ORDEM.map(c=>`<option value="${c}" ${n.cat===c?"selected":""}>${CAT_NOME[c]}</option>`).join("")}</select></label>
        <label>Quantidade<input type="number" min="1" max="99" value="${esc(n.qtd)}" data-in="novo.qtd" id="in-novo-qtd"></label>
        <label class="larga">Nome<input type="text" ${sugestoes.length?`list="sug"`:""} autocomplete="off" value="${esc(n.nome)}" data-in="novo.nome" id="in-novo-nome" placeholder="${esc(PH_NOVO[n.cat]||"")}">${sugestoes.length?`<datalist id="sug">${sugestoes.map(s=>`<option value="${esc(s.nome)}"${s.rot?` label="${esc(s.rot)}"`:""}></option>`).join("")}</datalist>`:""}</label>
        ${comNd?`<label>ND da criatura de origem<select data-in="novo.nd">${ND_OPCOES.map(v=>`<option value="${v}" ${String(v)===String(n.nd)?"selected":""}>${F.rotuloND(v)}</option>`).join("")}</select></label>`:""}
      </div>
      <div class="acoes"><button type="button" class="detailbtn pri" data-act="add-material" ${n.nome.trim()?"":"disabled"}>Adicionar à bolsa</button></div></article>`;
  }
  const ro = soLeitura(), m = bolsaVista().find(x=>x.k===S.sel.materiais);
  if(!m) return vazio(ro?"Escolha um material para ver os detalhes.":"Escolha um material ou adicione um novo.");
  const v = valorVenda(m);
  const dono = ro ? (m.donos ? m.donos.map(d=>`${esc(d[0])} (${d[1]})`).join(", ") : esc(PJ_NOME[S.ver])) : "";
  return `<article class="detail"><div class="detail-bar"><button type="button" data-act="voltar">← Voltar</button></div>
    <header class="cabeca ${imgMat(m)?"com-arte":""}">
      <div class="cabeca-txt">
        <div class="eyebrow">${esc(CAT_NOME[m.cat])}${ro?` · bolsa ${S.ver==="grupo"?"do grupo":"de "+esc(PJ_NOME[S.ver])}`:""}</div><h2>${esc(m.nome)}</h2>
        <div class="badges">${m.nd!=null?`<span class="badge">ND ${esc(ndTxt(m.nd))}</span>`:""}${tags(m.u)}</div>
      </div>
      ${imgMat(m)?placa(imgMat(m),m.nome):""}
    </header>
    <dl class="props">
      <dt>Quantidade</dt><dd>${m.qtd}</dd>
      ${ro?`<dt>Com</dt><dd>${dono}</dd>`:""}
      <dt>Abate no custo</dt><dd>${elegivel(m)?pctTxt(F.abateDoMaterial(m)):"Não abate"}</dd>
      <dt>Abate no tempo</dt><dd>${m.cat==="rara"?"50% (qualidade Excelente)":m.cat==="comum"?"25% (qualidade Boa)":"Não abate"}</dd>
      <dt>Venda a NPC</dt><dd>${v!=null?F.formatarMoeda(v)+" cada":"Mestre define"}</dd>
    </dl>
    ${m.cat==="essencia"||m.cat==="concentrada"?`<div class="aviso neutro">A Essência Mágica não abate custo nem tempo. Ela tem usos situacionais específicos em alguns itens; o Mestre informa quais.</div>`:""}
    ${ro?`<p class="nota">Só leitura: cada jogador altera a própria bolsa.</p>`:`<div class="acoes">
      <button type="button" class="detailbtn" data-act="mat-mais">+1</button>
      <button type="button" class="detailbtn" data-act="mat-menos">−1</button>
      <button type="button" class="detailbtn" data-act="vender" data-q="1" ${v==null?"disabled":""}>Vender 1</button>
      <button type="button" class="detailbtn" data-act="vender" data-q="${m.qtd}" ${v==null||m.qtd<2?"disabled":""}>Vender todas (${m.qtd})</button>
      <button type="button" class="detailbtn perigo" data-act="descartar">Descartar</button>
    </div>`}</article>`;
}

/* ---------- detalhe: Coleta ---------- */
function criaturaAtual(){
  if(S.sel.coleta==="outra"){
    const c=S.col.custom, reg=F.regraColeta(c.tipo, FERR_INFO), nd=+c.nd;
    return { id:"outra", nome:c.nome.trim()||"Criatura", tipo:c.tipo, nd, ndRotulo:F.rotuloND(nd), tamanho:+c.tam,
      pericia:reg.pericia, ferramentas:reg.ferramentas,
      comum:c.comum.trim()?[[c.comum.trim(),""]]:[], rara:c.rara.trim()?[[c.rara.trim(),""]]:[],
      essencia: reg.essencia?"autorizar":null, custom:true };
  }
  return CRIATURAS.find(c=>c.id===S.sel.coleta);
}
function rendimentoColeta(c, ver){
  const out = [];
  if(ver==="falha"||!ver) return out;
  if(c.comum.length) { const p=c.comum[Math.min(S.col.c,c.comum.length-1)]; out.push({cat:"comum",nome:p[0],nd:c.nd,u:p[1]}); }
  if(ver==="excelente" && c.rara.length){ const p=c.rara[Math.min(S.col.r,c.rara.length-1)]; out.push({cat:"rara",nome:p[0],nd:c.nd,u:p[1]}); }
  const temEss = c.essencia==="sempre" || (c.essencia==="autorizar" && S.col.aut);
  if(temEss){ out.push({cat:"essencia",nome:"Essência Mágica",nd:c.nd,u:""}); if(ver==="excelente") out.push({cat:"concentrada",nome:"Essência Concentrada",nd:c.nd,u:""}); }
  return out;
}
function detalheColeta(){
  const c = criaturaAtual();
  if(!c) return vazio("Escolha uma criatura para registrar a coleta.");
  const cd = F.cdColeta(c.nd), res = S.col.res===""?null:+S.col.res;
  const ver = res==null||isNaN(res) ? "" : F.resultadoColeta(res,c.nd);
  const faltaFerr = c.ferramentas.length && !c.ferramentas.some(f=>nivelFerr(f)>=1);
  const rend = rendimentoColeta(c,ver);
  const custom = c.custom ? `<div class="campos" style="margin:0 0 16px">
      <label class="larga">Nome da criatura<input type="text" value="${esc(S.col.custom.nome)}" data-in="custom.nome" id="in-cnome" placeholder="Ex.: Lobo Atroz"></label>
      <label>Tipo<select data-in="custom.tipo">${TIPOS_CUSTOM.map(t=>`<option ${S.col.custom.tipo===t?"selected":""}>${t}</option>`).join("")}</select></label>
      <label>ND<select data-in="custom.nd">${ND_OPCOES.map(v=>`<option value="${v}" ${String(v)===String(S.col.custom.nd)?"selected":""}>${F.rotuloND(v)}</option>`).join("")}</select></label>
      <label>Tamanho<select data-in="custom.tam"><option value="0" ${S.col.custom.tam==="0"?"selected":""}>Médio ou menor</option><option value="1" ${S.col.custom.tam==="1"?"selected":""}>Grande</option><option value="2" ${S.col.custom.tam==="2"?"selected":""}>Enorme ou maior</option></select></label>
      <label>Parte comum (nome)<input type="text" value="${esc(S.col.custom.comum)}" data-in="custom.comum" id="in-ccomum" placeholder="Ex.: Couro de Lobo"></label>
      <label>Parte rara (nome, opcional)<input type="text" value="${esc(S.col.custom.rara)}" data-in="custom.rara" id="in-crara"></label></div>` : "";
  const opcoesC = c.comum.length>1 ? `<h3>Parte comum</h3><div class="opcoes">${c.comum.map((p,i)=>`<label class="opcao"><input type="radio" name="pc" data-in="col.c" value="${i}" ${S.col.c===i?"checked":""}><span>${esc(p[0])}</span><span class="u">${tags(p[1])}</span></label>`).join("")}</div>` : "";
  const opcoesR = (ver==="excelente" && c.rara.length>1) ? `<h3>Parte rara</h3><div class="opcoes">${c.rara.map((p,i)=>`<label class="opcao"><input type="radio" name="pr" data-in="col.r" value="${i}" ${S.col.r===i?"checked":""}><span>${esc(p[0])}</span><span class="u">${tags(p[1])}</span></label>`).join("")}</div>` : "";
  const aut = c.essencia==="autorizar" ? `<label class="opcao"><input type="checkbox" data-in="col.aut" ${S.col.aut?"checked":""}><span>O Mestre autorizou a Essência Mágica desta criatura</span></label>` : "";
  const semRara = !c.rara.length && c.comum.length ? `<p class="nota">Esta criatura não rende parte rara.</p>` : "";
  const veredTxt = {falha:"Falha: o material se estragou e rende só restos sem valor. Não há nova tentativa nesta criatura.",sucesso:"Sucesso: você obtém uma parte comum.",excelente:"Sucesso por 5 ou mais: você obtém também uma parte rara."}[ver];
  return `<article class="detail"><div class="detail-bar"><button type="button" data-act="voltar">← Voltar</button></div>
    <div class="eyebrow">${esc(c.tipo)} · ND ${c.ndRotulo}</div><h2>${esc(c.nome)}</h2>
    ${custom}
    <dl class="props">
      <dt>Teste</dt><dd>${esc(c.pericia)}</dd>
      <dt>CD</dt><dd>${cd}</dd>
      <dt>Ferramenta</dt><dd>${c.ferramentas.length?c.ferramentas.map(f=>esc(FERR[f])).join(" ou "):"Nenhuma"}</dd>
      <dt>Tempo</dt><dd>${F.TEMPO_COLETA[c.tamanho]}</dd>
    </dl>
    ${faltaFerr?`<div class="aviso">Para coletar desta criatura você precisa de ${c.ferramentas.map(f=>esc(FERR[f])).join(" ou ")}. Marque o kit em "Minhas ferramentas".</div>`:""}
    ${c.essencia&&!c.comum.length?`<div class="aviso neutro">Criaturas deste tipo não deixam partes. Podem deixar Essência Mágica.</div>`:""}
    <h3>Resultado do teste</h3>
    <div class="campos"><label>d20 + seu bônus (total)<input type="text" inputmode="numeric" pattern="-?[0-9]*" maxlength="3" autocomplete="off" id="in-res" value="${esc(S.col.res)}" data-in="col.res" placeholder="Ex.: 17"></label></div>
    ${ver?`<div class="veredito ${ver}">${ver==="falha"?"Falha":ver==="sucesso"?"Sucesso":"Sucesso por 5 ou mais"}</div><p class="nota">${veredTxt}</p>`:`<p class="nota">CD ${cd}. Sucesso por 5 ou mais (${cd+5}+) rende também uma parte rara.</p>`}
    ${opcoesC}${opcoesR}${aut}${ver==="excelente"?semRara:""}
    ${rend.length?`<h3>Você obtém</h3>${rend.map(m=>`<div class="mat-row"><span class="dot ${m.cat}"></span><div class="nome"><b>${esc(m.nome)}</b><span class="sub">${esc(descMaterial(m))}</span></div></div>`).join("")}`:""}
    <div class="acoes"><button type="button" class="detailbtn pri" data-act="registrar-coleta" ${(!ver||ver==="falha"||faltaFerr||!rend.length)?"disabled":""}>Guardar na bolsa</button></div>
  </article>`;
}

/* ---------- detalhe: Oficina ---------- */
function detalheOficina(){
  const r = S.reg.find(x=>x.id===S.sel.oficina);
  if(!r) return vazio("As fabricações, coletas e vendas que você registrar aparecem aqui.");
  const linhas = (r.mats||[]).map(m=>`<tr><td>${esc(m.nome)}</td><td>${esc(CAT_NOME[m.cat]||"")}${m.nd!=null?" · ND "+esc(ndTxt(m.nd)):""}</td><td>${esc(m.qtd)}</td></tr>`).join("");
  return `<article class="detail"><div class="detail-bar"><button type="button" data-act="voltar">← Voltar</button></div>
    <div class="eyebrow">${r.t==="fab"?"Fabricação":r.t==="venda"?"Venda a NPC":"Coleta"} · ${dataCurta(r.quando)}</div><h2>${esc(r.titulo)}</h2>
    <p class="info">${esc(r.detalhe||"")}</p>
    ${linhas?`<h3>Materiais</h3><table class="tabela"><thead><tr><th>Material</th><th>Tipo</th><th>Qtd.</th></tr></thead><tbody>${linhas}</tbody></table>`:""}
    <div class="acoes">${cartaDoReg(r)?`<button type="button" class="detailbtn pri" data-act="carta-reg">Imprimir carta</button>`:""}<button type="button" class="detailbtn perigo" data-act="excluir-reg">Excluir registro</button></div></article>`;
}

/* ---------- carta impressa ----------
   Registros novos guardam item, versão e personagem; os antigos são achados pelo nome do título. */
function cartaDoReg(r){
  if(!r||r.t!=="fab"||/^Falha: /.test(r.titulo)) return null;
  let it = ITENS.find(i=>i.id===r.item), va = it&&r.var ? variantesDe(it).find(v=>v.id===r.var)||null : null;
  if(!it){
    it = ITENS.find(i=>i.nome===r.titulo);
    if(!it) for(const v of VARIANTES){ const b = ITENS.find(i=>F.varianteServe(v,i)&&nomeVar(v,i)===r.titulo); if(b){ it=b; va=v; break; } }
  }
  return it ? { it, va, pj:r.pj||S.pj, quando:r.quando } : null;
}

/* ---------- render ---------- */
function renderDetalhe(){
  const ativo = document.activeElement, id = ativo && ativo.id, pos = ativo && ativo.selectionStart;
  const pane = $("#detalhe"), topo = pane.scrollTop;
  const antes = {}; pane.querySelectorAll("[data-golpe]").forEach(el=>{ antes[el.dataset.golpe]=el.textContent; });
  const mesmo = pane.dataset.sel===S.aba+"|"+S.sel[S.aba];
  pane.innerHTML = ({forja:detalheForja,materiais:detalheMateriais,coleta:detalheColeta,oficina:detalheOficina})[S.aba]();
  pane.dataset.sel = S.aba+"|"+S.sel[S.aba];
  if(mesmo) pane.querySelectorAll("[data-golpe]").forEach(el=>{ if(antes[el.dataset.golpe]!=null && antes[el.dataset.golpe]!==el.textContent) el.classList.add("golpe"); });
  pane.scrollTop = topo;
  if(id){ const el = document.getElementById(id); if(el){ el.focus(); try{ if(pos!=null) el.setSelectionRange(pos,pos); }catch(e){} } }
}
function render(){ renderNav(); renderLista(); renderDetalhe(); }
function abrirDetalhe(){ if(MQ.matches) document.body.classList.add("detalhe-aberto"); }
function fecharDetalhe(){ document.body.classList.remove("detalhe-aberto"); }

/* ---------- ações ---------- */
function fabricar(ok){
  const it = itemSel(); if(!it) return;
  const nivel = nivelFerr(it.ferramenta), va = varAtual(it), rq = requisitos(it,va);
  if(nivel<1){ aviso("Para fabricar é preciso ter a ferramenta."); return; }
  if(!rq.ok){ aviso("Faltam requisitos: "+rq.linhas.filter(l=>!l.ok).map(l=>l.txt).join("; ")+"."); return; }
  const teste = nivel<2, passou = !teste || ok, nome = va?nomeVar(va,it):it.nome;
  const usos = usosDaForja(), r = F.calcular(it, usos, S.ajud);
  if(passou){ usos.forEach(u=>invTirar(u.k,u.qtd)); rq.gasto.forEach(g=>invTirar(g.k,g.qtd)); }
  const base = `${FERR[it.ferramenta]} · matéria-prima ${F.formatarMoeda(r.custoFinal)}${r.abateBp?` (abate de ${pctTxt(r.abateBp)})`:""} · ${diasTxt(r.tempoFinal)} de trabalho${S.ajud?` com ${S.ajud} ajudante${S.ajud>1?"s":""}`:""}`;
  const efeito = va?` Efeito: ${va.efeito}`:(it.exige?` Efeito: ${it.info}`:"");
  S.reg.unshift({ id:"r"+Date.now(), t:"fab", quando:Date.now(), titulo:(passou?"":"Falha: ")+nome, item:it.id, var:va?va.id:"", pj:S.pj||"",
    resumo: diasTxt(r.tempoFinal),
    detalhe: passou ? base+(teste?` · teste de ${HAB_FERR[it.ferramenta]} com desvantagem (CD ${F.cdFabricacao(it.custo)}) passou.`:".")+efeito
      : base+` · teste de ${HAB_FERR[it.ferramenta]} com desvantagem (CD ${F.cdFabricacao(it.custo)}) falhou: tempo e matéria-prima em dinheiro perdidos; as partes e a Essência voltaram para a bolsa.`,
    mats: passou ? usos.map(u=>({nome:u.nome,cat:u.cat,nd:u.nd,qtd:u.qtd})).concat(rq.gasto.map(g=>({nome:g.nome,cat:g.cat,nd:g.nd,qtd:g.qtd}))) : [] });
  salvarReg(); S.uso={}; S.ajud=0;
  aviso(passou?`${nome} registrada na Oficina. Os materiais usados saíram da bolsa.`:`Falha registrada. As partes e a Essência continuam na bolsa.`);
  render();
}
function registrarColeta(){
  const c = criaturaAtual(); if(!c) return;
  const ver = F.resultadoColeta(+S.col.res, c.nd), rend = rendimentoColeta(c,ver);
  if(!rend.length) return;
  rend.forEach(m=>invAdd(m,1));
  S.reg.unshift({ id:"r"+Date.now(), t:"coleta", quando:Date.now(), titulo:`Coleta: ${c.nome}`, resumo:rend.length+(rend.length>1?" itens":" item"),
    detalhe:`${c.pericia}, CD ${F.cdColeta(c.nd)}, resultado ${S.col.res}.`, mats: rend.map(m=>({nome:m.nome,cat:m.cat,nd:m.nd,qtd:1})) });
  salvarReg(); S.col.res=""; S.col.c=0; S.col.r=0; S.col.aut=false;
  aviso(`${rend.map(m=>m.nome).join(" e ")} guardado na bolsa.`);
  render();
}
function vender(q){
  const m = S.inv.find(x=>x.k===S.sel.materiais); if(!m) return;
  const v = valorVenda(m); if(v==null) return;
  q = Math.min(q,m.qtd);
  S.reg.unshift({ id:"r"+Date.now(), t:"venda", quando:Date.now(), titulo:`Venda: ${m.nome}`, resumo:F.formatarMoeda(v*q),
    detalhe:`${q} × ${F.formatarMoeda(v)} (metade do valor de mercado) = ${F.formatarMoeda(v*q)}.`, mats:[{nome:m.nome,cat:m.cat,nd:m.nd,qtd:q}] });
  salvarReg(); invTirar(m.k,q);
  if(!S.inv.some(x=>x.k===S.sel.materiais)) S.sel.materiais=null;
  aviso(`Vendido por ${F.formatarMoeda(v*q)}.`); render();
}
function setIn(path,val){
  const [a,b] = path.split(".");
  if(a==="ver"){ S.ver = val===S.pj ? "" : val; S.sel.materiais=null; }
  else if(a==="novo") S.novo[b]=val;
  else if(a==="custom"){ S.col.custom[b]=val; S.col.c=0; S.col.r=0; }
  else if(a==="col") S.col[b]= b==="c"||b==="r" ? (+val) : b==="aut" ? !!val : b==="res" ? String(val).replace(/[^0-9-]/g,"") : val;
}

document.addEventListener("click",e=>{
  const el = e.target.closest("[data-act]"); if(!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if(act==="aba"){ S.aba=id; gravar(LS.aba,id); S.busca=""; $("#busca").value=""; fecharDetalhe(); render(); }
  else if(act==="ferr"){ S.perfil[id]=((S.perfil[id]|0)+1)%3; salvarPerfil(); render(); }
  else if(act==="sel"){
    const focada = document.activeElement===el;
    S.sel[S.aba]=id; S.uso={}; S.varSel=null; if(S.aba==="coleta"){ S.col.res=""; S.col.c=0; S.col.r=0; S.col.aut=false; } renderLista(); renderDetalhe(); abrirDetalhe(); $("#detalhe").scrollTop=0;
    /* a lista é redesenhada: devolve o foco à linha (ou ao detalhe, no celular) para quem navega pelo teclado */
    if(focada){
      const alvo = MQ.matches ? $("#detalhe [data-act=voltar]") : [...$("#lista").querySelectorAll("[data-act=sel]")].find(x=>x.dataset.id===id);
      if(alvo) alvo.focus();
    }
  }
  else if(act==="var"){ S.varSel=id||null; S.uso={}; renderDetalhe(); }
  else if(act==="receita"){ S.rec = S.rec.includes(id)?S.rec.filter(x=>x!==id):S.rec.concat(id); salvarRec(); renderDetalhe(); }
  else if(act==="voltar"){ fecharDetalhe(); }
  else if(act==="carta"){ const it=itemSel(); if(it&&window.CARTA) window.CARTA.abrir({ it, va:varAtual(it), pj:S.pj }); }
  else if(act==="carta-reg"){ const o=cartaDoReg(S.reg.find(x=>x.id===S.sel.oficina)); if(o&&window.CARTA) window.CARTA.abrir(o); }
  else if(act==="uso"){ const m=S.inv.find(x=>x.k===el.dataset.k); if(!m) return; S.uso[m.k]=Math.max(minUso(m),Math.min(m.qtd,qUso(m)+(+el.dataset.d))); renderDetalhe(); }
  else if(act==="ajud"){ S.ajud=Math.max(0,Math.min(3,S.ajud+(+el.dataset.d))); renderDetalhe(); }
  else if(act==="zerar-uso"){ S.uso={}; S.ajud=0; renderDetalhe(); }
  else if(act==="fabricar"){ fabricar(el.dataset.ok!=="0"); }
  else if(act==="registrar-coleta"){ registrarColeta(); }
  else if(act==="add-material"){
    const n=S.novo, nome=n.nome.trim(); if(!nome) return;
    const comNd = n.cat!=="regiao";
    const m = { cat:n.cat, nome, nd: comNd?+n.nd:null, u:"" };
    const q = Math.max(1,Math.min(99,parseInt(n.qtd,10)||1));
    invAdd(m,q); S.sel.materiais=chave(m); S.novo.nome=""; S.novo.qtd="1";
    aviso(`${nome} adicionado à bolsa.`); render();
  }
  else if(act==="mat-mais"){ const m=S.inv.find(x=>x.k===S.sel.materiais); if(m){ invAdd(m,1); render(); } }
  else if(act==="mat-menos"){ const m=S.inv.find(x=>x.k===S.sel.materiais); if(m){ invTirar(m.k,1); if(!S.inv.some(x=>x.k===S.sel.materiais)) S.sel.materiais=null; render(); } }
  else if(act==="vender"){ vender(+el.dataset.q); }
  else if(act==="descartar"){ const m=S.inv.find(x=>x.k===S.sel.materiais); if(m && confirm(`Descartar ${m.qtd} × ${m.nome}?`)){ invTirar(m.k,m.qtd); S.sel.materiais=null; render(); } }
  else if(act==="excluir-reg"){ if(confirm("Excluir este registro? Os materiais não voltam para a bolsa.")){ S.reg=S.reg.filter(r=>r.id!==S.sel.oficina); salvarReg(); S.sel.oficina=null; fecharDetalhe(); render(); } }
});
/* campos: texto atualiza ao digitar; selects/radios/checkboxes ao mudar */
document.addEventListener("input",e=>{
  const el = e.target.closest("[data-in]"); if(!el || el.tagName==="SELECT" || el.type==="radio" || el.type==="checkbox") return;
  setIn(el.dataset.in, el.value);
  if(el.dataset.in==="novo.nome"||el.dataset.in==="novo.qtd"){
    const b=$("[data-act=add-material]"); if(b) b.disabled=!S.novo.nome.trim();
    if(el.dataset.in==="novo.nome"){   // escolheu uma parte conhecida: já traz o ND da criatura de origem
      const s=sugestoesNovo(S.novo.cat).find(x=>x.nome===S.novo.nome.trim());
      const sel=$("[data-in='novo.nd']");
      if(s&&s.nd!=null&&sel){ S.novo.nd=String(s.nd); sel.value=String(s.nd); }
    }
  }
  else renderDetalhe();
});
document.addEventListener("change",e=>{
  const el = e.target.closest("[data-in]"); if(!el) return;
  if(el.tagName==="SELECT"||el.type==="radio"||el.type==="checkbox"){
    setIn(el.dataset.in, el.type==="checkbox"?el.checked:el.value);
    if(el.dataset.in==="ver"){ renderLista(); fecharDetalhe(); if(soLeitura()&&!Y.carregado) puxar(); }
    renderDetalhe();
  }
});
$("#busca").addEventListener("input",e=>{ S.busca=e.target.value; renderLista(); });
$("#buscaLimpa").addEventListener("click",()=>{ S.busca=""; $("#busca").value=""; renderLista(); $("#busca").focus(); });
$("#fProf").addEventListener("change",e=>{ S.soProf=e.target.checked; renderLista(); });
$("#fMat").addEventListener("change",e=>{ S.soMat=e.target.checked; renderLista(); });
document.addEventListener("keydown",e=>{
  if(e.key==="Escape") { fecharDetalhe(); $("#mais").classList.remove("open"); return; }
  /* linhas da lista (div role=button): Enter e Espaço selecionam, como um botão */
  if((e.key==="Enter"||e.key===" ") && e.target.matches && e.target.matches("div[data-act][role=button]")){ e.preventDefault(); e.target.click(); }
});

$("#btnFerr").addEventListener("click",()=>{ const o=$("#rail").classList.toggle("abre"); $("#btnFerr").setAttribute("aria-expanded",o); });
/* menu ⋯, backup, restaurar */
$("#btnMais").addEventListener("click",e=>{ e.stopPropagation(); const a=$("#mais").classList.toggle("open"); $("#btnMais").setAttribute("aria-expanded",a); });
document.addEventListener("click",e=>{ if(!e.target.closest("#mais")&&!e.target.closest("#btnMais")) $("#mais").classList.remove("open"); });
$("#btnBackup").addEventListener("click",()=>{
  const blob = new Blob([JSON.stringify({app:"forja-dos-sonhos",versao:1,perfil:S.perfil,inv:S.inv,reg:S.reg,rec:S.rec},null,1)],{type:"application/json"});
  const a = document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download = `forja-dos-sonhos-${new Date().toISOString().slice(0,10)}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  $("#mais").classList.remove("open");
});
$("#btnRestaurar").addEventListener("click",()=>{ $("#arquivo").click(); $("#mais").classList.remove("open"); });
$("#arquivo").addEventListener("change",e=>{
  const f = e.target.files[0]; if(!f) return;
  const rd = new FileReader();
  rd.onload = ()=>{
    e.target.value="";   // permite escolher o mesmo arquivo de novo, mesmo se cancelar
    try{
      const d = JSON.parse(rd.result);
      if(!d||d.app!=="forja-dos-sonhos"||!Array.isArray(d.inv)||!Array.isArray(d.reg)) throw 0;
      if(!confirm("Substituir seus dados atuais pelos do backup?")) return;
      S.perfil = limparPerfil(d.perfil);
      S.inv = limparInv(d.inv); S.reg = limparReg(d.reg); S.rec = limparRec(d.rec); S.varSel=null;
      salvarPerfil(); salvarInv(); salvarReg(); salvarRec(); S.sel={forja:null,materiais:null,coleta:null,oficina:null}; S.uso={};
      aviso("Backup restaurado."); render();
    }catch(err){ aviso("Arquivo inválido: não parece um backup da Forja."); }
  };
  rd.readAsText(f);
});
$("#btnLimpar").addEventListener("click",()=>{
  $("#mais").classList.remove("open");
  if(!confirm(S.pj?`Apagar materiais, registro e ferramentas deste aparelho? Ele também deixa de ser o aparelho de ${PJ_NOME[S.pj]}; a bolsa salva de ${PJ_NOME[S.pj]} não é apagada.`:"Apagar materiais, registro e ferramentas deste aparelho? Faça um backup antes.")) return;
  desvincular();
  S.inv=[]; S.reg=[]; S.rec=[]; S.varSel=null; S.perfil=perfilVazio(); S.uso={}; S.ajud=0; S.sel={forja:null,materiais:null,coleta:null,oficina:null};
  salvarInv(); salvarReg(); salvarPerfil(); salvarRec(); render();
});
MQ.addEventListener && MQ.addEventListener("change",()=>{ if(!MQ.matches) fecharDetalhe(); });

/* ---------- sincronização das bolsas ----------
   Cada personagem tem um arquivo no repositório de dados; o Worker lê e grava com o token dele.
   Este aparelho guarda: o personagem (forja_pj), a senha da mesa, o sha da última versão que conhece
   (forja_sha) e se tem alterações ainda não enviadas (forja_pend). Sem personagem, a bolsa é só local. */
const Y = { st:"", hora:null, grupo:{}, carregado:false, lendo:false, enviando:false, denovo:false, rev:0, timer:null, ultimaLeitura:0 };
function syncOn(){ return !!SYNC_URL; }
const temSenha = ()=>!!ler(LS.senha,"");
const pendente = ()=>!!ler(LS.pend,false);
const assinatura = inv=>inv.map(m=>m.k+"="+m.qtd).sort().join("\n");
const mesmaBolsa = (a,b)=>assinatura(a)===assinatura(b);
const ST_TXT = {
  carregando:"Sincronizando…", enviando:"Salvando a bolsa…", pendente:"Alterações a salvar…",
  offline:"Sem conexão: as alterações ficam aqui e são salvas quando a conexão voltar.",
  senha:"Informe a senha da mesa (pergunte ao Mestre).", limite:"Muitas tentativas seguidas. Aguarde um minuto e toque para tentar de novo.", erro:"Erro ao sincronizar. Toque para tentar de novo."
};
function renderSync(){
  const g = $("#gPj"); if(!g) return;
  g.style.display = syncOn() ? "" : "none";
  if(!syncOn()) return;
  $("#pjSel").innerHTML = `<option value="" ${S.pj?"":"selected"}>Só neste aparelho</option>`+PJS.map(([id,nm])=>`<option value="${id}" ${S.pj===id?"selected":""}>${esc(nm)}</option>`).join("");
  const st = $("#syncSt");
  st.dataset.st = Y.st;
  st.textContent = Y.st==="ok" ? (S.pj?`Bolsa salva${Y.hora?" · "+Y.hora.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):""}`:"Escolha seu personagem para salvar a bolsa e abrir em outros aparelhos.")
    : (ST_TXT[Y.st] || (S.pj?"":"Escolha seu personagem para salvar a bolsa e abrir em outros aparelhos."));
  /* campo de senha na própria página (prompt() não funciona em todo lugar, como apps instalados) */
  const box = $("#senhaBox"), mostrar = Y.pedindo || Y.st==="senha";
  box.hidden = !mostrar;
  $("#senhaMsg").textContent = Y.senhaMsg || "";
}
function estado(st){ Y.st=st; if(st==="ok") Y.hora=new Date(); renderSync(); }

async function api(caminho, opts){
  /* a senha vai codificada: cabeçalho HTTP não aceita acentos de forma confiável */
  const senha = encodeURIComponent(String(ler(LS.senha,"")).normalize("NFC"));
  const r = await fetch(SYNC_URL+caminho, Object.assign({ cache:"no-store", headers:{ "Content-Type":"application/json", "X-Senha":senha } }, opts||{}));
  let d = null; try{ d = await r.json(); }catch(e){}
  if(r.status===401){ Y.senhaMsg = "Senha incorreta. Confira com o Mestre e tente de novo."; estado("senha"); }
  if(r.status===429){ Y.senhaMsg = "Muitas tentativas seguidas. Aguarde um minuto e tente de novo."; estado("limite"); }
  return { status:r.status, d };
}
function pedirSenha(){
  Y.pedindo = true; renderSync();
  const inp = $("#senhaIn"); if(inp) inp.focus();
}
async function enviarSenha(e){
  e.preventDefault();
  const inp = $("#senhaIn"), val = inp.value.trim();
  if(!val){ inp.focus(); return; }
  gravar(LS.senha, val); Y.carregado = false; Y.senhaMsg = "";
  const ok = await puxar();
  if(!ok){ if(Y.st==="senha"){ inp.select(); inp.focus(); } return; }
  inp.value = ""; Y.pedindo = false; renderSync();
  if(Y.pjDesejado){ const id = Y.pjDesejado; Y.pjDesejado = null; escolherPj(id); }
  else if(S.pj && pendente()) enviar();
}
function adotar(rem){
  S.inv = rem.inv.map(m=>Object.assign({},m));
  gravar(LS.inv,S.inv); gravar(LS.sha,rem.sha); gravar(LS.pend,false);
  if(S.sel.materiais && S.sel.materiais!=="novo" && !S.inv.some(m=>m.k===S.sel.materiais)) S.sel.materiais=null;
}
function desvincular(){
  clearTimeout(Y.timer);
  S.pj=""; S.ver=""; gravar(LS.pj,""); gravar(LS.sha,null); gravar(LS.pend,false);
}

/* lê as seis bolsas; a minha é conciliada com o que este aparelho tem */
async function puxar(){
  if(!syncOn()) return false;
  if(!temSenha()){ estado("senha"); return false; }
  if(Y.lendo) return false;
  Y.lendo = true;
  if(Y.st!=="ok" && Y.st!=="pendente") estado("carregando");
  try{
    const r = await api("/bolsas");
    if(r.status===401 || r.status===429) return false;
    if(r.status!==200 || !r.d || !r.d.bolsas){ estado("erro"); return false; }
    const antes = Y.carregado ? PJS.map(([id])=>Y.grupo[id].sha).join()+"|"+assinatura(S.inv) : null;
    PJS.forEach(([id])=>{ const b = r.d.bolsas[id]||{}; Y.grupo[id] = { inv:limparInv(b.inv), sha:b.sha||null, atualizado:b.atualizado||null }; });
    Y.carregado = true; Y.ultimaLeitura = Date.now();
    Y.lendo = false;
    if(S.pj) await conciliar(); else estado("ok");
    /* só redesenha se algo mudou: a leitura periódica não deve atrapalhar quem está digitando */
    if(antes!==PJS.map(([id])=>Y.grupo[id].sha).join()+"|"+assinatura(S.inv)) render();
    return true;
  }catch(e){ estado("offline"); return false; }
  finally{ Y.lendo = false; }
}
async function conciliar(){
  const rem = Y.grupo[S.pj], base = ler(LS.sha,null);
  if(!pendente()){ if(rem.sha!==base || !mesmaBolsa(S.inv,rem.inv)) adotar(rem); estado("ok"); return; }
  if(rem.sha===base){ await enviar(); return; }
  if(mesmaBolsa(S.inv,rem.inv)){ adotar(rem); estado("ok"); return; }
  /* a bolsa mudou em outro aparelho e este também tem alterações não salvas */
  const nm = PJ_NOME[S.pj];
  const nuvem = confirm(`A bolsa de ${nm} mudou em outro aparelho, e este aparelho tem alterações que ainda não foram salvas.\n\n`+
    `OK: ficar com a bolsa salva (${totalDe(rem.inv)} materiais) e descartar as alterações deste aparelho.\n`+
    `Cancelar: ficar com a bolsa deste aparelho (${totalDe(S.inv)} materiais); a versão salva antes continua no histórico.`);
  if(nuvem){ adotar(rem); estado("ok"); }
  else { gravar(LS.sha,rem.sha); await enviar(); }
}

function agendarEnvio(){
  if(!syncOn() || !S.pj) return;
  Y.rev++; gravar(LS.pend,true); estado("pendente");
  clearTimeout(Y.timer); Y.timer = setTimeout(enviar,1200);
}
async function enviar(){
  if(!syncOn() || !S.pj) return;
  if(!temSenha()){ estado("senha"); return; }
  if(!Y.carregado){ await puxar(); return; }        // primeiro lê, para nunca sobrescrever às cegas
  if(Y.enviando){ Y.denovo=true; return; }
  Y.enviando = true; estado("enviando");
  const rev = Y.rev, pj = S.pj, inv = S.inv.map(m=>({ cat:m.cat, nome:m.nome, nd:m.nd, qtd:m.qtd, u:m.u||"" }));
  let conflito = false;
  try{
    const r = await api("/bolsas/"+pj, { method:"PUT", body:JSON.stringify({ sha:ler(LS.sha,null), inv }) });
    if(r.status===200 && r.d && r.d.sha){
      if(pj===S.pj){ gravar(LS.sha,r.d.sha); if(rev===Y.rev) gravar(LS.pend,false); }
      Y.grupo[pj] = { inv:limparInv(inv), sha:r.d.sha, atualizado:r.d.atualizado };
      estado(pendente()?"pendente":"ok");
    }
    else if(r.status===409) conflito = true;
    else if(r.status!==401 && r.status!==429) estado("erro");
  }catch(e){ estado("offline"); }
  Y.enviando = false;
  if(conflito){ await puxar(); return; }
  if(Y.denovo || (pendente() && rev!==Y.rev && Y.st!=="offline")){ Y.denovo=false; enviar(); }
}

async function escolherPj(id){
  if(id===S.pj) return;
  if(S.pj && pendente()){ aviso(`Espere a bolsa de ${PJ_NOME[S.pj]} ser salva antes de trocar de personagem.`); renderSync(); return; }
  if(!id){
    if(!confirm(`Desvincular este aparelho de ${PJ_NOME[S.pj]}? A bolsa continua salva e volta quando você escolher o personagem de novo.`)){ renderSync(); return; }
    desvincular(); S.inv=[]; gravar(LS.inv,S.inv); S.sel.materiais=null; render(); return;
  }
  /* sem senha (ou senha recusada): guarda a escolha e continua depois que a senha for aceita */
  if(!temSenha()){ Y.pjDesejado = id; pedirSenha(); return; }
  if(!Y.carregado){
    Y.pjDesejado = id;
    if(!(await puxar())){ if(Y.st!=="senha") aviso("Não consegui ler as bolsas salvas. Confira a conexão."); renderSync(); return; }
    Y.pjDesejado = null;
  }
  const rem = Y.grupo[id], nm = PJ_NOME[id];
  /* bolsa deste aparelho que ainda não pertence a ninguém: pode virar a bolsa do personagem */
  const local = S.pj ? [] : S.inv;
  let usarLocal = false;
  if(local.length && !mesmaBolsa(local,rem.inv)){
    if(!rem.sha){
      if(!confirm(`Salvar a bolsa deste aparelho (${totalDe(local)} materiais) como a bolsa de ${nm}?`)){ renderSync(); return; }
      usarLocal = true;
    }else if(!confirm(`Já existe uma bolsa salva de ${nm} (${totalDe(rem.inv)} materiais).\n\nOK: usar a bolsa salva.\nCancelar: ver outra opção.`)){
      if(!confirm(`Substituir a bolsa salva de ${nm} pela bolsa deste aparelho (${totalDe(local)} materiais)? A versão anterior continua no histórico.`)){ renderSync(); return; }
      usarLocal = true;
    }
  }
  S.pj = id; S.ver = ""; S.sel.materiais = null; gravar(LS.pj,id);
  if(usarLocal){ gravar(LS.sha,rem.sha); Y.rev++; gravar(LS.pend,true); enviar(); }
  else { adotar(rem); estado("ok"); }
  aviso(`Este aparelho agora usa a bolsa de ${nm}.`);
  render();
}

$("#pjSel").addEventListener("change",e=>{ escolherPj(e.target.value); });
$("#syncSt").addEventListener("click",()=>{
  if(Y.st==="senha" || !temSenha()){ pedirSenha(); return; }
  if(S.pj && pendente()) enviar(); else puxar();
});
$("#senhaBox").addEventListener("submit",enviarSenha);
/* ao voltar para a aba, ao reconectar e de tempos em tempos: salva o que falta ou busca o que mudou */
function atualizar(){
  if(!syncOn() || !temSenha() || document.hidden) return;
  if(S.pj && pendente()) enviar();
  else if(Date.now()-Y.ultimaLeitura > 15000) puxar();
}
document.addEventListener("visibilitychange",atualizar);
window.addEventListener("online",atualizar);
setInterval(atualizar,90000);

render();
if(syncOn()){
  if(temSenha()) puxar();
  else if(S.pj) estado("senha");
}
})();
