/* Forja dos Sonhos · sincronização das bolsas
   Cloudflare Worker entre a página (GitHub Pages) e o repositório privado de dados.
   O token do GitHub fica só aqui (segredo GITHUB_TOKEN); a página manda apenas a senha da mesa (segredo SENHA_MESA).

   GET  /bolsas            -> { bolsas: { heskan:{inv,sha,atualizado}, ... } }
   PUT  /bolsas/<pj>       <- { sha, inv }   -> { sha, atualizado }   (409 se a bolsa mudou desde o sha enviado)
   Cabeçalho obrigatório: X-Senha.
   Limite por IP (binding LIMITE, wrangler.toml): passou do limite -> 429, antes mesmo de conferir a senha,
   para que ninguém fique testando senhas em sequência. */

const PERSONAGENS = { heskan:"Heskan", noi:"Nói", athens:"Athens", lyrien:"Lyrien", lucius:"Lucius", fenna:"Fenna" };
const CATS = ["comum","rara","regiao","essencia","concentrada"];
const MAX_CORPO = 64*1024, MAX_ITENS = 400;

const json = (dados, status, cors)=>new Response(JSON.stringify(dados), { status, headers:{ "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", ...cors } });

function corsDe(req, env){
  const origem = req.headers.get("Origin") || "";
  const ok = (env.ORIGENS||"").split(",").map(s=>s.trim()).filter(Boolean);
  if(!ok.includes(origem)) return null;
  return { "Access-Control-Allow-Origin":origem, "Access-Control-Allow-Methods":"GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type, X-Senha", "Access-Control-Max-Age":"86400", "Vary":"Origin" };
}

/* a página manda a senha com encodeURIComponent (cabeçalho HTTP não carrega acentos com segurança) */
const normSenha = s=>String(s||"").trim().normalize("NFC");
async function senhaOk(req, env){
  let dada = req.headers.get("X-Senha") || "";
  try{ dada = decodeURIComponent(dada); }catch(e){}
  dada = normSenha(dada);
  const certa = normSenha(env.SENHA_MESA);
  if(!certa || !dada) return false;
  const enc = new TextEncoder();
  const [a,b] = await Promise.all([dada, certa].map(s=>crypto.subtle.digest("SHA-256", enc.encode(s))));
  return crypto.subtle.timingSafeEqual(a,b);
}

/* ---------- validação: só campos conhecidos, com tipo e tamanho certos ---------- */
function limparInv(arr){
  if(!Array.isArray(arr) || arr.length>MAX_ITENS) return null;
  const out = [];
  for(const m of arr){
    if(!m || typeof m!=="object" || !CATS.includes(m.cat)) return null;
    const nome = typeof m.nome==="string" ? m.nome.trim() : "";
    const qtd = Number(m.qtd), nd = m.nd==null ? null : Number(m.nd);
    const u = typeof m.u==="string" ? m.u : "";
    if(!nome || nome.length>80 || !Number.isInteger(qtd) || qtd<1 || qtd>9999) return null;
    if(nd!=null && (!Number.isFinite(nd) || nd<0 || nd>30)) return null;
    if(u.length>12 || !/^[a-z]*$/.test(u)) return null;
    out.push({ cat:m.cat, nome, nd, qtd, u });
  }
  return out;
}

/* ---------- GitHub ---------- */
const gh = (env, caminho, opts={})=>fetch("https://api.github.com"+caminho, { ...opts, headers:{
  "Authorization":"Bearer "+env.GITHUB_TOKEN, "Accept":"application/vnd.github+json",
  "X-GitHub-Api-Version":"2022-11-28", "User-Agent":"forja-dos-sonhos-sync", ...(opts.headers||{}) } });

const paraBase64 = txt=>{ const b=new TextEncoder().encode(txt); let s=""; for(let i=0;i<b.length;i++) s+=String.fromCharCode(b[i]); return btoa(s); };

/* lê as seis bolsas numa única consulta GraphQL (o oid do blob é o mesmo sha da API de conteúdo) */
async function lerBolsas(env){
  const [dono, repo] = env.REPO.split("/"), ramo = env.RAMO || "main";
  const campos = Object.keys(PERSONAGENS).map(id=>`${id}: object(expression: "${ramo}:bolsas/${id}.json") { ... on Blob { oid text } }`).join("\n");
  const q = `query($dono:String!,$repo:String!){ repository(owner:$dono,name:$repo){ ${campos} } }`;
  const r = await gh(env, "/graphql", { method:"POST", body:JSON.stringify({ query:q, variables:{ dono, repo } }) });
  if(!r.ok) throw new Error("github "+r.status);
  const d = await r.json();
  if(!d.data || !d.data.repository) throw new Error("github graphql");
  const bolsas = {};
  for(const id of Object.keys(PERSONAGENS)){
    const blob = d.data.repository[id];
    let doc = {};
    try{ doc = blob && blob.text ? JSON.parse(blob.text) : {}; }catch(e){}
    bolsas[id] = { inv: Array.isArray(doc.inv)?doc.inv:[], sha: blob?blob.oid:null, atualizado: doc.atualizado||null };
  }
  return bolsas;
}

async function gravarBolsa(env, pj, inv, sha){
  const atualizado = new Date().toISOString();
  const doc = { personagem:PERSONAGENS[pj], atualizado, inv };
  const total = inv.reduce((s,m)=>s+m.qtd,0);
  const corpo = { message:`${PERSONAGENS[pj]}: ${total} ${total===1?"material":"materiais"}`, content:paraBase64(JSON.stringify(doc,null,1)+"\n"), branch: env.RAMO||"main" };
  if(sha) corpo.sha = sha;
  const r = await gh(env, `/repos/${env.REPO}/contents/bolsas/${pj}.json`, { method:"PUT", body:JSON.stringify(corpo) });
  /* sha diferente do atual: 409; arquivo já existe mas veio sem sha: 422 */
  if(r.status===409 || r.status===422) return { conflito:true };
  if(!r.ok) throw new Error("github "+r.status);
  const d = await r.json();
  return { sha:d.content.sha, atualizado };
}

export default {
  async fetch(req, env){
    const cors = corsDe(req, env);
    if(!cors) return new Response("Origem não permitida", { status:403 });
    if(req.method==="OPTIONS") return new Response(null, { status:204, headers:cors });
    /* conta toda requisição (não só as erradas): se contasse só as falhas, a senha certa ainda passaria durante o bloqueio */
    if(env.LIMITE){
      const ip = req.headers.get("CF-Connecting-IP") || "sem-ip";
      const { success } = await env.LIMITE.limit({ key:ip });
      if(!success) return json({ erro:"limite" }, 429, { ...cors, "Retry-After":"60" });
    }
    if(!(await senhaOk(req, env))) return json({ erro:"senha" }, 401, cors);

    const caminho = new URL(req.url).pathname.replace(/\/+$/,"");
    try{
      if(req.method==="GET" && caminho==="/bolsas") return json({ bolsas: await lerBolsas(env) }, 200, cors);

      const m = caminho.match(/^\/bolsas\/([a-z]+)$/);
      if(req.method==="PUT" && m && PERSONAGENS[m[1]]){
        const txt = await req.text();
        if(txt.length>MAX_CORPO) return json({ erro:"grande" }, 413, cors);
        let d; try{ d = JSON.parse(txt); }catch(e){ return json({ erro:"json" }, 400, cors); }
        const inv = limparInv(d && d.inv);
        if(!inv) return json({ erro:"invalido" }, 400, cors);
        const sha = typeof d.sha==="string" && /^[0-9a-f]{40}$/.test(d.sha) ? d.sha : null;
        const r = await gravarBolsa(env, m[1], inv, sha);
        if(r.conflito) return json({ erro:"conflito" }, 409, cors);
        return json(r, 200, cors);
      }
      return json({ erro:"rota" }, 404, cors);
    }catch(e){
      return json({ erro:"github" }, 502, cors);
    }
  }
};
