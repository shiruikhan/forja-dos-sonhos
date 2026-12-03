/* Liga as imagens das partes raras (img/itens/parte-<id>.webp) às receitas que exigem a parte:
   põe "img" em cada variante com exige.parte correspondente. Uso: node tools/ligar-partes.js */
const fs = require("fs"), path = require("path"), raiz = path.join(__dirname, "..");
const arq = path.join(raiz, "data/itens.json"), txt = fs.readFileSync(arq, "utf8"), d = JSON.parse(txt);
const MAPA = {
  "Espinhos da Cauda de Mantícora": "espinhos-manticora", "Asa de Mantícora": "asa-manticora",
  "Mandíbulas de Ankheg": "mandibulas-ankheg", "Glândula de Ácido de Ankheg": "glandula-acido-ankheg",
  "Núcleo de Gosma": "nucleo-gosma", "Cola de Mímico": "cola-mimico", "Núcleo de Ar": "nucleo-ar",
  "Glândula de Veneno de Aranha": "glandula-veneno-aranha", "Glândula de Veneno da Matriarca": "glandula-matriarca",
  "Glândula de Stirge": "glandula-stirge", "Glândula do Sopro Gélido": "glandula-sopro-gelido",
  "Sangue de Dragão Branco": "sangue-dragao-branco", "Coração de Gelo": "coracao-gelo",
  "Presas Glaciais": "presas-glaciais", "Olho do Senhor do Pico": "olho-pico" };
let n = 0;
for (const v of d.variantes) {
  const id = v.exige && v.exige.parte && MAPA[v.exige.parte]; if (!id) continue;
  const rel = `img/itens/parte-${id}.webp`;
  if (fs.existsSync(path.join(raiz, rel)) && v.img !== rel) { v.img = rel; n++; }
}
const eol = txt.includes("\r\n") ? "\r\n" : "\n";
fs.writeFileSync(arq, JSON.stringify(d, null, 1).replace(/\n/g, eol) + (txt.endsWith("\n") ? eol : ""));
console.log("receitas ligadas:", n);
