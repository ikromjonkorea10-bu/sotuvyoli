#!/usr/bin/env python3
"""NEVO GROUP praysini (scripts/nevo-prays.txt) katalogga aylantiradi.

Ishlatish:
    python3 scripts/import_nevo.py
    python3 scripts/import_nevo.py --rate 12500      (Nevo o'z kursini bersa)

Prays faylining bir qismi DOLLARDA berilgan. Ular so'mga o'giriladi va
har bir shunday mahsulotda "Narx asosi" degan qator qoladi — qaysi
dollar narxi, qaysi kurs bilan o'girilgani ko'rinib tursin.
Hech narsa yashirilmaydi.
"""
import argparse, io, json, os, re, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC = os.path.join(ROOT, "scripts", "nevo-prays.txt")
OUT_PRODUCTS = os.path.join(ROOT, "data", "products.json")
OUT_CATEGORIES = os.path.join(ROOT, "data", "categories.ts")

# Markaziy bank kursi (11.09.2026). Nevo o'z kursini bersa --rate bilan almashtiriladi.
DEFAULT_RATE = 11783.47
RATE_SOURCE = "Markaziy bank, 11.09.2026"

# ---------------------------------------------------------------- bo'limlar
CAT_META = {
    "Truba va fitinglar":  ("truba-va-fitinglar", "PPR, polietilen, kompression", "pipe", "TF"),
    "Zapor armatura":      ("zapor-armatura", "Zadvijka, zatvor, filtr, flanets", "valve", "ZA"),
    "Yong'in jihozlari":   ("yongin-jihozlari", "Shlang, gidrant, yong'in krani", "fire", "YJ"),
    "Isitish tizimi":      ("isitish-tizimi", "Suv isitgichlar", "radiator", "IS"),
    "Elektr jihozlari":    ("elektr-jihozlari", "Transformator podstansiyalari", "power", "EJ"),
}

SUB_SLUG = {
    "Trubalar": "trubalar",
    "PPR fitinglar": "ppr-fitinglar",
    "Polietilen fitinglar": "polietilen-fitinglar",
    "Kompression fitinglar": "kompression-fitinglar",
    "Xomut va mahkamlagichlar": "xomut-va-mahkamlagich",
    "Kran va ventillar": "kran-va-ventil",
    "Zadvijkalar": "zadvijkalar",
    "Zatvor va klapanlar": "zatvor-va-klapan",
    "Filtr va vantuz": "filtr-va-vantuz",
    "Flanets va kompensator": "flanets-va-kompensator",
    "Yong'in shlangi va fitingi": "yongin-shlang",
    "Gidrant va kran": "gidrant-va-kran",
    "Suv isitgichlar": "suv-isitgichlar",
    "Transformator podstansiyalari": "transformator",
}

# Ichki bo'lim -> qisqa tavsif (mahsulot sahifasida ko'rinadi)
DESC = {
    "Trubalar": "Suv liniyasi uchun quvur",
    "PPR fitinglar": "PPR quvur uchun ulash qismi",
    "Polietilen fitinglar": "Polietilen quvur uchun ulash qismi",
    "Kompression fitinglar": "Payvandsiz, siqib ulanadigan fiting",
    "Xomut va mahkamlagichlar": "Quvurni mahkamlash va ulash uchun",
    "Kran va ventillar": "Suv oqimini boshqarish uchun",
    "Zadvijkalar": "Yirik diametrli liniya uchun to'suvchi armatura",
    "Zatvor va klapanlar": "Oqimni to'sish va qaytishini oldini olish",
    "Filtr va vantuz": "Liniyani tozalash va havoni chiqarish",
    "Flanets va kompensator": "Flanetsli ulanish va tebranishni yutish",
    "Yong'in shlangi va fitingi": "Yong'in xavfsizligi jihozi",
    "Gidrant va kran": "Yong'in suv ta'minoti",
    "Suv isitgichlar": "Elektr suv isitgich (boyler)",
    "Transformator podstansiyalari": "Komplekt transformator podstansiyasi",
}

# ----------------------------------------------------------------- yordamchi
SIZE_RE = [
    re.compile(r"\bd(\d{2,3})\b"),
    re.compile(r"\b(\d{2,3}x\d{2,3}(?:x\d{2,3})?)\b"),
    re.compile(r"\b(\d{2,3}/\d{2,3})\b"),
    re.compile(r"\b(\d+(?:\s\d+/\d+)?\")"),
    re.compile(r"\b(\d{2,3})\s*mm\b"),
    re.compile(r"\b(\d{2,4})\s*litr\b"),
    re.compile(r"\b(\d{2,3})\s*kVA\b"),
]


def find_size(name):
    for i, rx in enumerate(SIZE_RE):
        m = rx.search(name)
        if m:
            value = m.group(1)
            if i == 0:
                return f"d{value}"
            if i == 4:
                return f"{value} mm"
            if i == 5:
                return f"{value} litr"
            if i == 6:
                return f"{value} kVA"
            return value
    return None


MATERIAL = [
    (re.compile(r"polietilen", re.I), "Polietilen"),
    (re.compile(r"pp-r|ppr", re.I), "Polipropilen (PP-R)"),
    (re.compile(r"chuyan", re.I), "Chuyan"),
    (re.compile(r"po'lat", re.I), "Po'lat"),
    (re.compile(r"latun", re.I), "Latun"),
    (re.compile(r"bronza", re.I), "Bronza"),
    (re.compile(r"rezina", re.I), "Rezina"),
]


def find_material(name):
    for rx, label in MATERIAL:
        if rx.search(name):
            return label
    return None


def slug_tokens(name):
    s = unicodedata.normalize("NFKD", name).lower().replace("'", "")
    return [t for t in re.split(r"[^a-z0-9]+", s) if len(t) > 1]


def esc(s):
    return str(s).replace("\\", "\\\\").replace('"', '\\"')


def money(value):
    """So'mni 100 gacha yaxlitlaydi — dollardan o'girilgan narx chiroyli chiqsin."""
    return int(round(value / 100.0)) * 100


# -------------------------------------------------------------------- o'qish
def parse(path):
    sections = []
    current = None
    for raw in io.open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#") and not line.startswith("##"):
            continue
        if line.startswith("##"):
            parts = [p.strip() for p in line[2:].split("::")]
            if len(parts) < 6:
                sys.exit(f"Sarlavha noto'g'ri (6-7 qism kerak): {line}")
            current = {
                "cat": parts[0], "sub": parts[1], "brand": parts[2],
                "unit": parts[3], "art": parts[4], "photo": parts[5],
                "kw": [k.strip() for k in parts[6].split(",")] if len(parts) > 6 else [],
                "items": [],
            }
            sections.append(current)
            continue
        if current is None:
            sys.exit(f"Mahsulot sarlavhasiz kelgan: {line}")
        cells = [c.strip() for c in line.split("|")]
        if len(cells) != 3:
            sys.exit(f"Mahsulot qatori noto'g'ri (nom | narx | valyuta): {line}")
        name, price, cur = cells
        try:
            value = float(price.replace(" ", "").replace(",", "."))
        except ValueError:
            sys.exit(f"Narx o'qilmadi: {line}")
        current["items"].append((name, value, cur.upper()))
    return sections


# -------------------------------------------------------------------- yozish
def build(rate):
    if not os.path.exists(SRC):
        sys.exit("scripts/nevo-prays.txt topilmadi.")
    sections = parse(SRC)

    products, pairs = [], []
    seen_sku, index = {}, 0
    usd_count = 0

    for sec in sections:
        cat, sub = sec["cat"], sec["sub"]
        if cat not in CAT_META:
            sys.exit(f"Noma'lum bo'lim: {cat}")
        if sub not in SUB_SLUG:
            sys.exit(f"Noma'lum ichki bo'lim: {sub}")
        pfx = CAT_META[cat][3]
        desc = DESC.get(sub, "Katalogdagi mahsulot")

        for name, value, cur in sec["items"]:
            pairs.append((cat, sub))
            n = seen_sku.get(pfx, 0) + 1
            seen_sku[pfx] = n
            sku = f"NG-{pfx}-{1000 + n}"

            if cur == "USD":
                price = money(value * rate)
                usd_count += 1
                rate_txt = f"{rate:,.2f}".replace(",", " ")
                amount = f"{value:.3f}".rstrip("0").rstrip(".")
                price_note = f"{amount} USD × {rate_txt} ({RATE_SOURCE})"
            elif cur == "UZS":
                price = int(value)
                price_note = None
            else:
                sys.exit(f"Noma'lum valyuta: {cur} — {name}")

            size = find_size(name)
            material = find_material(name)

            specs = []
            if size:
                specs.append({"label": "O'lcham", "value": size})
            if material:
                specs.append({"label": "Material", "value": material})
            specs.append({"label": "Bo'lim", "value": sub})
            specs.append({"label": "Brend", "value": sec["brand"]})
            specs.append({"label": "O'lchov birligi", "value": sec["unit"]})
            if price_note:
                specs.append({"label": "Narx asosi", "value": price_note})

            features = [desc]
            if size:
                features.append(f"O'lchami: {size}")
            if material:
                features.append(f"Materiali: {material}")
            features.append("Narx NEVO GROUP praysidan olingan")
            features.append("Mavjudligini operatorimiz tasdiqlaydi")

            keywords = list(dict.fromkeys(
                sec["kw"] + slug_tokens(name) + slug_tokens(sec["brand"])
            ))

            product = {
                "id": f"ng-{1000 + index}",
                "sku": sku,
                "name": name,
                "brand": sec["brand"],
                "category": cat,
                "subcategory": sub,
                "price": price,
                "unit": sec["unit"],
                "shortDescription": desc,
                "features": features,
                "specs": specs,
                "keywords": keywords,
                "availability": "available" if price < 5_000_000 else "check",
            }
            photo = sec["photo"].strip()
            if photo and os.path.exists(os.path.join(ROOT, "public", "mahsulot", photo + ".webp")):
                product["image"] = photo
            else:
                product["art"] = sec["art"]
                if size:
                    product["artLabel"] = size

            order = ["id", "sku", "name", "brand", "category", "subcategory",
                     "image", "art", "artLabel", "price", "unit", "shortDescription",
                     "features", "specs", "keywords", "availability"]
            products.append({k: product[k] for k in order if k in product})
            index += 1

    io.open(OUT_PRODUCTS, "w", encoding="utf-8").write(
        json.dumps(products, ensure_ascii=False, indent=1) + "\n")

    counts = write_categories(pairs)

    with_photo = sum(1 for p in products if p.get("image"))
    print(f"Yozildi: {len(products)} ta mahsulot -> data/products.json")
    print(f"  dollardan o'girilgan: {usd_count} ta (kurs {rate:,.2f})".replace(",", " "))
    print(f"  rasmi bor: {with_photo} / {len(products)}")
    print(f"  narx oralig'i: {min(p['price'] for p in products):,} – "
          f"{max(p['price'] for p in products):,} so'm".replace(",", " "))
    print("\nBo'limlar -> data/categories.ts")
    for c in sorted(counts, key=lambda x: -counts[x]):
        print(f"  {c:<28} {counts[c]}")


def write_categories(pairs):
    order, subs = {}, {}
    for cat, sub in pairs:
        order[cat] = order.get(cat, 0) + 1
        subs.setdefault(cat, {})
        subs[cat][sub] = subs[cat].get(sub, 0) + 1

    blocks = []
    for cat in sorted(order, key=lambda c: -order[c]):
        slug, hint, icon, _ = CAT_META[cat]
        kids = sorted(subs[cat], key=lambda s: -subs[cat][s])
        children = ",\n".join(
            '      { slug: "%s", name: "%s" }' % (SUB_SLUG[s], esc(s)) for s in kids
        )
        blocks.append(
            '  {\n    slug: "%s",\n    name: "%s",\n    hint: "%s",\n    icon: "%s",\n'
            '    children: [\n%s,\n    ],\n  }' % (slug, esc(cat), esc(hint), icon, children)
        )

    body = '''import type { Category } from "@/types/category";

/**
 * Bo'lim daraxti — NEVO GROUP praysidagi haqiqiy taqsimotga mos.
 * Bu fayl QO'LDA tahrirlanmaydi: scripts/import_nevo.py uni qayta yozadi.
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
    io.open(OUT_CATEGORIES, "w", encoding="utf-8").write(body)
    return order


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="NEVO praysini katalogga aylantiradi")
    ap.add_argument("--rate", type=float, default=DEFAULT_RATE,
                    help=f"1 USD necha so'm (standart {DEFAULT_RATE})")
    a = ap.parse_args()
    build(a.rate)
