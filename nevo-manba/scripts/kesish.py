"""Prays varaqlaridan mahsulot rasmlarini QAYTA kesadi.

Eski usul: kichik kesimni 900x900 ga bicubic bilan cho'zish -> xira.
Yangi usul: manba o'lchamiga qarab chiqarish (ko'pi bilan ~3x),
Lanczos + unsharp, WebP q90.
"""
import json, os, numpy as np
from PIL import Image, ImageFilter

SRC = os.path.join(os.path.dirname(__file__), "prays-varaqlari")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "mahsulot")
cands = json.load(open(os.path.join(os.path.dirname(__file__), "cands.json")))          # [[sheet_basename,[x0,y0,x1,y1]], ...]

def C(i):                                       # nomzod indeksi bo'yicha
    s,b = cands[i]; return (s, tuple(b))
def M(sheet, box):                              # qo'lda belgilangan
    return (f"photo_2026-09-13_{sheet}.jpg", box)

MAP = {
    # PP-R trubalar  (eng katta manba: 288-304 px)
    "ppr-truba-pn16": C(33),
    "ppr-truba-pn20": M("08-46-22", (0, 742, 285, 950)),
    "ppr-truba-pn10": M("08-46-22", (0, 1190, 288, 1344)),
    # Polietilen fitinglar
    "pe-otvod": C(3), "pe-troynik": C(13), "pe-krestovina": C(14),
    "pe-vtulka": C(9), "pe-zaglushka": C(5),
    "pe-perexodnik": M("08-46-08", (26, 458, 162, 678)),
    # AQUA LINE (o'z varag'idan — stok foto o'rniga)
    "aqua-truba-pn16": M("08-46-31", (26, 316, 234, 494)),
    "aqua-truba-pn20": M("08-46-31", (528, 300, 702, 492)),
    "aqua-truba-pn10": M("08-46-31", (22, 648, 240, 810)),
    "fit-mufta":       M("08-46-31", (542, 678, 692, 836)),
    "fit-burchak":     M("08-46-31", (52, 962, 188, 1108)),
    "fit-burchak-45":  M("08-46-31", (546, 956, 670, 1116)),
    "fit-troynik":     M("08-46-31", (36, 1244, 188, 1380)),
    "fit-perexodnik":  M("08-46-31", (540, 1276, 694, 1388)),
    # Kompression
    "komp-mufta": M("08-46-25", (18, 208, 142, 296)),
    "komp-burchak": M("08-46-25", (410, 186, 542, 306)),
    "komp-troynik": M("08-46-25", (10, 450, 146, 566)),
    "komp-perexodnik": M("08-46-25", (410, 758, 544, 872)),
    "komp-zaglushka": M("08-46-25", (24, 1044, 136, 1146)),
    "komp-sharkran": C(42),
    # Zapor armatura
    "zadvijka-chuyan": C(19),
    "zadvijka-polat": M("08-46-11", (26, 948, 184, 1082)),
    "zadvijka-eco":   M("08-46-11", (46, 658, 152, 808)),
    "zadvijka-latun": M("08-46-11", (584, 652, 708, 816)),
    "prokladka":     M("08-46-11", (542, 342, 714, 514)), "zatvor-diskli": C(21), "filtr-chuyan": C(23),
    "klapan-obratniy": C(24), "demontaj-vstavka": C(25), "kompensator": C(28),
    "flanets-polat": C(30), "chuyan-lyuk": C(31),
    "vantuz": M("08-46-14", (584, 896, 688, 1006)),
    # Yong'in
    "yongin-shlang": C(29),
    "yongin-gidrant": M("08-46-17", (652, 608, 726, 758)),
    # PRADO boylerlar
    "boyler-oq": C(46),
    "boyler-kumush": M("08-46-28", (52, 598, 156, 800)),
    "boyler-gorizontal": C(51),
    "boyler-kichik": M("08-46-28", (578, 260, 730, 434)),
    # Elektr
    "ktp-ktps": C(61), "ktp-gktp": C(62),
    # Xomutlar
    "xomut-vreznoy": M("08-45-59", (172, 184, 408, 364)),
    "xomut-mayer": C(64),
}

MAXOUT, MAXUP = 512, 3.0

def pad_color(im):
    """Hoshiya piksellarining medianasi — oq bo'lmagan fonlar uchun."""
    a = np.asarray(im.convert("RGB"))
    edge = np.concatenate([a[0], a[-1], a[:,0], a[:,-1]])
    return tuple(int(v) for v in np.median(edge, axis=0))

def render(sheet, box, margin=0.07):
    im = Image.open(os.path.join(SRC, sheet)).convert("RGB").crop(box)
    w, h = im.size
    bg = pad_color(im)
    s = int(max(w, h) * (1 + margin*2))
    sq = Image.new("RGB", (s, s), bg)
    sq.paste(im, ((s-w)//2, (s-h)//2))
    out_size = int(min(MAXOUT, s*MAXUP))
    f = out_size / s
    big = sq.resize((out_size, out_size), Image.LANCZOS)
    if f > 1.05:
        big = big.filter(ImageFilter.UnsharpMask(
            radius=max(0.8, f*0.42), percent=int(min(105, 40*f)), threshold=2))
    return big, s, out_size

def blur_b64(pil):
    import io, base64
    t = pil.resize((20,20), Image.LANCZOS)
    b = io.BytesIO(); t.save(b, "WEBP", quality=45)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

if __name__ == "__main__":
    blurs = {}
    print(f"{'slug':22s} {'manba':>9s} {'chiqish':>8s}  KB")
    for slug,(sheet,box) in sorted(MAP.items()):
        img, src_sq, out_sz = render(sheet, box)
        p = os.path.join(OUT, slug + ".webp")
        img.save(p, "WEBP", quality=90, method=6)
        blurs[slug] = blur_b64(img)
        print(f"{slug:22s} {src_sq:6d}px {out_sz:6d}px  {os.path.getsize(p)//1024:3d}")
    json.dump(blurs, open(os.path.join(os.path.dirname(__file__), "blurs.json"),"w"), indent=1)
    print(f"\n{len(MAP)} ta rasm qayta kesildi")
