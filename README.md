# Forja dos Sonhos

Calculadora de **crafting** para os jogadores da mesa, em português, no mesmo padrão visual e técnico do [Grimório D&D 2024](../grimorio). Aplica o Livro do Jogador 2024 mais as regras da casa descritas no documento *Sistema de Crafting da Mesa*.

Funciona offline (PWA), sem servidor e sem dependências: abra `index.html` ou publique a pasta como site estático.

## O que faz
- **Forja:** 149 itens fabricáveis, de 10 ferramentas: Ferreiro, Herbalismo, Cozinheiro, Coureiro, Alquimista, Entalhador, Joalheiro, Carpinteiro, Tecelão e Kit de Veneno (itens e preços do PHB 2024). Cada item pode ter **versões especiais**: receitas aprimoradas e itens com Essência Mágica. Escolha materiais da bolsa e veja matéria-prima final, tempo final, abates e economia. "Registrar fabricação" gasta os materiais.
- **Materiais:** bolsa do jogador. Partes comuns e raras, materiais de região, Essência Mágica e Essência Concentrada. Venda a NPC, descarte e adição manual.
- **Coleta:** criaturas já enfrentadas pelo grupo. Mostra perícia, ferramenta, CD e tempo; o jogador digita o total do d20 e o app diz se foi falha, sucesso ou sucesso por 5 ou mais. "Outra criatura" cobre monstros fora da lista.
- **Oficina:** registro de fabricações, coletas e vendas.
- **Minhas ferramentas:** sem kit, só o kit ou proficiente.
- **Personagem e bolsa sincronizada:** cada jogador escolhe o personagem (Heskan, Nói, Athens, Lyrien, Lucius, Fenna) e a bolsa fica salva no repositório privado `forja-dos-sonhos-dados`, por um Cloudflare Worker (veja `worker/README.md`). Abre igual no PC e no celular. Na aba Materiais dá para ver, só para leitura, a bolsa de outro personagem ou a do grupo inteiro. Ferramentas, receitas e a Oficina continuam só no aparelho.
- **Backup / Restaurar** em `.json` (os dados ficam no `localStorage` do aparelho; sem personagem escolhido, a bolsa também).

## Regras implementadas (`js/forja.js`)
| Regra | Valor |
|---|---|
| Matéria-prima | metade do preço, arredondada para baixo em peças de cobre |
| Tempo | preço em PO ÷ 10 dias de 8 h, arredondado para cima, mínimo 1 dia |
| Poção de Cura | 25 PO e 1 dia |
| Abate no custo (parte comum / rara) | ND 0–2: 10% / 25%; ND 3–6: 20% / 50%; ND 7–12: 30% / 75%; ND 13+: 40% / 100% |
| Material de região | abate 5% do custo |
| Abate no tempo | só o melhor material: padrão 0%, comum 25%, rara 50% |
| Ajudantes | dividem o tempo |
| Venda a NPC | parte comum 5 PO × ND, parte rara 25 PO × ND |

Os abates de custo somam até 100%. Essência Mágica não abate custo nem tempo; é gasta nas versões especiais dos itens, e a Essência Concentrada nas armas e armaduras Ungidas.

## Estrutura
```
forja-dos-sonhos/
├── index.html, manifest.json, sw.js, favicon.svg, img/   PWA
├── css/style.css          paleta de oficina (ferro, latão, verdete, brasa)
├── js/forja.js            regras (sem DOM; roda no navegador e no Node)
├── js/app.js              interface
├── data/
│   ├── itens.json         catálogo de itens
│   ├── partes.json        partes de criatura por id do bestiário
│   ├── liberadas.json     criaturas que o grupo já enfrentou
│   ├── itens.js           GERADO
│   └── criaturas.js       GERADO
├── tools/
│   ├── gerar-dados.js     gera data/*.js a partir dos .json e do Escudo do Mestre
│   ├── testar-regras.js   confere js/forja.js contra os exemplos do documento
│   ├── versionar.js       versões de cache (?v= e CACHE) pelo conteúdo dos arquivos
│   └── simular-aventura.js estima o material que a aventura entrega
├── worker/                Cloudflare Worker que salva as bolsas (não vai para o site)
└── docs/balanceamento-dragao-espiral-gelo.md   relatório do simulador
```

## Fluxo do Mestre
1. **Liberar criaturas:** só as criaturas em `data/liberadas.json` chegam ao app dos jogadores, junto com as receitas aprimoradas que usam partes delas. Depois de cada sessão, acrescente os ids (os mesmos do bestiário do Escudo do Mestre) e rode `node tools/gerar-dados.js`.
2. **Novas partes:** edite `data/partes.json` (`c` comuns, `r` raras, `e` essência, `u` dica de ferramenta).
3. **Outra aventura:** troque `aventura` em `liberadas.json` e aponte o gerador com `--aventura caminho.json`.
4. **Balanceamento:** `node tools/simular-aventura.js [--jogadores 6] [--nivel 5] [--bonus 5] [--taxa 0.5]` regrava o relatório em `docs/`.
5. **Conferir regras:** `node tools/testar-regras.js`.
6. Se mudar arquivos do app, rode `node tools/versionar.js`: ele recalcula os `?v=` do `index.html` e do `sw.js` e o `CACHE` a partir do conteúdo dos arquivos (o `gerar-dados.js` já faz isso ao gravar). O deploy recusa versões desatualizadas.

## Publicação
O workflow `.github/workflows/pages.yml` publica no GitHub Pages **só os arquivos do app** (`index.html`, `sw.js`, `manifest.json`, `favicon.svg`, `css/`, `js/`, `data/itens.js`, `data/criaturas.js`, `img/`). As fontes do Mestre (`data/*.json`, `docs/`, `tools/`) não vão para o site, para não revelar criaturas e receitas ainda não liberadas. Em *Settings → Pages*, a fonte precisa ser **GitHub Actions**. Arquivo novo no app precisa entrar na lista do workflow e no `ASSETS` do `sw.js`.

Atenção: com o repositório público, as fontes continuam legíveis no próprio GitHub (inclusive no histórico). Para escondê-las dos jogadores, o repositório precisa ser privado.

## Ainda não está no app
- Itens de outras Ferramentas de Artesão.
- Catálogo de materiais de região da aventura.

## Aviso
Projeto pessoal e não oficial, sem fins comerciais. Preços e regras de fabricação vêm do Livro do Jogador de *Dungeons & Dragons* (2024), de propriedade da Wizards of the Coast. O código é MIT (veja `LICENSE`).

## Ferramentas (data-driven)

As ferramentas vêm de `data/itens.json`: `ferramentas` (id → nome) e `ferramentasInfo` (id → `letra`, `atributo` e `coleta`). A **letra** é o código usado nas partes de `data/partes.json` (ex.: `"fl"` = Ferreiro e Coureiro; `x` = outras ferramentas, reservada). **coleta** lista os grupos de criatura dos quais o kit coleta partes: `sobrevivencia` (feras, monstruosidades, gigantes, enxames), `natureza` (plantas, gosmas, feéricos) e `arcana` (dragões, elementais, ínferos, aberrações, constructos, celestiais); lista vazia = o kit só fabrica. Para incluir um kit novo: adicione-o nos dois blocos, cadastre os itens e rode `node tools/gerar-dados.js` (ele valida letras repetidas ou desconhecidas e grupos de coleta). Toda receita aprimorada precisa servir a algum item, e a parte rara que ela exige precisa ter a letra da ferramenta de cada item base; o gerador recusa o que não bater. O app monta o trilho, o perfil e as regras de coleta a partir disso. Materiais já guardados na bolsa recebem as letras atuais da parte quando o app abre.
