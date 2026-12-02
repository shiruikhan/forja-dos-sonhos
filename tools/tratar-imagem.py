#!/usr/bin/env python3
"""Trata uma imagem crua do ComfyUI para o app: remove o fundo liso/escuro (a partir das bordas),
recorta no objeto, centraliza em 256x256 com margem e salva PNG com transparência.
Uso: python tools/tratar-imagem.py <entrada.png> <saida.png> [--prev <preview.png>]
Sem download de modelos: só numpy/scipy/Pillow. Funciona com fundo escuro e liso; se o fundo tiver
chão, textura ou objeto encostando na borda, o script avisa (código 2) e a imagem deve ser regerada."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

TAM, MARGEM = 256, 0.08

def tratar(src, dst, prev=None):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    borda_rgb = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    cor = np.median(borda_rgb, axis=0)            # cor do fundo (mediana da borda)
    dist = np.linalg.norm(a - cor, axis=2)
    dborda = np.linalg.norm(borda_rgb - cor, axis=1)
    lim = np.percentile(dborda, 97) + 22          # limite de "é fundo"
    cand = dist < lim
    lab, n = ndi.label(cand)
    ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fundo = np.isin(lab, ids[ids > 0])
    fundo = ndi.binary_opening(fundo, iterations=1)
    obj = ~fundo
    obj = ndi.binary_closing(obj, iterations=2)
    obj = ndi.binary_fill_holes(obj)
    lab2, n2 = ndi.label(obj)                     # fica só com o maior bloco (+ pedaços grandes)
    if n2 == 0:
        print("ERRO: nada de objeto"); return 3
    tam = ndi.sum(obj, lab2, range(1, n2 + 1))
    manter = [i + 1 for i, t in enumerate(tam) if t >= 0.15 * tam.max()]
    obj = np.isin(lab2, manter)
    frac = obj.mean()
    toca = obj[0].any() or obj[-1].any() or obj[:, 0].any() or obj[:, -1].any()
    alfa = Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    alfa = alfa.point(lambda v: 0 if v < 40 else (255 if v > 215 else int((v - 40) * 255 / 175)))
    rgba = im.copy(); rgba.putalpha(alfa)
    ys, xs = np.where(obj)
    caixa = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    rgba = rgba.crop(caixa)
    w, h = rgba.size; lado = max(w, h); util = int(TAM * (1 - 2 * MARGEM))
    esc = util / lado
    rgba = rgba.resize((max(1, round(w * esc)), max(1, round(h * esc))), Image.LANCZOS)
    tela = Image.new("RGBA", (TAM, TAM), (0, 0, 0, 0))
    tela.paste(rgba, ((TAM - rgba.width) // 2, (TAM - rgba.height) // 2), rgba)
    tela.save(dst, optimize=True)
    if prev:
        xadrez = Image.new("RGBA", (TAM, TAM), (200, 200, 200, 255))
        p = Image.new("RGBA", (TAM, TAM), (80, 80, 80, 255))
        for y in range(0, TAM, 16):
            for x in range(0, TAM, 16):
                if (x // 16 + y // 16) % 2: xadrez.paste((140, 140, 140, 255), (x, y, x + 16, y + 16))
        xadrez.alpha_composite(tela); xadrez.convert("RGB").save(prev)
    aviso = frac > 0.6 or toca
    print(f"ok {dst} objeto={frac:.0%} limite={lim:.0f}" + (" AVISO: fundo não liso / objeto na borda" if aviso else ""))
    return 2 if aviso else 0

if __name__ == "__main__":
    a = sys.argv[1:]
    prev = a[a.index("--prev") + 1] if "--prev" in a else None
    sys.exit(tratar(a[0], a[1], prev))
