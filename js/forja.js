/* Regras de crafting da mesa (PHB 2024 + regras da casa).
   Módulo sem DOM: roda no navegador (window.FORJA) e no Node (tools/, testes). */
(function(root){
"use strict";

/* ---------- Moeda: tudo em peças de cobre (1 PO = 10 PP = 100 PC) ---------- */
const PC_POR_PP = 10, PC_POR_PO = 100;
function formatarMoeda(pc){
  pc = Math.max(0, Math.round(pc));
  if(pc===0) return "0 PO";
  const po = Math.floor(pc/PC_POR_PO), pp = Math.floor((pc%PC_POR_PO)/PC_POR_PP), cc = pc%PC_POR_PP;
  const out=[]; if(po) out.push(po.toLocaleString("pt-BR")+" PO"); if(pp) out.push(pp+" PP"); if(cc) out.push(cc+" PC");
  return out.join(" ");
}

/* ---------- ND ---------- */
function parseND(s){
  if(typeof s==="number") return s;
  const m = String(s||"").match(/(\d+)\s*\/\s*(\d+)|(\d+)/);
  if(!m) return 0;
  return m[1] ? (+m[1])/(+m[2]) : +m[3];
}
function rotuloND(n){ return n===0.125?"1/8":n===0.25?"1/4":n===0.5?"1/2":String(n); }

/* ---------- Abates (regra da casa), em pontos-base (10000 = 100%) ---------- */
const FAIXAS = [
  { ate: 2,        rotulo: "0 a 2",      comum: 1000, rara: 2500  },
  { ate: 6,        rotulo: "3 a 6",      comum: 2000, rara: 5000  },
  { ate: 12,       rotulo: "7 a 12",     comum: 3000, rara: 7500  },
  { ate: Infinity, rotulo: "13 ou mais", comum: 4000, rara: 10000 }
];
const ABATE_REGIAO = 500;
const QUALIDADES = [
  { id:"padrao",    nome:"Padrão",    tempo:0    },
  { id:"bom",       nome:"Bom",       tempo:2500 },
  { id:"excelente", nome:"Excelente", tempo:5000 }
];
function faixaND(nd){ return FAIXAS.find(f=>nd<=f.ate); }

/* Um material do inventário: { cat: "comum"|"rara"|"regiao"|"essencia"|"concentrada", nd }
   -> pontos-base de abate no custo (Essência não abate: tem usos situacionais). */
function abateDoMaterial(m){
  if(m.cat==="comum") return faixaND(m.nd||0).comum;
  if(m.cat==="rara")  return faixaND(m.nd||0).rara;
  if(m.cat==="regiao") return ABATE_REGIAO;
  return 0;
}

/* ---------- Fabricação ----------
   PHB 2024: matéria-prima = metade do preço (arredonda p/ baixo); tempo = preço em PO ÷ 10,
   em dias de 8 h (arredonda p/ cima, mínimo 1). Poção de Cura: 25 PO e 1 dia (regra própria).
   Casa: partes abatem o custo (soma, até 100%); a melhor qualidade abate o tempo; ajudantes dividem o tempo. */
function custoBase(item){ return item.base!=null ? item.base : item.regra==="pocao-cura" ? 25*PC_POR_PO : Math.floor(item.custo/2); }
function tempoBase(item){ return item.dias!=null ? item.dias : item.regra==="pocao-cura" ? 1 : Math.max(1, Math.ceil(item.custo/(10*PC_POR_PO))); }

function qualidadeDe(usos){
  if(usos.some(u=>u.qtd>0 && u.cat==="rara")) return QUALIDADES[2];
  if(usos.some(u=>u.qtd>0 && u.cat==="comum")) return QUALIDADES[1];
  return QUALIDADES[0];
}

/* usos: [{cat, nd, qtd}] ; ajudantes: nº de ajudantes (PHB: normalmente 1) */
function calcular(item, usos, ajudantes){
  usos = (usos||[]).filter(u=>u.qtd>0);
  ajudantes = Math.max(0, ajudantes|0);
  const base = custoBase(item), dias0 = tempoBase(item);
  const abateBp = Math.min(10000, usos.reduce((s,u)=>s+abateDoMaterial(u)*u.qtd, 0));
  const qual = qualidadeDe(usos);
  const custo = Math.floor(base*(10000-abateBp)/10000);
  const dias = Math.max(1, Math.ceil(dias0*(10000-qual.tempo)/(10000*(1+ajudantes)) - 1e-9));
  return { custoBase:base, abateBp, custoFinal:custo, tempoBase:dias0, qualidade:qual, abateTempoBp:qual.tempo, ajudantes, tempoFinal:dias };
}

/* ---------- Coleta ---------- */
const TAMANHOS = [["Miúd",0],["Minúsc",0],["Pequen",0],["Médi",0],["Grande",1],["Enorme",2],["Imens",2],["Colossal",2]];
const TEMPO_COLETA = ["10 minutos","30 minutos","1 hora"];
/* o primeiro tamanho que aparece no texto é o da criatura ("Enxame Grande de Bestas Miúdas" → Grande) */
function tamanhoDe(tipo){
  const t=String(tipo||"");
  let melhor=-1, idx=0;
  for(const [pref,i] of TAMANHOS){ const p=t.indexOf(pref); if(p>=0 && (melhor<0 || p<melhor)){ melhor=p; idx=i; } }
  return idx;
}
/* tipo da criatura -> { pericia, ferramentas, essencia } (PT-BR 2024 e termos da aventura) */
/* grupos de coleta; as ferramentas de cada grupo vêm de ferramentasInfo[id].coleta (data/itens.json) */
const GRUPOS_COLETA = ["natureza","arcana","sobrevivencia"];
function regraColeta(tipo, ferrInfo){
  const t=String(tipo||"").toLowerCase();
  const tem=(...xs)=>xs.some(x=>t.startsWith(x));
  const ferr=g=>Object.keys(ferrInfo||{}).filter(id=>((ferrInfo[id]||{}).coleta||[]).includes(g));
  if(tem("humanoide","morto-vivo")) return { pericia:"Inteligência (Arcanismo)", atributo:"INT", ferramentas:[], essencia:true };
  if(tem("planta","gosma","feérico","feerico")) return { pericia:"Inteligência (Natureza)", atributo:"INT", ferramentas:ferr("natureza") };
  if(tem("dragão","dragao","elemental","ínfero","infero","aberração","aberracao","constructo","celestial"))
    return { pericia:"Inteligência (Arcanismo)", atributo:"INT", ferramentas:ferr("arcana") };
  /* fera/besta, monstruosidade, gigante, enxame */
  return { pericia:"Sabedoria (Sobrevivência)", atributo:"SAB", ferramentas:ferr("sobrevivencia") };
}
/* ---------- Versões especiais ---------- */
/* a variante (receita aprimorada / Essência) vale para o item? por baseIds, ou por baseCat (+ trecho opcional de info) */
function varianteServe(v, it){
  return !!((v.baseIds && v.baseIds.includes(it.id)) ||
    (v.baseCat && v.baseCat===it.cat && (!v.baseInfo || (it.info||"").includes(v.baseInfo))));
}
function cdColeta(nd){ return Math.min(20, 10 + Math.floor(nd)); }
/* Teste de fabricação de quem NÃO tem proficiência (regra da casa): CD pelo preço de compra (em PC). */
function cdFabricacao(custoPC){ return custoPC<=10000 ? 10 : custoPC<=100000 ? 12 : 15; }
function resultadoColeta(total, nd){
  const cd = cdColeta(nd);
  if(total>=cd+5) return "excelente";
  if(total>=cd) return "sucesso";
  return "falha";
}

const api = { PC_POR_PO, PC_POR_PP, formatarMoeda, parseND, rotuloND, FAIXAS, ABATE_REGIAO, QUALIDADES, faixaND,
  abateDoMaterial, custoBase, tempoBase, qualidadeDe, calcular, tamanhoDe, TEMPO_COLETA, GRUPOS_COLETA, regraColeta, varianteServe, cdColeta, cdFabricacao, resultadoColeta };
if(typeof module!=="undefined" && module.exports) module.exports = api; else root.FORJA = api;
})(typeof window!=="undefined" ? window : globalThis);
