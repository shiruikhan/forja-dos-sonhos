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
t("Moeda: 1875 PC",F.formatarMoeda(1875),"18 PO 7 PP 5 PC");
console.log(falhas?`\n${falhas} falha(s).`:"\nTudo certo."); process.exit(falhas?1:0);
