#!/usr/bin/env python3
"""Bitta mahsulot yozuvini yasaydigan umumiy modul.

gen.py (domplan namunasi) ham, import_prices.py (mijoz fayli) ham
shu yerdagi build_product() ni ishlatadi — shunda ikkala yo'l bilan
kelgan mahsulot bir xil tuzilishga ega bo'ladi.

Chiqish — oddiy dict. data/products.json shu dictlar ro'yxati.
"""
from gen import (
    DESC, find_brand, find_size, find_material, SYN, slug_tokens,
    UNIT, PREFIX, ART_PHOTO,
)

# Narxi shundan yuqori bo'lsa "mavjudligini operator tasdiqlaydi"
CHECK_ABOVE = 2_000_000


def build_product(i, name, price, cat, sub, art, photo,
                  sku=None, brand=None, unit=None, client_cat=None,
                  id_prefix="ng", id_base=1000):
    """Bitta mahsulot dict'i. Hech qanday o'ylab topilgan ma'lumot yo'q."""
    brand = brand or find_brand(name)
    size = find_size(name)
    material = find_material(name)
    photo = photo or ART_PHOTO.get(art)
    desc = DESC.get(art, "Katalogdagi mahsulot")

    specs = []
    if size:
        specs.append({"label": "O'lcham", "value": size})
    if material:
        specs.append({"label": "Material", "value": material})
    if client_cat:
        specs.append({"label": "Guruh", "value": client_cat})
    specs.append({"label": "Bo'lim", "value": sub})
    if brand:
        specs.append({"label": "Brend", "value": brand})

    feats = [desc]
    if size:
        feats.append(f"O'lchami: {size}")
    if material:
        feats.append(f"Materiali: {material}")
    feats.append("Aniq mavjudlikni operatorimiz tasdiqlaydi")

    p = {
        "id": f"{id_prefix}-{id_base + i}",
        "sku": sku or f"NG-{PREFIX[cat]}-{1000 + i}",
        "name": name,
        "category": cat,
        "subcategory": sub,
        "price": int(price),
        "unit": unit or UNIT.get(art, "dona"),
        "shortDescription": desc,
        "features": feats,
        "specs": specs,
        "keywords": list(dict.fromkeys(SYN.get(art, []) + slug_tokens(name))),
        "availability": "available" if price < CHECK_ABOVE else "check",
    }
    if brand:
        p["brand"] = brand
    if photo:
        p["image"] = photo
    else:
        p["art"] = art
        if size:
            p["artLabel"] = size

    # Maydon tartibi types/product.ts bilan bir xil bo'lsin
    order = ["id", "sku", "name", "brand", "category", "subcategory",
             "image", "art", "artLabel", "price", "unit", "shortDescription",
             "features", "specs", "keywords", "availability"]
    return {k: p[k] for k in order if k in p}
