#!/usr/bin/env python3
"""Gera os ícones dos itens base no ComfyUI (API HTTP): pintura escura e detalhada, fundo escuro liso, WebP 320x320.
Uso: python tools/gerar-icones.py --raw <pasta_raw> [--seed N] [--ids a,b,c] [--todos] [--url http://host:8188]
  sem --todos só gera os ids que ainda não têm img/itens/base/<id>.webp; --seed muda a semente (refazer).
Modelo: Fantasy_Prime_XL + LoRA sxz-2dicons-v2-sdxl a 0.5. Descrições em tools/icones.json.
Itens em tools/icones-cn.json (formas que o modelo erra: machados, foice, joias...) usam ControlNet union SDXL (scribble,
força 0.9 até 75% dos passos) com o contorno do esboço tools/esbocos/<id>.png (gerados por tools/esbocos.py)."""
import sys, os, json, time, uuid, io, urllib.request, argparse, zlib
import numpy as np
from PIL import Image, ImageFilter

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("--raw", required=True); ap.add_argument("--seed", type=int, default=0)
ap.add_argument("--ids", default=""); ap.add_argument("--neg", default=""); ap.add_argument("--tall", action="store_true"); ap.add_argument("--todos", action="store_true")
ap.add_argument("--url", default="http://192.168.2.159:8188"); ap.add_argument("--dest", default="img/itens/base")
a = ap.parse_args()
os.makedirs(a.raw, exist_ok=True)
desc = json.load(open(os.path.join(raiz, "tools", "icones.json"), encoding="utf8"))
desc.pop("_nota", None)
cn = json.load(open(os.path.join(raiz, "tools", "icones-cn.json"), encoding="utf8")); cn.pop("_nota", None)
ids = [i for i in a.ids.split(",") if i] or list(desc) + [i for i in cn if i not in desc]
if not a.todos and not a.ids:
    ids = [i for i in ids if not os.path.exists(os.path.join(raiz, a.dest, i + ".webp"))]
NEG = ("blurry, low quality, text, watermark, person, woman, man, character, face, head, hands, arms, hair, wearer, model, fire, flames, "
       "multiple objects, scattered items, white background, frame, border, ui, icon badge, corner emblem, thumbnail, sticker, hand, fingers, skin, creature, monster, skull, doll")

def wf(texto, neg, seed, w=1024, h=1024):
    return {"1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "Fantasy_Prime_XL.safetensors"}},
            "2": {"class_type": "LoraLoader", "inputs": {"model": ["1", 0], "clip": ["1", 1], "lora_name": "sxz-2dicons-v2-sdxl.safetensors", "strength_model": 0.5, "strength_clip": 0.5}},
            "3": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 1], "text": texto}},
            "4": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 1], "text": neg}},
            "5": {"class_type": "EmptyLatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
            "6": {"class_type": "KSampler", "inputs": {"model": ["2", 0], "positive": ["3", 0], "negative": ["4", 0], "latent_image": ["5", 0], "seed": seed, "steps": 30, "cfg": 6, "sampler_name": "dpmpp_2m", "scheduler": "karras", "denoise": 1}},
            "7": {"class_type": "VAEDecode", "inputs": {"samples": ["6", 0], "vae": ["1", 2]}},
            "8": {"class_type": "SaveImage", "inputs": {"images": ["7", 0], "filename_prefix": "forja"}}}

def contorno(id_):
    """Esboço de silhueta -> mapa de contorno branco sobre preto (só o objeto; o brilho de fundo fica de fora)."""
    im = Image.open(os.path.join(raiz, "tools", "esbocos", id_ + ".png")).convert("RGB"); arr = np.asarray(im).astype(int)
    m = (np.abs(arr - arr[5, 5]).sum(2) > 110).astype(np.uint8) * 255
    e = Image.fromarray(m).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(7)).convert("RGB")
    buf = io.BytesIO(); e.save(buf, "PNG"); b = uuid.uuid4().hex
    body = (f'--{b}
Content-Disposition: form-data; name="image"; filename="cn_{id_}.png"
Content-Type: image/png

').encode() + buf.getvalue() +            f'
--{b}
Content-Disposition: form-data; name="overwrite"

true
--{b}--
'.encode()
    r = urllib.request.Request(a.url + "/upload/image", data=body, headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    return json.loads(urllib.request.urlopen(r).read())["name"]

def com_cn(g, img):
    g["10"] = {"class_type": "LoadImage", "inputs": {"image": img}}
    g["11"] = {"class_type": "ControlNetLoader", "inputs": {"control_net_name": "controlnet-union-sdxl-promax.safetensors"}}
    g["12"] = {"class_type": "SetUnionControlNetType", "inputs": {"control_net": ["11", 0], "type": "hed/pidi/scribble/ted"}}
    g["13"] = {"class_type": "ControlNetApplyAdvanced", "inputs": {"positive": ["3", 0], "negative": ["4", 0], "control_net": ["12", 0], "image": ["10", 0],
               "strength": 0.9, "start_percent": 0.0, "end_percent": 0.75, "vae": ["1", 2]}}
    g["6"]["inputs"]["positive"] = ["13", 0]; g["6"]["inputs"]["negative"] = ["13", 1]
    return g

def http(path, data=None):
    req = urllib.request.Request(a.url + path, data=json.dumps(data).encode() if data is not None else None,
                                 headers={"Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=120).read()

falhas = []
for n, id_ in enumerate(ids, 1):
    c = cn.get(id_); sub = c["d"] if c else desc[id_]; roupa = sub.startswith("!"); sub = sub.lstrip("!")
    if roupa: sub += ", neatly folded, product shot" if "folded" in sub else ", displayed on a wooden armor stand, headless stand, no person"
    texto = f"2d icon, {sub}, single object, detailed fantasy RPG item icon painting, dark outline, soft warm lighting, rich colors, centered, plain dark charcoal background, highly detailed"
    seed = zlib.crc32(id_.encode()) % 10**9 + a.seed + (c.get("seed", 0) if c else 0)
    neg = NEG + (", " + c["neg"] if c and c.get("neg") else "") + (", " + a.neg if a.neg else "")
    g = wf(texto, neg, seed, *((768, 1280) if (a.tall or (c and c.get("tall"))) else (1024, 1024)))
    if c: g = com_cn(g, contorno(id_))
    pid = json.loads(http("/prompt", {"prompt": g, "client_id": str(uuid.uuid4())}))["prompt_id"]
    for _ in range(300):
        h = json.loads(http("/history/" + pid))
        if pid in h and h[pid].get("outputs"): break
        time.sleep(1)
    else:
        print("TIMEOUT", id_); falhas.append(id_); continue
    im = h[pid]["outputs"]["8"]["images"][0]
    raw = http(f"/view?filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}")
    rp = os.path.join(a.raw, id_ + ".png"); open(rp, "wb").write(raw)
    im0 = Image.open(io.BytesIO(raw)).convert("RGB")
    if im0.width != im0.height:  # formato alto: completa o quadrado com a cor do fundo (borda)
        bd = im0.crop((0, 0, im0.width, 24)).resize((1, 1), Image.BOX).getpixel((0, 0)); L = max(im0.size); q = Image.new("RGB", (L, L), bd); q.paste(im0, ((L - im0.width) // 2, 0)); im0 = q
    im0.resize((320, 320), Image.LANCZOS).save(os.path.join(raiz, a.dest, id_ + ".webp"), "WEBP", quality=80, method=6)
    rc = 0
    print(f"[{n}/{len(ids)}] {id_} rc={rc}", flush=True)
print("falhas:", falhas)
