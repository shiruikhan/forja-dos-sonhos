#!/usr/bin/env node
/* Gera data/itens.js e data/criaturas.js a partir das fontes da verdade:
     data/itens.json      catálogo de itens fabricáveis (PHB 2024)
     data/partes.json     partes de criatura por id do bestiário (autoria da mesa)
     data/liberadas.json  criaturas que o grupo já enfrentou (evita spoiler no app dos jogadores)
     <aventura>.json      bestiário do Escudo do Mestre (nome, tipo, ND)
   Uso:  node tools/gerar-dados.js [--aventura "caminho/para/aventura.json"] [--conferir]
   --conferir só valida e diz quais arquivos gerados mudariam, sem gravar.
   Ao gravar, roda também tools/versionar.js (versões de cache do app). */
"use strict";
const fs = require("fs"), path = require("path");
const F = require("../js/forja.js");
const raiz = path.join(__dirname, "..");
const arg = (n)=>{ const i=process.argv.indexOf(n); return i>=0 ? process.argv[i+1] : null; };
const soConferir = process.argv.includes("--conferir");
const ler = (p)=>JSON.parse(fs.readFileSync(p,"utf8"));

const itensSrc = ler(path.join(raiz,"data/itens.json"));
const partes = ler(path.join(raiz,"data/partes.json"));
const lib = ler(path.join(raiz,"data/liberadas.json"));
const aventuraPath = arg("--aventura") ||
  path.join(raiz,"..","..","Escudo do Mestre","data","aventuras",`${lib.aventura}.json`);
const aventura = ler(aventuraPath);
const bestiario = aventura.bestiario;

const erros = [];
/* variantes (receitas aprimoradas e usos de Essência) */
for(const v of (itensSrc.variantes||[])){
  if(!v.id||!v.nome||!v.exige||!v.efeito) erros.push(`variante ${v.id}: campos obrigatórios ausentes`);
  for(const b of (v.baseIds||[])) if(!itensSrc.itens.some(i=>i.id===b)) erros.push(`variante ${v.id}: item base ${b} não existe`);
  if(!v.baseIds && !v.baseCat) erros.push(`variante ${v.id}: sem baseIds nem baseCat`);
  if(!v.flavor) erros.push(`variante ${v.id}: falta "flavor" (texto de ambientação da carta)`);
  if(v.exige&&v.exige.parte&&!Object.values(partes).some(p=>(p.r||[]).some(x=>x[0]===v.exige.parte)))
    erros.push(`variante ${v.id}: parte rara "${v.exige.parte}" não existe em partes.json`);
  if(v.img && !fs.existsSync(path.join(raiz,v.img))) erros.push(`variante ${v.id}: imagem "${v.img}" não existe`);
}
/* receitas cuja parte rara vem de criatura ainda não liberada ficam fora do app (evita spoiler) */
const raraLiberada = nome=>lib.liberadas.some(id=>partes[id]&&(partes[id].r||[]).some(x=>x[0]===nome));
const variantesApp = (itensSrc.variantes||[]).filter(v=>!(v.exige&&v.exige.parte)||raraLiberada(v.exige.parte))
  /* imagem opcional (fica no cache offline via tools/versionar.js):
       "img" em data/itens.json  -> imagem compartilhada, usada por receitas que valem para vários tipos de item
                                    (mostra o material, ex. img/itens/parte-nucleo-ar.png, e não um item específico)
       senão img/itens/<id>.png   -> imagem própria, para receita de um item só */
  .map(v=>{
    /* variação por item: img/itens/var/<versão>--<item>.png (ex.: espinho-manticora--adaga.png) -> v.imgs[<item>] */
    const dv = path.join(raiz,"img/itens/var"), pre = v.id+"--";
    const imgs = {}; try{ fs.readdirSync(dv).filter(f=>f.startsWith(pre)&&/\.(png|webp)$/i.test(f)).forEach(f=>{ imgs[f.replace(/\.(png|webp)$/i,"").slice(pre.length)] = "img/itens/var/"+f; }); }catch(e){}
    if(Object.keys(imgs).length) v = {...v, imgs};
    if(v.img) return v;
    return fs.existsSync(path.join(raiz,"img/itens",v.id+".png")) ? {...v, img:`img/itens/${v.id}.png`} : v;
  });
/* ferramentas: cada uma precisa de letra única (usada em partes.json) e atributo */
const info = itensSrc.ferramentasInfo||{}; const letrasUsadas = new Set(["x"]);
for(const id of Object.keys(itensSrc.ferramentas)){
  const fi = info[id];
  if(!fi||!fi.letra||!fi.atributo){ erros.push(`ferramenta ${id}: falta letra/atributo em ferramentasInfo`); continue; }
  if(letrasUsadas.has(fi.letra)) erros.push(`ferramenta ${id}: letra "${fi.letra}" repetida (x é reservada)`); letrasUsadas.add(fi.letra);
  for(const g of (fi.coleta||[])) if(!F.GRUPOS_COLETA.includes(g)) erros.push(`ferramenta ${id}: grupo de coleta "${g}" desconhecido (use ${F.GRUPOS_COLETA.join(", ")})`);
}
for(const g of F.GRUPOS_COLETA) if(!Object.values(info).some(fi=>(fi.coleta||[]).includes(g))) erros.push(`nenhuma ferramenta coleta do grupo "${g}"`);
for(const [cid,p] of Object.entries(partes))
  for(const lista of ["c","r"]) for(const parte of (p[lista]||[]))
    for(const l of (parte[1]||"")) if(!letrasUsadas.has(l)) erros.push(`partes.json ${cid}: letra "${l}" em "${parte[0]}" não corresponde a nenhuma ferramenta`);
/* itens */
const ids = new Set();
for(const it of itensSrc.itens){
  if(!it.flavor) erros.push(`item ${it.id}: falta "flavor" (texto de ambientação da carta)`);
  if(ids.has(it.id)) erros.push("item repetido: "+it.id); ids.add(it.id);
  if(!itensSrc.ferramentas[it.ferramenta]) erros.push(`item ${it.id}: ferramenta inválida`);
  if(!(it.custo>0)) erros.push(`item ${it.id}: custo inválido`);
  if(it.exige){
    if(it.exige.parte) erros.push(`item ${it.id}: exige.parte não é suportado em item (use uma receita aprimorada)`);
    if(!["essencia","concentrada"].includes(it.exige.essencia)) erros.push(`item ${it.id}: essência "${it.exige.essencia}" inválida (essencia | concentrada)`);
    if(it.exige.qtd!=null && !(Number.isInteger(it.exige.qtd) && it.exige.qtd>=1)) erros.push(`item ${it.id}: exige.qtd deve ser inteiro ≥ 1`);
  }
}
/* variantes x itens: cada uma precisa servir a algum item, e a parte rara exigida deve combinar com a ferramenta de todos eles */
const letrasParte = nome=>{ for(const p of Object.values(partes)) for(const x of (p.r||[])) if(x[0]===nome) return x[1]||""; return null; };
for(const v of (itensSrc.variantes||[])){
  if(!["aprimorada","essencia"].includes(v.tipo)) erros.push(`variante ${v.id}: tipo "${v.tipo}" inválido (aprimorada | essencia)`);
  if(v.tipo==="aprimorada" && !(v.exige&&v.exige.parte)) erros.push(`variante ${v.id}: aprimorada sem parte rara`);
  if(v.exige&&v.exige.essencia&&!["essencia","concentrada"].includes(v.exige.essencia)) erros.push(`variante ${v.id}: essência "${v.exige.essencia}" inválida`);
  if(v.baseCat && !v.nome.includes("{base}")) erros.push(`variante ${v.id}: usa baseCat mas o nome não tem {base}`);
  const bases = itensSrc.itens.filter(it=>F.varianteServe(v,it));
  if(!bases.length){ erros.push(`variante ${v.id}: nenhum item corresponde (confira baseIds/baseCat/baseInfo)`); continue; }
  /* o app usa os requisitos da versão no lugar dos do item: um item com exige próprio não pode ter versões */
  const comExige = bases.filter(b=>b.exige);
  if(comExige.length) erros.push(`variante ${v.id}: serve a item com requisito próprio (${comExige.map(b=>b.id).join(", ")}); o requisito do item seria ignorado`);
  const u = v.exige&&v.exige.parte ? letrasParte(v.exige.parte) : null;
  if(u!=null) for(const f of new Set(bases.map(b=>b.ferramenta)))
    if(info[f]&&!u.includes(info[f].letra)) erros.push(`variante ${v.id}: parte "${v.exige.parte}" (${u||"sem letra"}) não combina com ${f} ("${info[f].letra}"), usado por ${bases.filter(b=>b.ferramenta===f).map(b=>b.id).join(", ")}`);
}
/* criaturas */
const criaturas = [];
for(const id of lib.liberadas){
  const b = bestiario[id];
  if(!b){ erros.push("liberada não existe no bestiário: "+id); continue; }
  const p = partes[id];
  if(!p){ erros.push("sem partes definidas: "+id); continue; }
  if(p.colhivel===false){ erros.push("liberada mas marcada como não colhível: "+id); continue; }
  const nd = F.parseND(b.nd);
  const reg = F.regraColeta(b.tipo_alinhamento, info);
  const tipo = b.tipo_alinhamento.replace(/\s+—.*$/,"").replace(/,\s[^,]*$/,"");
  if(!p.c && !p.e) erros.push("criatura sem nenhum material: "+id);
  criaturas.push({
    id, nome: b.nome.replace(/\s+—.*$/,""), nd, ndRotulo: F.rotuloND(nd), tipo,
    tamanho: F.tamanhoDe(b.tipo_alinhamento), pericia: reg.pericia, ferramentas: reg.ferramentas,
    comum: p.c || [], rara: p.r || [], essencia: p.e || null
  });
}
criaturas.sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));

if(erros.length){ console.error("ERROS:\n - "+erros.join("\n - ")); process.exit(1); }
const cab = "/* GERADO por tools/gerar-dados.js — não edite à mão. Fonte: data/*.json */\n";
/* imagem do item base (opcional): img/itens/base/<id>.webp */
const itensApp = itensSrc.itens.map(it=>fs.existsSync(path.join(raiz,"img/itens/base",it.id+".webp")) ? {...it, img:`img/itens/base/${it.id}.webp`} : it);
const outItens = cab+"window.FERRAMENTAS = "+JSON.stringify(itensSrc.ferramentas)+";\nwindow.FERR_INFO = "+JSON.stringify(info)+";\nwindow.ITENS = "+JSON.stringify(itensApp)+";\nwindow.VARIANTES = "+JSON.stringify(variantesApp)+";\n";
const outCri = cab+"window.AVENTURA = "+JSON.stringify({id:aventura.id,titulo:aventura.titulo})+";\nwindow.CRIATURAS = "+JSON.stringify(criaturas)+";\n";
if(soConferir){
  const lerOu = p=>{ try{ return fs.readFileSync(p,"utf8"); }catch(e){ return null; } };
  const mudam = [["data/itens.js",outItens],["data/criaturas.js",outCri]].filter(([p,txt])=>lerOu(path.join(raiz,p))!==txt).map(([p])=>p);
  console.log(`OK (sem gravar): ${itensSrc.itens.length} itens, ${variantesApp.length} de ${(itensSrc.variantes||[]).length} versões especiais, ${criaturas.length} criaturas liberadas de ${Object.keys(bestiario).length} no bestiário.`);
  console.log(mudam.length ? `Mudariam: ${mudam.join(", ")} (rode sem --conferir para gravar).` : "Nada mudaria: data/*.js já estão atualizados.");
} else {
  fs.writeFileSync(path.join(raiz,"data/itens.js"), outItens);
  fs.writeFileSync(path.join(raiz,"data/criaturas.js"), outCri);
  console.log(`Gerado: ${itensSrc.itens.length} itens, ${variantesApp.length} de ${(itensSrc.variantes||[]).length} versões especiais, ${criaturas.length} criaturas liberadas (${aventura.titulo}).`);
  require("./versionar.js").versionar();
}
/* aviso: criaturas do bestiário sem entrada em partes.json */
const sem = Object.keys(bestiario).filter(k=>!partes[k]);
if(sem.length) console.warn("Aviso: sem partes definidas para:", sem.join(", "));
