#!/usr/bin/env node
/* Estima quanto material a aventura entrega, a partir dos encontros do Escudo do Mestre.
   Uso: node tools/simular-aventura.js [--aventura caminho.json] [--jogadores 6] [--nivel 5] [--bonus 5] [--taxa 0.5] [--saida docs/balanceamento.md]
   Premissas: o grupo derrota todas as criaturas dos encontros; tenta coletar em uma fração (--taxa) delas;
   o teste usa d20 + --bonus (sem vantagem). Partes vêm de data/partes.json. */
"use strict";
const fs=require("fs"), path=require("path"), F=require("../js/forja.js");
const raiz=path.join(__dirname,"..");
const arg=(n,d)=>{ const i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; };
const P=+arg("--jogadores",6), NIV=+arg("--nivel",5), BONUS=+arg("--bonus",5), TAXA=+arg("--taxa",0.5);
const lib=JSON.parse(fs.readFileSync(path.join(raiz,"data/liberadas.json"),"utf8"));
const aventPath=arg("--aventura",path.join(raiz,"..","..","Escudo do Mestre","data","aventuras",lib.aventura+".json"));
const saida=arg("--saida",path.join(raiz,"docs",`balanceamento-${lib.aventura}.md`));
const av=JSON.parse(fs.readFileSync(aventPath,"utf8")), partes=JSON.parse(fs.readFileSync(path.join(raiz,"data/partes.json"),"utf8"));
const B=av.bestiario;

/* quantidade de um encontro: número, "N por personagem", "A + B por personagem", faixas por nível */
function qtd(q){
  if(typeof q==="number") return q;
  const s=String(q);
  for(const m of s.matchAll(/níveis?\s*(\d)(?:\s*[-–]\s*(\d))?\s*:\s*(\d+)(\s*por personagem)?/g)){
    const a=+m[1], b=m[2]?+m[2]:a; if(NIV>=a&&NIV<=b) return +m[3]*(m[4]?P:1);
  }
  let m=s.match(/(\d+)\s*\+\s*(\d+)\s*por personagem/); if(m) return +m[1]+ +m[2]*P;
  m=s.match(/(\d+)\s*por personagem/); if(m) return +m[1]*P;
  m=s.match(/^\s*(\d+)/); return m?+m[1]:1;
}
const ordem=Object.fromEntries(av.missoes.map((m,i)=>[m.titulo,i]));
/* totais por (local, criatura); linhas com "total" substituem as demais do mesmo par (evita contar duas vezes) */
const por={};  // local -> id -> qtd
for(const [lk,l] of Object.entries(av.locais)){
  const grupos={};
  for(const e of (l.encontros||[])){
    if(!String(e.ref).startsWith("bestiario:")) continue;
    const id=e.ref.split(":")[1]; (grupos[id]=grupos[id]||[]).push(e);
  }
  for(const [id,es] of Object.entries(grupos)){
    const tot=es.find(e=>/total/i.test(String(e.qtd)));
    (por[lk]=por[lk]||{})[id]= tot?qtd(tot.qtd): es.reduce((s,e)=>s+qtd(e.qtd),0);
  }
}
const pTeste=(cd,b)=>Math.max(0,Math.min(1,(21-(cd-b))/20));
const info={};  // id -> {nome,nd,n,pc,pr,comuns,raras,ess,...}
for(const [lk,m] of Object.entries(por)) for(const [id,n] of Object.entries(m)){
  const b=B[id]; if(!b) continue; const p=partes[id]||{};
  if(p.colhivel===false) continue;
  const nd=F.parseND(b.nd), cd=F.cdColeta(nd);
  const x=info[id]=info[id]||{id,nome:b.nome.replace(/\s+—.*$/,""),nd,n:0,pc:pTeste(cd,BONUS),pr:pTeste(cd+5,BONUS),temC:!!p.c,temR:!!p.r,ess:p.e||null,locais:{}};
  x.n+=n; x.locais[lk]=(x.locais[lk]||0)+n;
}
for(const x of Object.values(info)){
  const f=F.faixaND(x.nd);
  x.abC=x.temC?f.comum/10000:0; x.abR=x.temR?f.rara/10000:0;
  x.comuns=x.temC?x.n*x.pc:0; x.raras=x.temR?x.n*x.pr:0;
  x.essencias=x.ess==="sempre"?x.n*x.pc:x.ess==="autorizar"?x.n*x.pc*0.25:0; // "autorizar": supõe 1 em cada 4 liberada
  x.abTot=x.comuns*x.abC+x.raras*x.abR;
}
const lista=Object.values(info).sort((a,b)=>b.abTot-a.abTot||b.n-a.n);
const f1=v=>v.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const f2=v=>v.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const soma=(arr,fn)=>arr.reduce((s,x)=>s+fn(x),0);

let md=`# Balanceamento de materiais — ${av.titulo}\n\n`;
md+=`Gerado por \`tools/simular-aventura.js\` em ${new Date().toISOString().slice(0,10)}. Fonte dos encontros: Escudo do Mestre (\`${path.basename(aventPath)}\`).\n\n`;
md+=`## Premissas\n\n- ${P} jogadores, nível ${NIV} (quantidades por personagem e por nível seguem o texto de cada encontro).\n- O grupo derrota todas as criaturas dos encontros e tenta coletar em **${Math.round(TAXA*100)}%** delas (as tabelas mostram o teórico em 100%; os totais mostram também o realista).\n- Teste de coleta: d20 + ${BONUS}, sem vantagem, CD = 10 + ND (fração conta como 0).\n- Parte comum abate o custo de matéria-prima conforme a faixa de ND (10% a 40%); parte rara, de 25% a 100%.\n- Essência Mágica não abate custo. Humanoides sem magia só rendem essência com autorização do Mestre; a simulação conta 1 em cada 4.\n- Locais com contagem por fórmula (ex.: "3 + 3 por personagem") usam ${P} personagens; linhas marcadas como "total" substituem as parciais do mesmo local.\n\n`;
md+=`## Por criatura (100% das criaturas coletadas)\n\n| Criatura | ND | Faixa | Qtd. | P(sucesso) | P(raro) | Comuns | Raras | Essências | Abate total* |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for(const x of lista) md+=`| ${x.nome} | ${F.rotuloND(x.nd)} | ${F.faixaND(x.nd).rotulo} | ${x.n} | ${Math.round(x.pc*100)}% | ${Math.round(x.pr*100)}% | ${x.temC?f1(x.comuns):"—"} | ${x.temR?f1(x.raras):"—"} | ${x.essencias?f1(x.essencias):"—"} | ${f2(x.abTot)} |\n`;
md+=`\n*Abate total = soma dos percentuais de abate das partes esperadas, em unidades de 100% (1,0 = custo de matéria-prima de um item totalmente coberto).\n\n`;

const locais=Object.keys(por).filter(l=>Object.keys(por[l]).some(id=>info[id])).map(l=>{
  const ids=Object.keys(por[l]).filter(id=>info[id]);
  const com=soma(ids,id=>info[id].temC?por[l][id]*info[id].pc:0), rar=soma(ids,id=>info[id].temR?por[l][id]*info[id].pr:0);
  const ess=soma(ids,id=>{const x=info[id];return x.ess==="sempre"?por[l][id]*x.pc:x.ess==="autorizar"?por[l][id]*x.pc*0.25:0;});
  const ab=soma(ids,id=>{const x=info[id];return (x.temC?por[l][id]*x.pc*x.abC:0)+(x.temR?por[l][id]*x.pr*x.abR:0);});
  const nivel=+(av.locais[l].nivel_sugerido||0)||0;
  const topo=ids.sort((a,b)=>(info[b].abC*info[b].pc+info[b].abR*info[b].pr)*por[l][b]-(info[a].abC*info[a].pc+info[a].abR*info[a].pr)*por[l][a])[0];
  return {l,nome:av.locais[l].nome,nivel,com,rar,ess,ab,topo:topo?info[topo].nome:"—"};
}).sort((a,b)=>a.nivel-b.nivel||a.nome.localeCompare(b.nome));
md+=`## Por local (100% coletado)\n\n| Local | Nível | Comuns | Raras | Essências | Abate total | Melhor fonte |\n|---|---|---|---|---|---|---|\n`;
for(const o of locais) md+=`| ${o.nome} | ${o.nivel||"—"} | ${f1(o.com)} | ${f1(o.rar)} | ${f1(o.ess)} | ${f2(o.ab)} | ${o.topo} |\n`;

const totC=soma(lista,x=>x.comuns), totR=soma(lista,x=>x.raras), totE=soma(lista,x=>x.essencias), totA=soma(lista,x=>x.abTot);
md+=`\n## Totais da aventura\n\n| | Teórico (100%) | Realista (${Math.round(TAXA*100)}%) |\n|---|---|---|\n| Partes comuns | ${f1(totC)} | ${f1(totC*TAXA)} |\n| Partes raras | ${f1(totR)} | ${f1(totR*TAXA)} |\n| Essências Mágicas | ${f1(totE)} | ${f1(totE*TAXA)} |\n| Abate total (unidades de 100%) | ${f2(totA)} | ${f2(totA*TAXA)} |\n\n`;
md+=`Dividido entre ${P} jogadores, o abate realista por personagem é de **${f2(totA*TAXA/P)}** unidades de 100%.\n\n`;

/* itens de referência: quantas partes para cobrir 100% do custo */
const ref=[["Espada Longa",15],["Cota de Malha",75],["Armadura de Talas",200],["Couraça Peitoral",400],["Placas Parcial",750],["Armadura de Placas",1500]];
md+=`## Quanto vale o abate em ouro\n\nValor em PO que cada parte abate da matéria-prima (metade do preço do item), por faixa de ND.\n\n| Item (preço) | Matéria-prima | Comum 0–2 | Rara 0–2 | Comum 3–6 | Rara 3–6 | Rara 7–12 |\n|---|---|---|---|---|---|---|\n`;
for(const [n,po] of ref){ const mp=po/2; md+=`| ${n} (${po} PO) | ${mp} PO | ${(mp*.10).toFixed(1)} | ${(mp*.25).toFixed(1)} | ${(mp*.20).toFixed(1)} | ${(mp*.50).toFixed(1)} | ${(mp*.75).toFixed(1)} |\n`; }
md+=`\n## Leituras automáticas\n\n`;
const semRara=lista.filter(x=>x.temC&&!x.temR&&x.n>=5);
const raro36=lista.filter(x=>x.temR&&x.nd>=3&&x.nd<=6);
md+=`- Criaturas numerosas que **não rendem parte rara**: ${semRara.length?semRara.map(x=>`${x.nome} (${x.n})`).join(", "):"nenhuma"}.\n`;
md+=`- Criaturas que rendem parte rara com ND 3 a 6 (abate de 50%): ${raro36.length?raro36.map(x=>`${x.nome} (${x.n})`).join(", "):"nenhuma"}. Somando as raras esperadas dessas criaturas: ${f1(soma(raro36,x=>x.raras))} no teórico.\n`;
fs.mkdirSync(path.dirname(saida),{recursive:true}); fs.writeFileSync(saida,md);
console.log(`Relatório gravado em ${saida}`);
console.log(`Totais teóricos: comuns ${f1(totC)}, raras ${f1(totR)}, essências ${f1(totE)}, abate total ${f2(totA)} (realista ${f2(totA*TAXA)}; por jogador ${f2(totA*TAXA/P)}).`);
