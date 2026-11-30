#!/usr/bin/env node
/* Confere as regras de js/forja.js contra os exemplos do documento "Sistema de Crafting da Mesa". Uso: node tools/testar-regras.js */
"use strict";
const F=require("../js/forja.js"); let falhas=0;
function t(nome,obtido,esperado){ const ok=JSON.stringify(obtido)===JSON.stringify(esperado); if(!ok) falhas++; console.log((ok?"OK    ":"FALHA ")+nome+(ok?"":`  obtido=${JSON.stringify(obtido)} esperado=${JSON.stringify(esperado)}`)); }
const it=po=>({custo:po*100});
let r=F.calcular(it(15),[{cat:"rara",nd:3,qtd:1}],0);
t("Espada Longa + rara ND 3: matéria-prima 3 PO 7 PP 5 PC",r.custoFinal,375); t("…tempo 1 dia",r.tempoFinal,1);
r=F.calcular(it(75),[{cat:"rara",nd:3,qtd:1}],0);
t("Cota de Malha + rara ND 3: base 37 PO 5 PP",r.custoBase,3750); t("…final 18 PO 7 PP 5 PC",r.custoFinal,1875); t("…tempo 4 dias",r.tempoFinal,4);
t("…com 1 ajudante: 2 dias",F.calcular(it(75),[{cat:"rara",nd:3,qtd:1}],1).tempoFinal,2);
t("Armadura de Placas sem material: 750 PO e 150 dias",[F.calcular(it(1500),[],0).custoFinal,F.calcular(it(1500),[],0).tempoFinal],[75000,150]);
t("Abate de custo limitado a 100%",F.calcular(it(75),[{cat:"rara",nd:13,qtd:3}],0).custoFinal,0);
t("Tempo nunca abaixo de 1 dia",F.calcular(it(1),[{cat:"rara",nd:3,qtd:5}],3).tempoFinal,1);
t("Poção de Cura: 25 PO e 1 dia",[F.custoBase({custo:5000,regra:"pocao-cura"}),F.tempoBase({custo:5000,regra:"pocao-cura"})],[2500,1]);
t("Faixas de ND: 1/8→0 a 2, 6→3 a 6, 9→7 a 12, 13→13 ou mais",[0.125,6,9,13].map(n=>F.faixaND(n).rotulo),["0 a 2","3 a 6","7 a 12","13 ou mais"]);
t("CD de coleta: ND 1/8→10, 3→13, 25→20",[F.cdColeta(0.125),F.cdColeta(3),F.cdColeta(25)],[10,13,20]);
t("Resultado: CD 13 → 12 falha, 13 sucesso, 18 excelente",[12,13,18].map(v=>F.resultadoColeta(v,3)),["falha","sucesso","excelente"]);
t("Qualidade: rara→Excelente, comum→Bom, só região→Padrão",[[{cat:"rara",qtd:1}],[{cat:"comum",qtd:1}],[{cat:"regiao",qtd:2}]].map(u=>F.qualidadeDe(u).nome),["Excelente","Bom","Padrão"]);
t("CD de fabricação sem proficiência: 15 PO→10, 100 PO→10, 150 PO→12, 1500 PO→15",[1500,10000,15000,150000].map(F.cdFabricacao),[10,10,12,15]);
const pc=n=>({custo:n.v*100,base:n.b*100,dias:n.d});
t("Poção de Concentração I: 75 PO e 1 dia",[F.calcular(pc({v:150,b:75,d:1}),[],0).custoFinal,F.calcular(pc({v:150,b:75,d:1}),[],0).tempoFinal],[7500,1]);
t("Poção de Concentração III: 375 PO e 4 dias",[F.calcular(pc({v:750,b:375,d:4}),[],0).custoFinal,F.calcular(pc({v:750,b:375,d:4}),[],0).tempoFinal],[37500,4]);
t("Concentração II com parte rara ND 3: 87 PO 5 PP e 1 dia",[F.calcular(pc({v:350,b:175,d:2}),[{cat:"rara",nd:3,qtd:1}],0).custoFinal,F.calcular(pc({v:350,b:175,d:2}),[{cat:"rara",nd:3,qtd:1}],0).tempoFinal],[8750,1]);
t("CD de fabricação das Concentrações (150, 350, 750 PO) = 12",[15000,35000,75000].map(F.cdFabricacao),[12,12,12]);
t("Rapieira de Espinho de Mantícora: 6 PO 2 PP 5 PC e 2 dias",[F.calcular(it(25),[{cat:"rara",nd:3,qtd:1}],0).custoFinal,F.calcular(it(25),[{cat:"rara",nd:3,qtd:1}],0).tempoFinal],[625,2]);
t("Moeda: 1875 PC",F.formatarMoeda(1875),"18 PO 7 PP 5 PC");
console.log(falhas?`\n${falhas} falha(s).`:"\nTudo certo."); process.exit(falhas?1:0);
