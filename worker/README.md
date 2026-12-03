# Worker de sincronização das bolsas

Fica entre a página (GitHub Pages) e o repositório **privado** `shiruikhan/forja-dos-sonhos-dados`.
O token do GitHub mora só aqui, como segredo; os jogadores digitam apenas a **senha da mesa**.

```
Página ──► Worker (Cloudflare, grátis) ──► API do GitHub ──► bolsas/<personagem>.json
```

- `GET /bolsas`: as seis bolsas, numa única consulta.
- `PUT /bolsas/<personagem>` com `{ sha, inv }`: grava um commit. Responde 409 se a bolsa mudou desde o `sha` enviado; a página então pergunta qual versão manter.
- Só aceita as origens de `ORIGENS` (em `wrangler.toml`), exige o cabeçalho `X-Senha` e valida cada material (categoria, nome, ND, quantidade). Só escreve em `bolsas/*.json`.
- Limita cada IP a 30 requisições por minuto (binding `LIMITE` em `wrangler.toml`). Passou disso, responde 429 antes de conferir a senha, o que impede testar senhas em sequência. O limite vale por IP, então a mesa inteira no mesmo Wi-Fi divide as 30; o uso normal fica bem abaixo.
- O limite só atrasa quem tenta adivinhar a senha; a proteção de verdade é a senha. Use uma frase de três ou quatro palavras (ex.: `gelo azul na forja velha`) em vez de uma palavra só.

## Publicar pela primeira vez

1. **Token do GitHub** (*Settings → Developer settings → Personal access tokens → Fine-grained tokens*):
   *Only select repositories* → `forja-dos-sonhos-dados`; *Contents* → **Read and write**. Escolha a validade.
2. Na pasta `worker/`:
   ```powershell
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put SENHA_MESA
   ```
   Os dois `secret put` pedem o valor no terminal: cole o token e digite a senha da mesa. Nenhum deles fica em arquivo.
3. O `deploy` mostra o endereço, algo como `https://forja-dos-sonhos-sync.<sua-conta>.workers.dev`.
   Coloque-o em `SYNC_URL` no começo de `js/app.js`, rode `node tools/versionar.js` e publique o site.

## Manutenção

- **Trocar a senha da mesa:** `npx wrangler secret put SENHA_MESA`. Cada aparelho pede a senha nova na próxima sincronização.
- **Token vencido:** gere outro e rode `npx wrangler secret put GITHUB_TOKEN`. A página mostra "Erro ao sincronizar" enquanto o token estiver vencido; as alterações ficam guardadas no aparelho.
- **Desfazer uma alteração:** cada salvamento é um commit em `forja-dos-sonhos-dados`. Basta reverter o commit no GitHub.
- **Outro domínio do site:** acrescente em `ORIGENS` no `wrangler.toml` e rode `npx wrangler deploy`.
- **Novo personagem:** acrescente em `PERSONAGENS` (`src/index.js`) e em `PJS` (`js/app.js`).
