# Auditoria criativa — Dragão da Espiral de Gelo (01/12/2026)

Foco: itens a criar, partes de monstro a acrescentar e loot a coletar **na reta final da campanha**. O Mestre confirmou que o grupo já enfrentou todas as criaturas liberadas e que só falta o dragão. Segundo o Escudo do Mestre, a luta final usa a ficha `cryovain-senhor-do-pico`, no telhado H20 da Fortaleza. As demais criaturas não liberadas nunca virão.

As receitas, partes e itens propostos estão em [`auditoria-criativa-patch.json`](auditoria-criativa-patch.json). Esse patch foi aplicado numa cópia do projeto, com o dragão liberado em simulação, e o `node tools/gerar-dados.js --conferir` passou sem erros: 122 itens e 39 de 48 versões especiais chegariam ao app. Nada foi aplicado em `data/`.

## 1. Diagnóstico

| Ponto | Situação hoje |
|---|---|
| Versões especiais no app | 15 de 27; mais 2 quando o dragão for liberado |
| **Receitas órfãs** | **10 de 27** dependem de partes que nunca virão: Gorthok (2), Ogro, Ramos (2), Verme da Carniça, Torre das Tempestades (3) e a Poção de Cura Dracônica. Ela pede o Sangue de Dragão Branco, que só existe na ficha do livro e não na do Senhor do Pico. |
| Partes raras na bolsa | As 10 partes raras liberadas têm só 1 receita cada, sempre de uma única ferramenta |
| Ferramentas sem receita própria | **Joalheiro** (nenhuma parte tem a letra `j`), **Kit de Veneno**, **Alquimista** (só aparecem como letra) |
| Essência | O grupo deve ter cerca de **26 Essências e 17 Concentradas** (estimativa com o simulador: as criaturas liberadas e 50% de coleta; cada sucesso por 5+ rende também uma Concentrada). Só existem 5 versões de essência e 3 poções para gastá-las. |
| Coleta do dragão | **CD 19 e uma única tentativa.** Com d20+5, sai ~35% de parte comum e ~10% de parte rara. O troféu do clímax quase nunca sai. |
| Frio da Fortaleza | O guia diz que "roupa de clima frio" passa automaticamente na salvaguarda de CON CD 10 por hora. **Esse item não existe no catálogo.** |
| Materiais de região | Não estão no app. A tabela do Escudo só cita Ferreiro, Herbalismo e Cozinheiro, e "Madeira de qualidade" serve só ao Ferreiro. |

## 2. Para a próxima sessão: fabricável já, com o que está na bolsa

Tudo abaixo usa partes ou essências que o grupo pode ter agora. Mudar as letras de uma parte existente vale na hora para quem já a guardou, porque o app reaplica as letras atuais ao abrir.

**Itens novos (catálogo)**
- **Roupas de Clima Frio** (Tecelão, 10 PO) e **Casaco de Peles** (Coureiro, 10 PO): passam automaticamente na salvaguarda contra frio extremo. Fecham a lacuna da regra do guia. O preço é da casa; o PHB 2024 não tem esse item.

**Receitas aprimoradas novas**
| Receita | Parte (da bolsa) | Ferramenta | Por que agora |
|---|---|---|---|
| Ácido de Ankheg | Glândula de Ácido de Ankheg | Alquimista | +1d4 ácido no turno seguinte e derrete o gelo do chão. O próprio Escudo lista "fogo derrete o gelo do chão" entre as respostas que funcionam na luta. |
| Óleo de Gosma Amorfa | Núcleo de Gosma | Alquimista | Vantagem para escapar de Agarrado (o Agarrar e Soltar do dragão é CD 15) |
| Roupas de Viagem do Vento Contido | Núcleo de Ar | Tecelão | Vantagem contra ser empurrado ou ficar Caído por vento (Rajada do covil, Bater Asas) |
| Tenda de Asa de Mantícora | Asa de Mantícora (letra `t` nova) | Tecelão | Conta como local aquecido para duas pessoas na viagem gelada |
| Munição de Espinho de Mantícora | Espinhos da Cauda (letra `e` nova) | Entalhador | Dobra o alcance normal contra voadores (o dragão voa 24 m) |
| Veneno Entorpecente de Aranha | Glândula de Veneno de Aranha | Kit de Veneno | Primeira receita do Kit de Veneno |
| Veneno Persistente da Matriarca | Glândula de Veneno da Matriarca | Kit de Veneno | 10 min de duração e 1d6 |
| Estrepes Adesivos de Mímico | Cola de Mímico | Ferreiro | Quem sofre dano fica com deslocamento 0 até o fim do turno |
| Kit de Curandeiro de Stirge | Glândula de Stirge | Herbalismo | Reaproveita o efeito do Kit de Seiva, que está órfão |

**Versões de Essência** (dão destino ao estoque): Cantil de Essência (Coureiro), Fogo Alquímico Persistente (Alquimista), Flechas/Virotes de Essência (Entalhador, revelam Invisível), Símbolo Sagrado Consagrado (Joalheiro, 2 essências, rerrolar contra Amedrontado), Tocha de Essência (Carpinteiro, 8 h e aquece), Corda de Essência (Tecelão), Veneno Espectral (Kit de Veneno, dano necrótico), Estacas de Ancoragem (Ferreiro) e **Poção de Cura Fortificada** (1 Concentrada, 4d4+4).

Com isso, todas as 10 ferramentas passam a ter pelo menos uma versão especial que se pode fabricar agora.

**Cuidado com o clímax:** nada disso dá resistência a frio antes da luta. O frio da *viagem* fica resolvido (roupas, tenda, tocha), mas o Sopro Gélido continua causando 45 de dano. As ajudas contra Rajada, agarrão e voo valem para um personagem por item.

## 3. O dragão: troféus e coleta

**Partes novas para `cryovain-senhor-do-pico`** (no patch):
- **Sangue de Dragão Branco** (`h`): copia a parte da ficha do livro e torna alcançável a Poção de Cura Dracônica, que já existe.
- **Presas Glaciais** (`f`): `{base} de Presa Glacial`, para armas perfurantes. Uma vez por Descanso Curto, +2d6 gélido e o alvo perde 3 m de deslocamento.
- **Olho do Senhor do Pico** (`j`): `{base} do Olho do Pico`, para foco arcano de cristal ou orbe. Dá Percepção às Cegas de 3 m por 1 minuto e visão através de neve e névoa. Vem da Percepção às Cegas e da Névoa Gélida da ficha.
- **Coração de Gelo** ganha a letra `j`: `{base} do Coração de Gelo` (foco do Joalheiro), +1d6 em magia gélida uma vez por Descanso Longo e ignora frio extremo.

Assim o Joalheiro ganha suas primeiras partes, e o dragão passa a render receitas para Ferreiro, Coureiro, Tecelão, Herbalismo e Joalheiro.

**Coleta de chefe (mecânica, exige código).** Hoje 90% das vezes o grupo mata o dragão e não leva nenhuma parte rara. Sugestão: um campo opcional `"coletas": 3` em `partes.json`, que permite a até 3 personagens diferentes fazerem o teste no mesmo cadáver.
- Em `js/app.js`: guardar quantas coletas já foram feitas por criatura.
- Em `tools/simular-aventura.js`: multiplicar as tentativas.

Com 3 tentativas a d20+5, a chance de ao menos uma parte rara sobe de 10% para ~27%; com Vantagem (ajuda), para ~47%. Alternativa sem código: o Mestre concede um troféu garantido (uma parte comum) e só a rara depende do teste.

## 4. Receitas órfãs: o que fazer

O gerador já esconde receitas de criaturas não liberadas, então elas podem **ficar arquivadas** em `itens.json` para outra aventura sem atrapalhar. Reaproveitamentos:
- **Kit de Seiva** (Ramo de Espetos): o efeito foi copiado para o Kit de Curandeiro de Stirge.
- **Poção de Cura Dracônica**: volta a ser alcançável com o Sangue de Dragão Branco no Senhor do Pico.
- **Antitoxina do Trovão, Arma Trovejante, Tendão de Ogro, Rações de Seiva, Antitoxina do Torpor, Garra de Caranguejo, Garra de Harpia, Rações de Fígado de Tubarão**: arquivar. Ogro, javali e harpia são criaturas comuns; podem voltar se aparecerem em Maldição de Strahd ou na Mina Perdida.

## 5. Loot coletável (materiais de região)

Sugestões para `materiais-regiao.json` do Escudo e para o futuro catálogo no app. Todos seguem a regra atual: 5% de abate, sem abate de tempo. Ficam de fora os locais que o grupo não visitou.

**Fortaleza da Espiral de Gelo** (Sobrevivência CD 15 na viagem, CD 10 dentro dela)
| Material | Onde | Ferramentas | Nota |
|---|---|---|---|
| Carvão de Forja Anã | H5, Forja | Ferreiro | A lareira apagada da forja de Delsendra. Boa cena para o Athens e o Wesleynardo acenderem a forja e fabricarem ali. |
| Ferraduras e ferragens velhas | H5 | Ferreiro | Ferro bom sob a ferrugem |
| Peles de troféu | H19, covil do general Kra | Coureiro | "Peles, chifres e cabeças" da decoração |
| Chifres de troféu | H19 | Entalhador | Cabos e empunhaduras |
| Hastes de coral vermelho | H19, cadeira dos elfos marinhos | Joalheiro | Vendem por 25 PO cada; usá-las na forja vale menos que vender, a não ser que o Mestre as trate como parte comum (sugestão: abate de 10%) |
| Pingentes de gelo eterno | H20, depois da luta | Cozinheiro, Alquimista | Restos da ação de covil Pingentes; "gelo conservante" com sabor de troféu |
| Escamas soltas | H20 | Ferreiro, Coureiro | Para quem errou a coleta do dragão: rende material de região em vez de parte |

**Locais já visitados** (tempo livre)
| Material | Local | Ferramentas | Fonte |
|---|---|---|---|
| Óleo de cogumelo vermelho | Gruta dos Gnomos, G1 | Alquimista | Os gnomos prensam esse óleo para lanternas e engenhocas |
| Farinha de cogumelo verde | Gruta dos Gnomos, G1/G5 | Cozinheiro | Base do "pão verde" |
| Sucata gnômica (engrenagens, metal retorcido) | Gruta dos Gnomos, G13 | Ferreiro (e Funileiro, se entrar) | "Engrenagens soltas e metal retorcido" |
| Quartzo aurífero | Mina de Ouro, paredes com veias de ouro | Joalheiro | Primeiro material de Joalheiro |
| Escória das bigornas anãs | Axeholm, A9 | Ferreiro | Duas bigornas enferrujadas na forja |
| Madeira de lei | Acampamento dos Lenhadores | Carpinteiro, Entalhador | Corrige "Madeira de qualidade", que hoje vai só para o Ferreiro |
| Seda de teia velha | Axeholm, A22 (bastião das aranhas) | Tecelão | Teias da Matriarca, sem precisar da criatura |

**Tabela de biomas do Escudo:** acrescentar as ferramentas novas aos materiais que já existem. "Madeira de qualidade" ganha Carpinteiro e Entalhador; "Cristais brutos", Joalheiro; "Lodo alquímico" e "Cristais de salitre", Alquimista; "Fungos luminosos", Kit de Veneno.

## 6. Para depois (tempo livre e próximas aventuras)
- **Novas Ferramentas de Artesão do PHB 2024**, por ordem de valor para a mesa:
  - Funileiro: lanterna, armadilha de caça, algemas, cadeado, pederneira; aproveita a sucata gnômica.
  - Calígrafo: tinta e Pergaminho de Magia; é o melhor dreno de Essência para conjuradores. Conferir no PHB custos e tempos por círculo antes de cadastrar.
  - Sapateiro: Kit de Escalada.
  - Vidreiro: frasco, ampola, luneta. A luneta rachada de H18 vale 100 PO como sucata.
- **Conversão de essência:** 3 Essências Mágicas viram 1 Concentrada, num dia de trabalho com Herbalismo ou Alquimista. A única mudança de código é uma ação na bolsa; a regra fica no app.

## 7. Como aplicar
1. Revise o patch e corte o que não quiser.
2. Copie para `data/partes.json` (as linhas de `manticora` e `cryovain-senhor-do-pico`, substituindo as letras das partes de mesmo nome) e para `data/itens.json` (os `itens` e as `variantes`).
3. Não libere o dragão antes da luta. O `"liberar"` do patch é só simulação.
4. Rode `node tools/gerar-dados.js`, que também atualiza as versões de cache.
