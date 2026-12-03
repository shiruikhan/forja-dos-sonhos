#!/usr/bin/env node
/* Atualiza as versões de cache do app a partir do conteúdo dos arquivos (nada de número à mão):
     index.html e sw.js  ->  ?v=<hash> de cada CSS/JS
     sw.js               ->  CACHE = "forja-<hash>" (muda quando qualquer arquivo do app muda)
   Uso:  node tools/versionar.js [--conferir]
   --conferir não grava: sai com erro se alguma versão estiver desatualizada (usado no deploy). */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const raiz = path.join(__dirname, "..");

/* arquivos com ?v= no index.html e no sw.js */
const VERSIONADOS = ["css/style.css", "js/forja.js", "js/carta.js", "js/app.js", "data/itens.js", "data/criaturas.js"];
/* demais arquivos do app em cache no service worker (entram no nome do CACHE) */
const ESTATICOS = ["favicon.svg", "manifest.json", "img/icon-192.png", "img/icon-512.png", "img/icon-512-maskable.png", "img/apple-touch-icon.png",
  ...["heskan","noi","athens","lyrien","lucius","fenna"].map(id=>`img/marcas/${id}.webp`)];   /* selos dos forjadores (carta impressa) */
/* imagens dos itens (img/itens/*.png) usadas pelo app (citadas em data/itens.js; receitas não liberadas ficam de fora):
   a lista IMGS_ITENS do sw.js é reescrita aqui */
const IMGS_ITENS = (()=>{ try{
  const usadas = fs.readFileSync(path.join(raiz,"data/itens.js"),"utf8");
  return ["img/itens","img/itens/base","img/itens/var"].flatMap(d=>{
    try{ return fs.readdirSync(path.join(raiz,d)).filter(f=>/\.(png|webp)$/i.test(f)).sort().map(f=>d+"/"+f); }catch(e){ return []; }
  }).filter(p=>usadas.includes(`"${p}"`));
}catch(e){ return []; } })();

const ler = p=>fs.readFileSync(path.join(raiz,p));
/* texto com fim de linha normalizado: o hash é o mesmo no Windows (CRLF) e no deploy (LF) */
const conteudo = p=>/\.(png|jpe?g|webp|ico)$/i.test(p) ? ler(p) : Buffer.from(ler(p).toString("utf8").replace(/\r\n/g,"\n"));
const hash = (...partes)=>{ const h=crypto.createHash("sha256"); partes.forEach(x=>h.update(x)); return h.digest("hex").slice(0,8); };
const reEsc = s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

function calcular(){
  const v = {}; VERSIONADOS.forEach(p=>{ v[p]=hash(conteudo(p)); });
  let index = ler("index.html").toString("utf8");
  let sw = ler("sw.js").toString("utf8");
  for(const p of VERSIONADOS){
    index = index.replace(new RegExp(`((?:href|src)="${reEsc(p)})(?:\\?v=[^"]*)?"`,"g"), `$1?v=${v[p]}"`);
    sw = sw.replace(new RegExp(`("\\./${reEsc(p)})(?:\\?v=[^"]*)?"`,"g"), `$1?v=${v[p]}"`);
  }
  sw = sw.replace(/const IMGS_ITENS = \[[^\]]*\];/, `const IMGS_ITENS = [${IMGS_ITENS.map(p=>`"./${p}"`).join(", ")}];`);
  const cache = "forja-"+hash(index.replace(/\r\n/g,"\n"), ...VERSIONADOS.map(p=>v[p]), ...ESTATICOS.map(conteudo), ...IMGS_ITENS.map(p=>Buffer.concat([Buffer.from(p),ler(p)])));
  sw = sw.replace(/const CACHE = "[^"]*";/, `const CACHE = "${cache}";`);
  /* confere que todos os arquivos estão referenciados (evita esquecer um arquivo novo) */
  const faltam = [];
  for(const p of VERSIONADOS){ if(!index.includes(`${p}?v=${v[p]}`)) faltam.push(`index.html: ${p}`); if(!sw.includes(`./${p}?v=${v[p]}`)) faltam.push(`sw.js: ${p}`); }
  for(const p of [...ESTATICOS, ...IMGS_ITENS]) if(!sw.includes(`"./${p}"`)) faltam.push(`sw.js: ${p}`);
  if(!sw.includes(`const CACHE = "${cache}";`)) faltam.push("sw.js: const CACHE");
  return { index, sw, cache, faltam };
}

function versionar({ conferir=false }={}){
  const r = calcular();
  if(r.faltam.length){ console.error("ERRO: referências não encontradas:\n - "+r.faltam.join("\n - ")); process.exit(1); }
  const mudam = [["index.html",r.index],["sw.js",r.sw]].filter(([p,txt])=>ler(p).toString("utf8")!==txt);
  if(conferir){
    if(mudam.length){ console.error(`Versões desatualizadas em ${mudam.map(m=>m[0]).join(", ")}. Rode: node tools/versionar.js`); process.exit(1); }
    console.log(`Versões em dia (${r.cache}).`);
    return;
  }
  mudam.forEach(([p,txt])=>fs.writeFileSync(path.join(raiz,p),txt));
  console.log(mudam.length ? `Versões atualizadas em ${mudam.map(m=>m[0]).join(", ")} (${r.cache}).` : `Versões já em dia (${r.cache}).`);
}

if(require.main===module) versionar({ conferir: process.argv.includes("--conferir") });
module.exports = { versionar };
