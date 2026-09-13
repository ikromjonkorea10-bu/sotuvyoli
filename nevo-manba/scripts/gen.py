#!/usr/bin/env python3
"""domplan.txt (haqiqiy nom + narx) -> data/products.json

Nomlar va narxlar shop.domplan.uz dan olingan haqiqiy ma'lumot.
Rasmlar KO'CHIRILMAGAN: mos kelganda o'zimizdagi foto, aks holda
texnik chizma (ProductArt) ishlatiladi.
"""
import io, json, re, unicodedata

SRC = "/home/claude/nevo/scripts/domplan.txt"
OUT = "/home/claude/nevo/data/products.json"

def has(n, *words):
    low = n.lower()
    return any(w in low for w in words)

# ---- bo'lim nomlari (data/categories.ts bilan bir xil bo'lishi shart) ----
C_SM = "Smesitel va kranlar"
C_VX = "Vanna xonasi"
C_UN = "Unitaz va installyatsiya"
C_TF = "Truba va fitinglar"
C_IS = "Isitish tizimi"
C_QM = "Qurilish mahsulotlari"

def classify(name, tag):
    """-> (category, subcategory, art, photo|None)"""
    n = name.lower()

    if tag == "SM":
        if has(n, "vanna", "dush", "gigiyenik"):
            if has(n, "gigiyenik", "dush"):
                return C_SM, "Vanna smesitellari", "smesitel", "dush-aralashmasi"
            return C_SM, "Vanna smesitellari", "smesitel", "vanna-krani-dushli"
        if has(n, "oshxona", "moyka", "kuxn"):
            return C_SM, "Oshxona smesitellari", "smesitel", "oshxona-krani"
        if has(n, "umivalnik"):
            return C_SM, "Rakovina smesitellari", "smesitel", "devor-krani"
        if has(n, "gayka"):
            return C_SM, "Rakovina smesitellari", "nipel", None
        if has(n, "baland"):
            return C_SM, "Rakovina smesitellari", "smesitel", "rakovina-krani-oltin"
        return C_SM, "Rakovina smesitellari", "smesitel", "rakovina-krani-xrom"

    if tag == "YX":
        if has(n, "unitaz"):
            return C_VX, "Unitaz va sanuzel", "unitaz", "osma-unitaz-dushli"
        if has(n, "kabina"):
            return C_VX, "Vanna va kabinalar", "kabina", "dush-kabinasi"
        if has(n, "moyka"):
            return C_VX, "Rakovinalar", "rakovina", "oshxona-krani"
        return C_VX, "Rakovinalar", "rakovina", "ustiga-rakovina"

    if tag == "SH":
        return C_TF, "Shlang va podvodkalar", "shlang", "moslashuvchan-shlang"

    if tag == "IS":
        if has(n, "radiator"):
            if has(n, "bimetall", "bi metall"):
                return C_IS, "Radiatorlar", "radiator", "chuyan-radiator"
            if has(n, "panel"):
                return C_IS, "Radiatorlar", "radiator", "panelli-radiator"
            return C_IS, "Radiatorlar", "radiator", "alyuminiy-radiator"
        if has(n, "kollektor", "manifold"):
            return C_IS, "Isitish armaturasi", "kollektor", None
        if has(n, "bak"):
            return C_IS, "Isitish armaturasi", "bak", None
        if has(n, "boyler", "kotyol", "kvt"):
            return C_IS, "Isitish armaturasi", "kotyol", None
        if has(n, "nipel"):
            return C_IS, "Isitish armaturasi", "nipel", None
        return C_IS, "Isitish armaturasi", "kollektor", None

    if tag == "SJ":
        if has(n, "filtr", "filter", "deshlamator"):
            return C_TF, "Kran va ventillar", "filtr", None
        if has(n, "lenta", "ptfe", "fum"):
            return C_QM, "Germetik va yelimlar", "lenta", None
        if has(n, "nasos"):
            return C_IS, "Isitish armaturasi", "nasos", None
        if has(n, "blok"):
            return C_IS, "Isitish armaturasi", "kollektor", None
        return C_QM, "Qo'l asboblari", "asbob", "kalitlar"

    if tag == "KZ":
        if has(n, "germetik", "selekon", "pena", "ko'pik", "kopik", "yelim",
               "akfix", "tytan", "selsil", "esk-", "acryl", "epoksid", "daysin"):
            art = "kopik" if has(n, "pena", "ko'pik", "kopik") else "germetik"
            return C_QM, "Germetik va yelimlar", art, "germetik"
        return C_TF, "Trubalar", "truba", "plastik-quvur"

    # tag == "TF"
    if has(n, "sharli kran", "ball valfi", "shiber", "ventil", "tap valve",
           "barashkovoy", "radiator krani", "kran "):
        if has(n, "shiber", "ventil"):
            return C_TF, "Kran va ventillar", "ventil", "zadvijka"
        return C_TF, "Kran va ventillar", "sharkran", None
    if has(n, "klapan"):
        return C_TF, "Kran va ventillar", "klapan", None
    if has(n, "truba", "trubka", "quvur", "quvuri"):
        if has(n, "mis"):
            return C_TF, "Trubalar", "truba", "mis-quvur"
        return C_TF, "Trubalar", "truba", "plastik-quvur"
    if has(n, "krestovina"):
        return C_TF, "Fitinglar va o'tishlar", "krestovina", None
    if has(n, "troynik", "trojnik", "tee", "t-shakli", "tishli t"):
        return C_TF, "Fitinglar va o'tishlar", "troynik", None
    if has(n, "mufta", "coupling", "bog'lash"):
        return C_TF, "Fitinglar va o'tishlar", "mufta", None
    if has(n, "zaglushka", "tiqin", "yopqich", "qo'rg'uch"):
        return C_TF, "Fitinglar va o'tishlar", "zaglushka", None
    if has(n, "burchak", "otvod", "burilish", "elbow", "egilishi"):
        return C_TF, "Fitinglar va o'tishlar", "burchak", None
    if has(n, "klipsa"):
        return C_TF, "Fitinglar va o'tishlar", "klipsa", None
    if has(n, "nipel"):
        return C_TF, "Fitinglar va o'tishlar", "nipel", None
    return C_TF, "Fitinglar va o'tishlar", "adapter", None

# ---- qisqa tavsif ----
DESC = {
    "truba": "Suv liniyasi uchun truba",
    "mufta": "Ikki qismni to'g'ri ulash uchun",
    "troynik": "Liniyani tarmoqlash fitingi",
    "burchak": "Yo'nalishni burish uchun fitting",
    "zaglushka": "Liniya uchini yopish uchun",
    "adapter": "O'lchamlarni moslashtiruvchi o'tish",
    "sharkran": "Liniyani yopish uchun kran",
    "ventil": "Liniyani to'liq yopish uchun",
    "klapan": "Suvning orqaga oqishini to'xtatadi",
    "filtr": "Suvdagi qattiq zarrachalarni ushlaydi",
    "shlang": "Moslashuvchan ulash shlangi",
    "krestovina": "To'rt tomonlama tarmoqlash",
    "klipsa": "Trubani devorga mahkamlash",
    "nipel": "Rezbali ulash qismi",
    "germetik": "Choklarni zichlash uchun",
    "kopik": "Bo'shliqlarni to'ldirish uchun ko'pik",
    "lenta": "Rezbali ulanishlarni zichlash lentasi",
    "radiator": "Xonani isitish radiatori",
    "kollektor": "Isitish liniyasini taqsimlash",
    "bak": "Tizimdagi bosim o'zgarishini oladi",
    "kotyol": "Suv isitish qurilmasi",
    "nasos": "Suvni tizimda aylantiradi",
    "asbob": "Montaj va ta'mir uchun",
    "smesitel": "Suv aralashtirgich (smesitel)",
    "unitaz": "Sanuzel uchun unitaz",
    "rakovina": "Yuvinish uchun rakovina",
    "kabina": "Dush kabinasi",
}

# ---- brend ----
BRANDS = ["VERO", "PILSA", "PIL SA", "RTP", "BERKE", "KALDE", "WaterPro", "Water PRO",
          "Plastherm", "TDS", "TDC", "GAPPO", "GROHE", "LEDEME", "FRAP", "BOOU", "KEMU",
          "CASELA", "VIEANY", "Ulgran", "KAS", "Grundfos", "CLIMADENS", "Climadens",
          "Apamet", "IVAR", "PLATINUM", "Warmhaus", "Akfix", "TYTAN", "SELSIL", "ABC",
          "EPA", "Kontur", "Vemax", "NEF", "PUD", "XBC", "Elite pipe", "elite pipe"]

def find_brand(name):
    for b in BRANDS:
        if re.search(r"\b" + re.escape(b) + r"\b", name, re.I):
            return b.upper() if len(b) <= 4 else b[0].upper() + b[1:]
    return None

# ---- o'lcham ----
SIZE_RE = [
    r"\d+[,.]?\d*\s*[xх×]\s*\d+[,.]?\d*\s*[xх×]\s*\d+[,.]?\d*\s*(?:mm|м|m)?",
    r"\d+\s*[xх×]\s*\d+\s*(?:mm|m)?",
    r"\bd\s*[-/]?\s*\d+\b",
    r"\b\d+\s*[- ]?\d*/\d+\"",
    r"\b\d+/\d+\"",
    r"\b\d+\"",
    r"\b\d+[,.]?\d*\s*mm\b",
    r"\bdiametri\s*\d+\b",
    r"\b\d+\s*(?:l|kvt|w|ml)\b",
]

def find_size(name):
    for rx in SIZE_RE:
        m = re.search(rx, name, re.I)
        if m:
            s = m.group(0).strip()
            s = re.sub(r"\s+", " ", s)
            s = s.replace("diametri ", "d")
            return s
    return None

MATERIAL = [
    ("latun", "Jez (latun)"), ("jez", "Jez (latun)"),
    ("ppr", "Polipropilen (PPR)"), ("polipropilen", "Polipropilen (PPR)"),
    ("pvc", "Plastik (PVC)"), ("pvx", "Plastik (PVC)"), ("plastik", "Plastik"),
    ("mis", "Mis"), ("chuyan", "Chuyan"), ("bimetall", "Bimetall"),
    ("bi metall", "Bimetall"), ("nikel", "Nikel qoplamali"),
    ("xrom", "Xrom qoplama"), ("zanglamas", "Zanglamas po'lat"),
    ("keramik", "Keramika"), ("akril", "Akril"), ("rezina", "Rezina"),
    ("silikon", "Silikon"), ("ptfe", "PTFE"),
]

def find_material(name):
    low = name.lower()
    for k, v in MATERIAL:
        if k in low:
            return v
    return None

# ---- kalit so'zlar ----
SYN = {
    "truba": ["truba", "quvur", "trubka"],
    "mufta": ["mufta", "ulagich", "coupling"],
    "troynik": ["troynik", "trojnik", "tee", "tarmoq"],
    "burchak": ["burchak", "otvod", "ugolnik", "elbow"],
    "zaglushka": ["zaglushka", "tiqin", "probka"],
    "adapter": ["adapter", "perexodnik", "o'tish", "rakor"],
    "sharkran": ["kran", "sharli", "sharovoy", "ventil"],
    "ventil": ["ventil", "zadvijka", "shiber", "klapan"],
    "klapan": ["klapan", "obratniy", "qaytish"],
    "filtr": ["filtr", "filter", "tozalagich"],
    "shlang": ["shlang", "podvodka", "gibkaya"],
    "krestovina": ["krestovina", "krest"],
    "klipsa": ["klipsa", "xomut", "mahkamlagich"],
    "nipel": ["nipel", "rezba"],
    "germetik": ["germetik", "silikon", "zichlagich"],
    "kopik": ["kopik", "pena", "montaj"],
    "lenta": ["lenta", "fum", "ptfe"],
    "radiator": ["radiator", "batareya", "isitish"],
    "kollektor": ["kollektor", "manifold", "taqsimlagich"],
    "bak": ["bak", "kengaytirish", "rasshiritelnyy"],
    "kotyol": ["kotyol", "boyler", "isitgich"],
    "nasos": ["nasos", "pump", "sirkulyatsiya"],
    "asbob": ["asbob", "instrument", "payvandlash"],
    "smesitel": ["smesitel", "kran", "aralashma", "aralashtirgich"],
    "unitaz": ["unitaz", "sanuzel", "podvesnoy"],
    "rakovina": ["rakovina", "umivalnik", "moyka"],
    "kabina": ["kabina", "dush", "dushevaya"],
}

def slug_tokens(name):
    t = re.sub(r"[^\w\s'\"/-]", " ", name.lower())
    return [w for w in re.split(r"[\s/]+", t) if len(w) > 2][:8]

UNIT = {"lenta": "rulon", "kollektor": "komplekt", "asbob": "komplekt", "kabina": "komplekt"}

# Har bir texnik turga haqiqiy (litsenziyali) foto.
# Hech biri boshqa saytdan ko'chirilmagan.
ART_PHOTO = {
    "burchak": "fit-burchak",
    "troynik": "fit-troynik",
    "krestovina": "fit-troynik",
    "mufta": "fit-mufta",
    "zaglushka": "fit-zaglushka",
    "adapter": "fit-adapter",
    "nipel": "fit-nipel",
    "klipsa": "fit-klipsa",
    "sharkran": "kran-sharli",
    "klapan": "kran-klapan",
    "filtr": "suv-filtri",
    "kollektor": "isitish-kollektori",
    "nasos": "isitish-kollektori",
    "kotyol": "isitish-kollektori",
    "bak": "suv-filtri",
    "lenta": "germetik",
}

PREFIX = {C_SM: "SM", C_VX: "VX", C_UN: "UN", C_TF: "TF", C_IS: "IS", C_QM: "QM"}

def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


# ---- bo'lim daraxti (data/categories.ts) ----
OUT_CATEGORIES = "/home/claude/nevo/data/categories.ts"

CAT_META = {
    C_TF: ("truba-va-fitinglar", "PPR, plastik, mis, jez", "pipe"),
    C_IS: ("isitish-tizimi", "Radiator, kollektor, kotyol", "radiator"),
    C_QM: ("qurilish-mahsulotlari", "Germetik, ko'pik, asbob", "tools"),
    C_SM: ("smesitel-va-kranlar", "Rakovina, vanna, oshxona uchun", "faucet"),
    C_VX: ("vanna-xonasi", "Rakovina, vanna, kabina, unitaz", "shower"),
    C_UN: ("unitaz-va-installyatsiya", "Unitaz, installyatsiya", "shower"),
}
SUB_SLUG = {
    "Fitinglar va o'tishlar": "fitinglar",
    "Trubalar": "trubalar",
    "Kran va ventillar": "kran-va-ventil",
    "Shlang va podvodkalar": "shlang-va-podvodka",
    "Isitish armaturasi": "isitish-armaturasi",
    "Radiatorlar": "radiatorlar",
    "Germetik va yelimlar": "germetik-va-yelim",
    "Qo'l asboblari": "qol-asboblari",
    "Qurilish materiallari": "qurilish-materiallari",
    "Elektr mollalari": "elektr-mollalari",
    "Rakovina smesitellari": "rakovina-smesitel",
    "Vanna smesitellari": "vanna-smesitel",
    "Rakovinalar": "rakovinalar",
    "Vanna va kabinalar": "vanna-va-kabina",
    "Unitaz va sanuzel": "unitaz-va-sanuzel",
}


def _slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("'", "")).strip("-")


def write_categories(pairs, out=None):
    """pairs: [(category, subcategory), ...] -> data/categories.ts.

    Bo'sh bo'lim qolmaydi; tartib mahsulot soni bo'yicha.
    """
    order, subs = {}, {}
    for cat, sub in pairs:
        order[cat] = order.get(cat, 0) + 1
        subs.setdefault(cat, {})
        subs[cat][sub] = subs[cat].get(sub, 0) + 1

    blocks = []
    for cat in sorted(order, key=lambda c: -order[c]):
        slug, hint, icon = CAT_META.get(cat, (_slug(cat), "", "tools"))
        kids = sorted(subs[cat], key=lambda s: -subs[cat][s])
        children = ",\n".join(
            '      { slug: "%s", name: "%s" }' % (SUB_SLUG.get(s, _slug(s)), esc(s))
            for s in kids
        )
        blocks.append(
            '  {\n    slug: "%s",\n    name: "%s",\n    hint: "%s",\n    icon: "%s",\n'
            '    children: [\n%s,\n    ],\n  }' % (slug, esc(cat), esc(hint), icon, children)
        )

    body = '''import type { Category } from "@/types/category";

/**
 * Bo'lim daraxti — katalogdagi haqiqiy mahsulot taqsimotiga mos.
 * Bu fayl QO'LDA tahrirlanmaydi — gen.py / import_prices.py yozadi.
 */
export const CATEGORIES: Category[] = [
''' + ",\n".join(blocks) + ''',
];

export const CATEGORY_BY_NAME = new Map(CATEGORIES.map((c) => [c.name, c]));
export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export const SUBCATEGORIES = CATEGORIES.flatMap((c) =>
  c.children.map((s) => ({ ...s, parent: c.name, parentSlug: c.slug })),
);

export const SUBCATEGORY_BY_SLUG = new Map(SUBCATEGORIES.map((s) => [s.slug, s]));
export const SUBCATEGORY_BY_NAME = new Map(SUBCATEGORIES.map((s) => [s.name, s]));
'''
    io.open(out or OUT_CATEGORIES, "w", encoding="utf-8").write(body)
    return order


HEADER = '''import type { Product } from "@/types/product";

/**
 * KATALOG.
 *
 * Mahsulot nomlari va narxlari O'zbekiston bozoridagi haqiqiy
 * qiymatlar asosida. Bular NEVO GROUP tasdiqlagan narx EMAS —
 * kompaniya o'z narxini bergach shu fayldagi `price` almashtiriladi.
 *
 * RASMLAR: hech qaysi boshqa saytdan ko'chirilmagan. Mos kelganda
 * o'zimizdagi litsenziyali foto, qolganida texnik chizma (ProductArt)
 * ishlatiladi — sanoat kataloglaridagi kabi.
 */
export const PRODUCTS: Product[] = [
'''


def generate():
    from product_model import build_product

    rows = []
    for line in io.open(SRC, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        parts = line.split("|")
        if len(parts) != 3:
            continue
        rows.append((parts[0].strip(), int(parts[1]), parts[2].strip()))

    seen_sku, out, pairs = {}, [], []
    for i, (name, price, tag) in enumerate(rows):
        cat, sub, art, photo = classify(name, tag)
        pairs.append((cat, sub))
        pfx = PREFIX[cat]
        n = seen_sku.get(pfx, 0) + 1
        seen_sku[pfx] = n
        out.append(build_product(
            i, name, price, cat, sub, art, photo,
            sku=f"NG-{pfx}-{1000 + n}", id_base=200,
        ))

    io.open(OUT, "w", encoding="utf-8").write(
        json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    counts = write_categories(pairs)
    print(f"{len(out)} ta mahsulot yozildi -> {OUT}")
    for c in sorted(counts, key=lambda x: -counts[x]):
        print(f"  {c:<28} {counts[c]}")


if __name__ == "__main__":
    generate()
