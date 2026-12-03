"""Esboços de silhueta para tools/gerar-icones.py (só a forma importa: o ControlNet usa o contorno).
Uso: python tools/esbocos.py [id1 id2 ...]  -> tools/esbocos/<id>.png (+ esbocos/_folha.jpg). Definições repetidas: vale a última."""
from PIL import Image, ImageDraw
import math, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BG = (20, 20, 23); W_ = (115, 72, 40); S_ = (160, 158, 150); D_ = (90, 92, 98); L_ = (120, 85, 55); C_ = (170, 160, 140); G_ = (200, 170, 60)
os.makedirs("esbocos", exist_ok=True)
R = {}
def reg(nome, tall=False):
    def f(fn): R[nome] = (fn, tall); return fn
    return f
def cv(tall=False):
    im = Image.new("RGB", (768, 1280) if tall else (1024, 1024), BG); return im, ImageDraw.Draw(im)
def rot(im, ang): return im.rotate(ang, resample=Image.BICUBIC, fillcolor=BG)
def rr(d, box, c, r=10): d.rounded_rectangle(box, radius=r, fill=c)
def ell(d, box, c): d.ellipse(box, fill=c)
def ring(d, box, c, w): d.ellipse(box, outline=c, width=w)

# ---------- armas corpo a corpo ----------
@reg("azagaia", True)
def _(d, im):
    rr(d, (370, 330, 398, 1150), W_, 14); d.polygon([(384, 140), (420, 300), (398, 360), (370, 360), (348, 300)], fill=S_); rr(d, (362, 700, 406, 820), L_, 8)
@reg("lanca-de-montaria", True)
def _(d, im):
    d.polygon([(384, 60), (420, 880), (348, 880)], fill=W_); d.polygon([(384, 30), (400, 120), (368, 120)], fill=S_)
    d.polygon([(384, 820), (500, 980), (268, 980)], fill=S_); rr(d, (362, 980, 406, 1200), L_, 10)
@reg("clava-carpinteiro")
def _(d, im):
    d.polygon([(495, 900), (529, 900), (575, 300), (560, 170), (512, 140), (464, 170), (449, 300)], fill=W_)
    return -25
@reg("clava-grande-entalhador")
def _(d, im):
    d.polygon([(492, 940), (532, 940), (600, 300), (590, 120), (512, 90), (434, 120), (424, 300)], fill=W_)
    for y in range(150, 520, 90):
        for x in (440, 512, 584):
            xx = x + (0 if y % 180 else 20); d.polygon([(xx - 14, y), (xx + 14, y), (xx, y - 26)], fill=S_)
    return -25

# ---------- armas à distância ----------
@reg("arco-curto-entalhador")
def _(d, im):
    d.arc((280, 180, 640, 860), start=-90, end=90, fill=W_, width=34); d.line([(460, 182), (460, 858)], fill=C_, width=4); rr(d, (612, 470, 652, 570), L_, 8)
    return -30
@reg("besta-de-mao-entalhador")
def _(d, im):
    rr(d, (300, 470, 760, 520), W_, 12); d.polygon([(330, 520), (420, 520), (390, 700), (300, 690)], fill=W_)
    d.arc((640, 300, 760, 690), start=-90, end=90, fill=S_, width=22); d.line([(700, 302), (560, 495), (700, 688)], fill=C_, width=4)
    return 10
@reg("funda-coureiro")
def _(d, im):
    ell(d, (430, 560, 594, 700), L_); ell(d, (470, 575, 554, 655), (130, 130, 128))
    d.line([(440, 620), (330, 300), (300, 200)], fill=L_, width=12); d.line([(584, 620), (690, 300), (720, 200)], fill=L_, width=12)
    ell(d, (280, 170, 330, 220), L_)

# ---------- munição ----------
def flecha(d, x, y0, y1, pena=True, ponta=S_, c=W_, w=12):
    rr(d, (x - w // 2, y0, x + w // 2, y1), c, w // 2); d.polygon([(x, y0 - 50), (x + 18, y0 + 10), (x - 18, y0 + 10)], fill=ponta)
    if pena: d.polygon([(x - 4, y1 - 110), (x - 26, y1 - 60), (x - 26, y1), (x - 4, y1 - 40)], fill=C_); d.polygon([(x + 4, y1 - 110), (x + 26, y1 - 60), (x + 26, y1), (x + 4, y1 - 40)], fill=C_)
@reg("virotes-20-entalhador")
def _(d, im):
    for i, x in enumerate(range(420, 620, 40)): flecha(d, x, 230 + (i % 2) * 20, 800 + (i % 2) * 20, w=16)
    rr(d, (400, 520, 640, 570), L_, 8)
    return -20
@reg("agulhas-50-entalhador")
def _(d, im):
    ell(d, (300, 520, 720, 900), (110, 90, 60))  # bolsinha de couro
    for i, x in enumerate(range(440, 600, 22)): d.line([(x, 560), (x + 40, 150 + (i % 3) * 30)], fill=S_, width=6)
    rr(d, (300, 520, 720, 600), L_, 30)

# ---------- ferro ----------
@reg("arpeu")
def _(d, im):
    rr(d, (494, 200, 530, 620), S_, 12); ring(d, (480, 140, 544, 210), S_, 16)
    for a in (-1, 1):
        d.arc((512 - 150 + a * 90 - 90, 470, 512 + 150 + a * 90 - 90, 720) if a < 0 else (362 + 90, 470, 662 + 90, 720), start=0, end=180, fill=S_, width=30)
    d.arc((430, 500, 594, 700), start=0, end=180, fill=S_, width=26)
    for x in range(300, 740, 40): pass
    d.ellipse((560, 120, 900, 330), outline=C_, width=24); d.ellipse((600, 160, 860, 300), outline=C_, width=20)
@reg("balas-arma-de-fogo")
def _(d, im):
    d.polygon([(300, 420), (620, 420), (660, 820), (260, 820)], fill=L_); rr(d, (280, 380, 640, 450), L_, 20)
    for x, y in ((690, 760), (760, 800), (720, 840), (640, 860), (800, 860)): ell(d, (x - 30, y - 30, x + 30, y + 30), (120, 120, 125))
@reg("balas-funda")
def _(d, im):
    ell(d, (250, 640, 774, 860), (90, 60, 35))
    for x, y in ((420, 660), (500, 650), (580, 665), (460, 610), (540, 605), (500, 560), (380, 700), (620, 700)): ell(d, (x - 40, y - 40, x + 40, y + 40), (130, 130, 128))
@reg("estacas-de-ferro")
def _(d, im):
    for i, x in enumerate(range(400, 640, 48)):
        d.polygon([(x - 16, 220), (x + 16, 220), (x + 16, 700), (x, 820), (x - 16, 700)], fill=S_); rr(d, (x - 26, 200, x + 26, 240), D_, 6)
    rr(d, (380, 430, 650, 480), L_, 8)
    return -15
@reg("estrepes")
def _(d, im):
    c = (512, 560)
    for ang, ln in ((90, 330), (210, 300), (330, 300), (270, 200)):
        t = math.radians(ang - 180); x, y = c[0] + ln * math.cos(t), c[1] + ln * math.sin(t) * 0.8
        nx, ny = -math.sin(t) * 30, math.cos(t) * 30; d.polygon([(c[0] + nx, c[1] + ny), (c[0] - nx, c[1] - ny), (x, y)], fill=S_)
    ell(d, (470, 520, 554, 600), S_)
@reg("grampos-de-escalada-ferreiro")
def _(d, im):
    for dx, a in ((-110, 0), (110, 0)):
        x = 512 + dx; d.polygon([(x - 20, 330), (x + 20, 330), (x + 12, 800), (x, 860), (x - 12, 800)], fill=S_)
        ring(d, (x - 60, 210, x + 60, 340), S_, 22)
    return -10
@reg("kit-de-afiacao")
def _(d, im):
    rr(d, (220, 600, 800, 720), (95, 95, 100), 30)  # pedra
    rr(d, (560, 360, 690, 610), (140, 110, 60), 40); rr(d, (598, 300, 652, 370), W_, 8)  # frasco
    d.polygon([(250, 720), (480, 700), (520, 820), (230, 840)], fill=C_)  # pano
@reg("pe-de-cabra")
def _(d, im):
    rr(d, (490, 260, 534, 860), S_, 20); d.arc((410, 140, 610, 340), start=180, end=360, fill=S_, width=44); d.polygon([(410, 240), (440, 240), (400, 330), (384, 320)], fill=S_)
    d.polygon([(490, 860), (534, 860), (600, 900), (590, 930)], fill=S_)
    return -35

# ---------- couro ----------
@reg("algibeira-coureiro")
def _(d, im):
    d.polygon([(380, 420), (644, 420), (690, 760), (600, 830), (424, 830), (334, 760)], fill=L_); d.polygon([(360, 400), (664, 400), (640, 560), (512, 600), (384, 560)], fill=(100, 70, 45))
    rr(d, (300, 340, 724, 380), (90, 60, 35), 10); ell(d, (492, 540, 532, 580), G_)
@reg("aljava-coureiro", True)
def _(d, im):
    rr(d, (290, 380, 478, 1150), L_, 40)
    for x in range(310, 470, 34): d.line([(x, 390), (x + 10, 170)], fill=W_, width=8); d.polygon([(x + 10, 160), (x - 8, 230), (x + 28, 230)], fill=C_)
    d.line([(300, 420), (460, 1100)], fill=(90, 60, 35), width=18)
    im2 = im.rotate(-12, resample=Image.BICUBIC, fillcolor=BG); im.paste(im2)

# ---------- armaduras (torso em suporte de madeira, sem cabeça) ----------
def torso(d):
    rr(d, (496, 780, 528, 960), W_, 6); rr(d, (400, 950, 624, 980), W_, 8)
    d.polygon([(380, 250), (644, 250), (700, 300), (660, 600), (620, 800), (404, 800), (364, 600), (324, 300)], fill=S_)
    ell(d, (280, 230, 420, 360), D_); ell(d, (604, 230, 744, 360), D_); rr(d, (470, 210, 554, 260), W_, 10)
@reg("armadura-de-talas")
def _(d, im): torso(d)
@reg("cota-de-aneis")
def _(d, im): torso(d)
@reg("casaco-de-peles-coureiro", True)
def _(d, im):
    d.polygon([(250, 260), (518, 260), (600, 330), (620, 600), (560, 610), (560, 1150), (208, 1150), (208, 610), (148, 600), (168, 330)], fill=(140, 110, 80))
    rr(d, (250, 220, 518, 320), (190, 180, 160), 50); rr(d, (360, 1080, 408, 1250), W_, 8); rr(d, (250, 1230, 518, 1260), W_, 8)

# ---------- diversos ----------
@reg("apito-de-osso-entalhador")
def _(d, im):
    rr(d, (300, 470, 780, 570), (215, 205, 180), 50); rr(d, (230, 490, 320, 550), (215, 205, 180), 20); rr(d, (420, 470, 470, 500), BG, 6)
    ring(d, (760, 480, 840, 560), C_, 10)
    return 20
@reg("oculos-de-fenda-entalhador")
def _(d, im):
    rr(d, (220, 420, 804, 600), W_, 80); rr(d, (290, 495, 470, 525), BG, 10); rr(d, (554, 495, 734, 525), BG, 10)
    d.polygon([(480, 600), (544, 600), (530, 540), (494, 540)], fill=BG)
    d.arc((120, 380, 904, 820), start=10, end=170, fill=L_, width=16)

# ---------- focos ----------
@reg("foco-arcano-cristal-joalheiro")
def _(d, im):
    d.polygon([(512, 150), (620, 330), (590, 760), (512, 830), (434, 760), (404, 330)], fill=(90, 140, 210))
@reg("foco-arcano-orbe-joalheiro")
def _(d, im):
    ell(d, (352, 230, 672, 550), (110, 90, 200)); d.polygon([(420, 520), (604, 520), (560, 640), (464, 640)], fill=G_)
    rr(d, (490, 640, 534, 780), G_, 8); rr(d, (400, 780, 624, 830), G_, 12)
@reg("simbolo-sagrado-emblema-joalheiro")
def _(d, im):
    d.polygon([(512, 230), (680, 300), (660, 560), (512, 760), (364, 560), (344, 300)], fill=G_)
    d.polygon([(500, 330), (524, 330), (524, 430), (590, 430), (590, 455), (524, 455), (524, 620), (500, 620), (500, 455), (434, 455), (434, 430), (500, 430)], fill=(150, 120, 40))
    d.line([(512, 230), (512, 120)], fill=C_, width=8); ring(d, (480, 70, 544, 134), C_, 8)

# ---------- joias ----------
@reg("anel-de-ouro-joalheiro")
def _(d, im): ring(d, (330, 400, 694, 760), G_, 60); ell(d, (452, 300, 572, 420), (180, 30, 40))
@reg("anel-de-prata-joalheiro")
def _(d, im): ring(d, (330, 400, 694, 760), (190, 190, 200), 60); ell(d, (452, 300, 572, 420), (40, 90, 180))
@reg("brincos-joalheiro")
def _(d, im):
    for x in (390, 634):
        d.arc((x - 40, 220, x + 40, 300), start=180, end=360, fill=G_, width=10); d.line([(x, 260), (x, 470)], fill=G_, width=10)
        d.polygon([(x, 460), (x + 50, 560), (x, 700), (x - 50, 560)], fill=(40, 140, 90))
@reg("pulseira-joalheiro")
def _(d, im):
    d.ellipse((230, 360, 794, 700), outline=(190, 190, 200), width=56)
    for t in range(0, 360, 60):
        r = math.radians(t); x, y = 512 + 282 * math.cos(r), 530 + 170 * math.sin(r); ell(d, (x - 30, y - 30, x + 30, y + 30), (40, 90, 180))

# ---------- madeira ----------
@reg("escada-carpinteiro", True)
def _(d, im):
    rr(d, (240, 80, 284, 1220), W_, 10); rr(d, (484, 80, 528, 1220), W_, 10)
    for y in range(180, 1200, 130): rr(d, (260, y, 508, y + 34), W_, 6)
@reg("raquetes-de-neve-carpinteiro")
def _(d, im):
    for x in (360, 664):
        ring(d, (x - 130, 180, x + 130, 860), W_, 26)
        for y in range(260, 820, 50): d.line([(x - 110, y), (x + 110, y + 20)], fill=C_, width=4)
        rr(d, (x - 60, 430, x + 60, 470), L_, 8); rr(d, (x - 60, 540, x + 60, 580), L_, 8)
@reg("treno-leve-carpinteiro")
def _(d, im):
    rr(d, (220, 430, 800, 500), W_, 10)
    for x in (280, 420, 600, 740): rr(d, (x, 500, x + 24, 620), W_, 4)
    d.line([(200, 640), (800, 640)], fill=W_, width=24); d.arc((80, 470, 260, 650), start=90, end=270, fill=W_, width=24)
    d.line([(160, 470), (60, 380)], fill=C_, width=8)

# ---------- tecidos ----------
@reg("cobertor-tecelao")
def _(d, im):
    for i, y in enumerate((620, 520, 420)): rr(d, (230 + i * 10, y, 794 - i * 10, y + 110), (110, 60, 50), 40)
@reg("corda-tecelao")
def _(d, im):
    for i, r in enumerate((300, 240, 180)): ring(d, (512 - r, 520 - r * 0.6, 512 + r, 520 + r * 0.6), C_, 46)
    d.line([(700, 600), (850, 820)], fill=C_, width=40)
@reg("roupas-de-clima-frio-tecelao")
def _(d, im):
    for i, (y, c) in enumerate(((600, (110, 90, 70)), (480, (90, 100, 120)), (380, (150, 60, 50)))): rr(d, (230 + i * 40, y, 794 - i * 40, y + 140), c, 40)
    ell(d, (380, 250, 640, 400), (190, 180, 160))
@reg("roupas-finas-tecelao", True)
def _(d, im):
    d.polygon([(250, 230), (518, 230), (600, 300), (640, 640), (570, 650), (600, 1150), (168, 1150), (198, 650), (128, 640), (168, 300)], fill=(110, 50, 130))
    rr(d, (300, 190, 468, 250), (120, 120, 120), 20); rr(d, (360, 1080, 408, 1250), W_, 8); rr(d, (250, 1230, 518, 1260), W_, 8)
@reg("tenda-tecelao")
def _(d, im):
    d.polygon([(512, 260), (820, 760), (204, 760)], fill=(170, 150, 110)); d.polygon([(512, 360), (590, 760), (434, 760)], fill=(60, 50, 40))
    d.line([(512, 260), (512, 200)], fill=W_, width=14)
@reg("veu-de-neve-tecelao")
def _(d, im):
    d.polygon([(450, 220), (574, 220), (760, 820), (264, 820)], fill=(225, 225, 235)); ell(d, (430, 190, 594, 260), (225, 225, 235))
@reg("po-de-pederneira-alquimista")
def _(d, im):
    d.polygon([(320, 420), (560, 420), (610, 800), (270, 800)], fill=L_); d.polygon([(330, 420), (550, 420), (520, 340), (360, 340)], fill=(100, 70, 45))
    d.polygon([(620, 700), (760, 640), (800, 780), (650, 820)], fill=(70, 70, 75))  # pedra
    ell(d, (560, 780, 720, 840), (80, 80, 80))  # montinho de pó

# ---------- refeitos (v2) ----------
@reg("arco-curto-entalhador", True)
def _(d, im):
    d.arc((150, 160, 560, 1120), start=-80, end=80, fill=W_, width=40); d.line([(388, 190), (388, 1090)], fill=C_, width=8); rr(d, (528, 560, 580, 700), L_, 10)
    d.arc((340, 110, 440, 230), start=180, end=300, fill=W_, width=26); d.arc((340, 1050, 440, 1170), start=60, end=180, fill=W_, width=26)
@reg("funda-coureiro")
def _(d, im):
    d.polygon([(420, 600), (512, 560), (604, 600), (580, 680), (512, 700), (444, 680)], fill=L_)
    d.line([(425, 620), (300, 420), (250, 250)], fill=L_, width=14); d.line([(600, 620), (720, 430), (780, 260)], fill=L_, width=14)
    ell(d, (225, 220, 275, 270), L_); rr(d, (765, 230, 795, 300), L_, 8)
    ell(d, (690, 760, 790, 860), (130, 130, 128))
@reg("arpeu")
def _(d, im):
    rr(d, (494, 220, 530, 640), S_, 14); ring(d, (472, 150, 552, 230), S_, 18)
    d.arc((300, 440, 520, 660), start=0, end=150, fill=S_, width=32); d.arc((504, 440, 724, 660), start=30, end=180, fill=S_, width=32)
    d.line([(512, 640), (512, 720)], fill=S_, width=32)
    for i, r in enumerate((230, 180)): ring(d, (512 - r, 820 - r * 0.35, 512 + r, 820 + r * 0.35), C_, 30)
    d.line([(512, 170), (640, 120), (740, 720)], fill=C_, width=18)
@reg("balas-arma-de-fogo")
def _(d, im):
    d.polygon([(330, 360), (560, 360), (620, 720), (290, 740)], fill=L_); d.polygon([(320, 360), (570, 360), (540, 300), (350, 300)], fill=(100, 70, 45))
    for x, y in ((640, 760), (710, 790), (600, 820), (680, 850), (760, 840), (560, 770)): ell(d, (x - 34, y - 34, x + 34, y + 34), (120, 120, 125))
@reg("estrepes")
def _(d, im):
    for cx, cy, s in ((420, 600, 1.0), (640, 650, 0.85)):
        c = (cx, cy)
        for ang, ln in ((90, 250), (215, 230), (325, 230), (270, 150)):
            t = math.radians(ang - 180); x, y = c[0] + ln * s * math.cos(t), c[1] + ln * s * math.sin(t) * 0.8
            nx, ny = -math.sin(t) * 40 * s, math.cos(t) * 40 * s; d.polygon([(c[0] + nx, c[1] + ny), (c[0] - nx, c[1] - ny), (x, y)], fill=S_)
        ell(d, (cx - 50 * s, cy - 50 * s, cx + 50 * s, cy + 50 * s), S_)
@reg("grampos-de-escalada-ferreiro")
def _(d, im):
    for x in (410, 614):
        d.polygon([(x - 30, 380), (x + 30, 380), (x + 22, 760), (x, 860), (x - 22, 760)], fill=S_); rr(d, (x - 55, 330, x + 55, 390), S_, 10)
        ring(d, (x - 60, 200, x + 60, 340), S_, 26)
    return -10
@reg("kit-de-afiacao")
def _(d, im):
    d.polygon([(200, 640), (700, 560), (820, 640), (330, 740)], fill=(95, 95, 100)); d.polygon([(200, 640), (330, 740), (330, 790), (200, 690)], fill=(70, 70, 75))
    d.polygon([(330, 740), (820, 640), (820, 690), (330, 790)], fill=(80, 80, 85))
    rr(d, (560, 310, 680, 580), (140, 110, 60), 40); rr(d, (595, 250, 645, 320), W_, 8)
    d.polygon([(240, 800), (520, 780), (560, 880), (220, 900)], fill=C_)

# ---------- refeitos (v3) ----------
@reg("arpeu")
def _(d, im):
    rr(d, (494, 200, 530, 640), S_, 14); ring(d, (472, 130, 552, 210), S_, 18)
    d.arc((300, 440, 520, 660), start=0, end=150, fill=S_, width=34); d.arc((504, 440, 724, 660), start=30, end=180, fill=S_, width=34)
    d.line([(512, 640), (512, 700)], fill=S_, width=34)
    return -35
@reg("balas-arma-de-fogo")
def _(d, im):
    d.chord((260, 480, 764, 860), start=0, end=180, fill=W_)
    for x, y in ((380, 650), (450, 630), (520, 625), (590, 630), (660, 650), (420, 580), (490, 570), (560, 575), (630, 585), (500, 520)):
        ell(d, (x - 38, y - 38, x + 38, y + 38), (120, 120, 125))
@reg("estrepes")
def _(d, im):
    for cx, cy, s, a0 in ((400, 560, 1.0, 0), (650, 640, 0.8, 30)):
        for ang, ln in ((90 + a0, 240), (210 + a0, 220), (330 + a0, 220)):
            t = math.radians(ang - 180); x, y = cx + ln * s * math.cos(t), cy + ln * s * math.sin(t) * 0.6
            nx, ny = -math.sin(t) * 30 * s, math.cos(t) * 30 * s; d.polygon([(cx + nx, cy + ny), (cx - nx, cy - ny), (x, y)], fill=S_)
        d.polygon([(cx - 25 * s, cy), (cx + 25 * s, cy), (cx, cy - 260 * s)], fill=S_)
@reg("kit-de-afiacao")
def _(d, im):
    d.polygon([(250, 600), (640, 540), (760, 600), (370, 670)], fill=(95, 95, 100)); d.polygon([(250, 600), (370, 670), (370, 720), (250, 650)], fill=(70, 70, 75))
    d.polygon([(370, 670), (760, 600), (760, 650), (370, 720)], fill=(80, 80, 85))
    rr(d, (600, 330, 700, 560), (140, 110, 60), 36); rr(d, (630, 280, 670, 340), W_, 8)
    d.polygon([(300, 720), (430, 712), (450, 770), (290, 780)], fill=C_)
@reg("algibeira-coureiro")
def _(d, im):
    d.polygon([(380, 400), (644, 400), (690, 760), (600, 830), (424, 830), (334, 760)], fill=L_); d.polygon([(360, 380), (664, 380), (640, 560), (512, 600), (384, 560)], fill=(100, 70, 45))
    ell(d, (492, 540, 532, 580), G_); d.line([(420, 380), (512, 250), (604, 380)], fill=(100, 70, 45), width=14)

# ---------- joias v2 (perspectiva 3/4) ----------
def anel(d, cor, gema):
    d.ellipse((300, 470, 724, 720), outline=cor, width=58); d.ellipse((300, 440, 724, 690), outline=cor, width=30)
    d.polygon([(470, 470), (554, 470), (580, 420), (512, 330), (444, 420)], fill=gema); rr(d, (455, 455, 569, 500), cor, 10)
@reg("anel-de-ouro-joalheiro")
def _(d, im): anel(d, G_, (180, 30, 40))
@reg("anel-de-prata-joalheiro")
def _(d, im): anel(d, (190, 190, 200), (40, 90, 180))
@reg("pulseira-joalheiro")
def _(d, im):
    d.ellipse((220, 420, 804, 720), outline=(190, 190, 200), width=70)
    for t in range(0, 360, 45):
        r = math.radians(t); x, y = 512 + 257 * math.cos(r), 570 + 115 * math.sin(r); ell(d, (x - 26, y - 26, x + 26, y + 26), (40, 90, 180))

# ---------- refeitos na auditoria de imagens (2026-12-03) ----------
@reg("besta-pesada-entalhador")
def _(d, im):
    rr(d, (170, 480, 800, 545), W_, 14); d.polygon([(170, 545), (300, 545), (280, 680), (180, 660)], fill=W_)
    d.arc((660, 200, 860, 820), start=-90, end=90, fill=S_, width=34); d.line([(760, 205), (470, 510), (760, 815)], fill=C_, width=5)
    rr(d, (130, 470, 175, 560), D_, 8); ell(d, (95, 420, 155, 480), D_); d.line([(125, 450), (125, 520)], fill=D_, width=14)
    return 8
@reg("cantil-coureiro")
def _(d, im):
    ell(d, (300, 400, 724, 860), L_); rr(d, (462, 290, 562, 430), L_, 20); rr(d, (472, 230, 552, 300), W_, 12)
    d.arc((260, 180, 764, 700), start=200, end=340, fill=(90, 60, 35), width=18)
@reg("corrente")
def _(d, im):
    pts = [(190 + i * 50, 520 + 150 * math.sin(i * 0.5)) for i in range(13)]
    for i, (x, y) in enumerate(pts):
        if i % 2: d.rounded_rectangle((x - 22, y - 60, x + 22, y + 60), radius=22, outline=D_, width=18)
        else: d.ellipse((x - 70, y - 42, x + 70, y + 42), outline=S_, width=22)
@reg("esferas-de-metal")
def _(d, im):
    d.polygon([(260, 380), (520, 360), (600, 640), (470, 720), (300, 700), (220, 600)], fill=L_); d.line([(250, 400), (540, 370)], fill=(90, 60, 35), width=16)
    for x, y in ((560, 700), (620, 680), (600, 740), (670, 730), (650, 790), (720, 770), (700, 830), (760, 810), (540, 770), (610, 820)): ell(d, (x - 24, y - 24, x + 24, y + 24), S_)
@reg("kit-curandeiro")
def _(d, im):
    rr(d, (280, 430, 744, 820), L_, 40); d.polygon([(280, 430), (744, 430), (700, 600), (324, 600)], fill=(100, 70, 45)); rr(d, (490, 560, 534, 640), G_, 6)
    d.arc((300, 200, 724, 700), start=200, end=340, fill=(90, 60, 35), width=20)
    for x in (330, 420): rr(d, (x, 330, x + 80, 440), C_, 30)
    rr(d, (600, 300, 650, 440), (120, 160, 170), 14); rr(d, (660, 330, 700, 440), (120, 160, 170), 12)
@reg("maca-estrela", True)
def _(d, im):
    rr(d, (366, 500, 402, 1180), W_, 14); rr(d, (356, 1000, 412, 1150), L_, 10); ell(d, (254, 260, 514, 520), D_)
    for t in range(0, 360, 45):
        r = math.radians(t); cx, cy = 384 + 130 * math.cos(r), 390 + 130 * math.sin(r); ex, ey = 384 + 200 * math.cos(r), 390 + 200 * math.sin(r)
        d.polygon([(cx - 22 * math.sin(r), cy + 22 * math.cos(r)), (cx + 22 * math.sin(r), cy - 22 * math.cos(r)), (ex, ey)], fill=S_)

if __name__ == "__main__":
    ids = sys.argv[1:] or list(R)
    for k in ids:
        fn, tall = R[k]; im, d = cv(tall); ang = fn(d, im)
        if ang: im = rot(im, ang)
        im.save(f"esbocos/{k}.png")
    # folha
    ims = [Image.open(f"esbocos/{k}.png") for k in ids]; S = 200
    sh = Image.new("RGB", (S * min(8, len(ims)), S * ((len(ims) + 7) // 8)))
    for i, x in enumerate(ims):
        t = x.copy(); t.thumbnail((S, S)); sh.paste(t, ((i % 8) * S, (i // 8) * S))
    sh.save("esbocos/_folha.jpg")
