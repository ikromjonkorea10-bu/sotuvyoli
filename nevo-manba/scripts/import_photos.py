#!/usr/bin/env python3
"""Mijozning foto papkasini katalog rasmlariga aylantiradi.

Ishlatish:
    python3 scripts/import_photos.py ~/nevo-fotolar
    python3 scripts/import_photos.py ~/nevo-fotolar --match name

Fayl nomi mahsulot KODI bo'lishi kerak (standart):
    NG-TF-1001.jpg   ->  NG-TF-1001 kodli mahsulotga biriktiriladi
    12345.png        ->  12345 kodli mahsulotga

--match name bilan fayl nomi mahsulot NOMIga qarab moslanadi
(bir xil bo'lishi shart emas, o'xshashlik bo'yicha topiladi).

Har bir rasm: kvadrat kesiladi, 900x900, WebP, blur nusxasi bilan.
Mos kelmagan mahsulotlar eski (umumiy) rasmida qoladi.
"""
import sys, os, re, io, json, base64, argparse, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
OUT_DIR = os.path.join(ROOT, "public", "mahsulot")
PRODUCTS_JSON = os.path.join(ROOT, "data", "products.json")
BLUR_TS = os.path.join(ROOT, "data", "blur.ts")

EXT = (".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".tif", ".tiff")


def norm(s):
    """Taqqoslash uchun soddalashtirilgan ko'rinish."""
    s = unicodedata.normalize("NFKD", str(s or "")).lower()
    s = s.replace("'", "").replace("'", "").replace("`", "")
    return re.sub(r"[^a-z0-9]+", "", s)


def read_products():
    """data/products.json ni o'qiydi."""
    try:
        items = json.load(io.open(PRODUCTS_JSON, encoding="utf-8"))
    except FileNotFoundError:
        sys.exit("data/products.json topilmadi. Avval import_prices.py ni ishga tushiring.")
    if not items:
        sys.exit("data/products.json bo'sh.")
    return items


def slugify(value):
    v = unicodedata.normalize("NFKD", value).lower()
    v = v.replace("'", "").replace("'", "")
    v = re.sub(r"[^a-z0-9]+", "-", v)
    return re.sub(r"^-+|-+$", "", v)[:60] or "mahsulot"


def process(src_path, slug):
    """Rasmni kvadrat 900x900 WebP ga aylantiradi, blur nusxasini qaytaradi."""
    from PIL import Image, ImageFilter, ImageEnhance

    im = Image.open(src_path)
    if im.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        im = im.convert("RGBA")
        bg.paste(im, mask=im.split()[-1])
        im = bg
    else:
        im = im.convert("RGB")

    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    im = im.resize((900, 900), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(0.97)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=45, threshold=3))

    os.makedirs(OUT_DIR, exist_ok=True)
    im.save(os.path.join(OUT_DIR, slug + ".webp"), "WEBP", quality=82, method=6)

    tiny = im.resize((20, 20), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    b = io.BytesIO()
    tiny.save(b, "WEBP", quality=45)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def main(folder, match_by):
    if not os.path.isdir(folder):
        sys.exit(f"Papka topilmadi: {folder}")

    files = []
    for root, _, names in os.walk(folder):
        for n in names:
            if n.lower().endswith(EXT):
                files.append(os.path.join(root, n))
    if not files:
        sys.exit(f"Papkada rasm topilmadi ({', '.join(EXT)})")
    print(f"Papkada {len(files)} ta rasm topildi")

    products = read_products()
    print(f"Katalogda {len(products)} ta mahsulot")

    # Qidirish jadvali
    index = {}
    for p in products:
        key = norm(p["sku"]) if match_by == "sku" else norm(p["name"])
        index.setdefault(key, p)

    # Mavjud blur ma'lumotini saqlab qolamiz
    blur = {}
    if os.path.exists(BLUR_TS):
        for k, v in re.findall(r'"([^"]+)":\s*"([^"]+)"', io.open(BLUR_TS, encoding="utf-8").read()):
            blur[k] = v

    matched, missed = [], []
    for f in sorted(files):
        stem = os.path.splitext(os.path.basename(f))[0]
        key = norm(stem)
        p = index.get(key)

        if p is None and match_by == "name":
            # To'liq mos kelmasa — boshlanishi bo'yicha qidiramiz
            cands = [v for k, v in index.items() if k.startswith(key) or key.startswith(k)]
            if len(cands) == 1:
                p = cands[0]

        if p is None:
            missed.append(os.path.basename(f))
            continue

        slug = slugify(p["sku"])
        try:
            blur[slug] = process(f, slug)
        except Exception as e:  # noqa: BLE001
            print(f"  XATO ({os.path.basename(f)}): {e}")
            missed.append(os.path.basename(f))
            continue
        matched.append((p["id"], slug))

    if not matched:
        sys.exit(
            "Birorta rasm mahsulotga mos kelmadi.\n"
            f"Fayl nomlari mahsulot {'kodiga' if match_by == 'sku' else 'nomiga'} mos bo'lishi kerak.\n"
            "Masalan: NG-TF-1001.jpg   yoki   --match name bilan ishga tushiring."
        )

    # products.json dagi image maydonini yangilaymiz
    by_id = dict(matched)
    updated = 0
    for p in products:
        slug = by_id.get(p["id"])
        if not slug:
            continue
        p.pop("art", None)
        p.pop("artLabel", None)
        p["image"] = slug
        updated += 1

    # Maydon tartibini saqlaymiz
    order = ["id", "sku", "name", "brand", "category", "subcategory",
             "image", "art", "artLabel", "price", "unit", "shortDescription",
             "features", "specs", "keywords", "availability"]
    products = [{k: p[k] for k in order if k in p} for p in products]
    io.open(PRODUCTS_JSON, "w", encoding="utf-8").write(
        json.dumps(products, ensure_ascii=False, indent=1) + "\n")

    lines = ["/** Rasm yuklanmaguncha ko'rsatiladigan juda kichik nusxalar (blur-up). */",
             "export const BLUR: Record<string, string> = {"]
    for k in sorted(blur):
        lines.append(f'  "{k}": "{blur[k]}",')
    lines.append("};")
    io.open(BLUR_TS, "w", encoding="utf-8").write("\n".join(lines) + "\n")

    print(f"\nBiriktirildi: {updated} ta mahsulotga o'z rasmi qo'yildi")
    if missed:
        print(f"Mos kelmadi: {len(missed)} ta rasm")
        for n in missed[:10]:
            print(f"  - {n}")
        if len(missed) > 10:
            print(f"  ... va yana {len(missed) - 10} ta")
    print("\nEndi: npm run build")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Foto papkasini katalog rasmlariga aylantiradi")
    ap.add_argument("folder", help="Rasmlar turgan papka")
    ap.add_argument("--match", choices=["sku", "name"], default="sku",
                    help="Fayl nomi mahsulot kodiga (sku) yoki nomiga (name) moslanadi")
    a = ap.parse_args()
    main(a.folder, a.match)
