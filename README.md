# Forja dos Sonhos

Calculadora de **crafting** para os jogadores da mesa, em português, no mesmo padrão visual e técnico do [Grimório D&D 2024](../grimorio). Aplica o Livro do Jogador 2024 (cap. 6, "Fabricação de Equipamentos") mais as regras da casa descritas no documento *Sistema de Crafting da Mesa*.

Funciona offline (PWA), sem servidor e sem dependências: abra `index.html` ou publique a pasta como site estático.

## O que faz
- **Forja:** 50 itens fabricáveis (Ferramentas de Ferreiro, Kit de Herbalismo e Utensílios de Cozinheiro), incluindo as Poções de Concentração. Cada item pode ter **versões especiais**: receitas aprimoradas (exigem a receita marcada e uma parte rara) e itens com Essência Mágica (gastam 1 ou 2 Essências da bolsa). Escolha materiais da bolsa e veja matéria-prima final, tempo final, abates e economia. "Registrar fabricação" gasta os materiais.
- **Materiais:** bolsa do jogador. Partes comuns e raras, materiais de região e Essência Mágica. Venda a NPC (metade do valor), descarte e adição manual.
- **Coleta:** criaturas já enfrentadas pelo grupo. Mostra perícia, ferramenta, CD (10 + ND, máx. 20) e tempo; o jogador digita o total do d20 e o app diz se foi falha, sucesso ou sucesso por 5 ou mais. "Outra criatura" cobre monstros fora da lista.
- **Oficina:** registro de fabricações, coletas e vendas.
- **Minhas ferramentas:** sem kit, só o kit ou proficiente. Regra da casa: qualquer um com o kit fabrica; sem proficiência, faz um teste final com desvantagem (CD 10/12/15 pelo preço do item). A coleta exige só a ferramenta.
- **Backup / Restaurar** em `.json` (os dados ficam no `localStorage` do aparelho).

## Regras implementadas (`js/forja.js`)
| Regra | Valor |
|---|---|
| Matéria-prima | metade do preço (PHB), arredondada para baixo em peças de cobre |
| Tempo | preço em PO ÷ 10 dias de 8 h, arredondado para cima, mínimo 1 dia |
| Poção de Cura | 25 PO e 1 dia (regra própria do PHB) |
| Abate no custo (parte comum / rara) | ND 0–2: 10% / 25%; ND 3–6: 20% / 50%; ND 7–12: 30% / 75%; ND 13+: 40% / 100% |
| Material de região | abate 5% do custo |
| Abate no tempo | só o melhor material: padrão 0%, comum 25%, rara 50% |
| Ajudantes | dividem o tempo (PHB: normalmente 1) |
| Venda a NPC | parte comum 5 PO × ND, parte rara 25 PO × ND |

Os abates de custo somam até 100%. Essência Mágica não abate: seus usos situacionais serão definidos na seção de produtos craftáveis.

## Estrutura
```
forja-dos-sonhos/
├── index.html, manifest.json, sw.js, favicon.svg, img/   PWA
├── css/style.css          paleta de oficina (ferro, latão, verdete, brasa), mesma família do Grimório
├── js/forja.js            regras (sem DOM; roda no navegador e no Node)
├── js/app.js              interface
├── data/
│   ├── itens.json         catálogo de itens (fonte da verdade)
│   ├── partes.json        partes de criatura por id do bestiário (autoria da mesa)
│   ├── liberadas.json     criaturas que o grupo já enfrentou
│   ├── itens.js           GERADO
│   └── criaturas.js       GERADO
├── tools/
│   ├── gerar-dados.js     gera data/*.js a partir dos .json e do Escudo do Mestre
│   ├── testar-regras.js   confere js/forja.js contra os exemplos do documento
│   └── simular-aventura.js estima o material que a aventura entrega
└── docs/balanceamento-dragao-espiral-gelo.md   relatório do simulador
```

## Fluxo do Mestre
1. **Liberar criaturas (sem spoiler):** só as criaturas em `data/liberadas.json` chegam ao app dos jogadores. Depois de cada sessão, acrescente os ids (os mesmos do bestiário do Escudo do Mestre) e rode `node tools/gerar-dados.js`.
2. **Novas partes:** edite `data/partes.json` (`c` comuns, `r` raras, `e` essência, `u` dica de ferramenta).
3. **Outra aventura:** troque `aventura` em `liberadas.json` e aponte o gerador com `--aventura caminho.json`.
4. **Balanceamento:** `node tools/simular-aventura.js [--jogadores 6] [--nivel 5] [--bonus 5] [--taxa 0.5]` regrava o relatório em `docs/`.
5. **Conferir regras:** `node tools/testar-regras.js`.
6. Se mudar arquivos do app, aumente a versão em `sw.js` (`CACHE`) e nos `?v=` do `index.html`.

## Ainda não está no app
- Itens de outras Ferramentas de Artesão (carpinteiro, coureiro, tecelão…).
- Itens aprimorados com receita e usos da Essência Mágica (aguardam a seção "Produtos craftáveis").

## Aviso
Projeto pessoal e não oficial, sem fins comerciais. Preços e regras de fabricação vêm do Livro do Jogador de *Dungeons & Dragons* (2024), de propriedade da Wizards of the Coast. O código é MIT (veja `LICENSE`).
