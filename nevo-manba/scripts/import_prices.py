#!/usr/bin/env python3
"""Mijozning Excel/CSV narx ro'yxatini katalogga aylantiradi.

Ishlatish:
    python3 scripts/import_prices.py "NEVO - narxlar.xlsx"
    python3 scripts/import_prices.py narxlar.csv --sheet "Список"
    python3 scripts/import_prices.py narxlar.xlsx --limit 20     (sinov)

Ustunlar tartibi muhim emas — sarlavha nomi bo'yicha topiladi.
O'zbekcha, ruscha va inglizcha sarlavhalar tushuniladi.

Bo'lim ustuni bo'lsa — o'sha ishlatiladi; bo'lmasa mahsulot
nomidan avtomatik aniqlanadi.

Bu skript ikkita faylni yozadi:
    data/products.json   — mahsulotlar
    data/categories.ts   — bo'lim daraxti (bo'sh bo'lim qolmaydi)
"""
import sys, os, re, io, json, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import (  # noqa: E402
    classify, has, PREFIX, write_categories,
    C_SM, C_VX, C_UN, C_TF, C_IS, C_QM,
)
from product_model import build_product  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT_PRODUCTS = os.path.join(ROOT, "data", "products.json")
OUT_CATEGORIES = os.path.join(ROOT, "data", "categories.ts")

# ---------------------------------------------------------------- sarlavhalar
COLS = {
    "name":  ["nom", "nomi", "mahsulot", "tovar", "наименование", "название",
              "товар", "продукт", "name", "product", "title"],
    "price": ["narx", "narxi", "summa", "цена", "стоимость", "прайс",
              "price", "cost", "amount"],
    "category": ["bo'lim", "bolim", "kategoriya", "turkum", "категория",
                 "раздел", "группа", "category", "group"],
    "sku":   ["kod", "artikul", "артикул", "код", "sku", "code", "article"],
    "unit":  ["birlik", "o'lchov", "olchov", "ед", "единица", "unit", "uom"],
    "brand": ["brend", "бренд", "марка", "brand", "manufacturer"],
}

def match_col(header):
    h = str(header or "").strip().lower()
    if not h:
        return None
    for field, keys in COLS.items():
        for k in keys:
            if k in h:
                return field
    return None


# ------------------------------------------------------------------- o'qish
def read_rows(path, sheet=None):
    ext = os.path.splitext(path)[1].lower()

    if ext in (".xlsx", ".xlsm", ".xltx"):
        try:
            from openpyxl import load_workbook
        except ImportError:
            sys.exit("openpyxl kerak: pip install openpyxl --break-system-packages")
        wb = load_workbook(path, data_only=True, read_only=True)
        ws = wb[sheet] if sheet else wb[wb.sheetnames[0]]
        rows = [list(r) for r in ws.iter_rows(values_only=True)]
        wb.close()
        return rows

    if ext in (".xls",):
        sys.exit("Eski .xls formati. Excelda oching va .xlsx qilib saqlang.")

    if ext in (".csv", ".tsv", ".txt"):
        import csv
        delim = "\t" if ext == ".tsv" else None
        with io.open(path, encoding="utf-8-sig", newline="") as f:
            sample = f.read(4096)
            f.seek(0)
            if delim is None:
                try:
                    delim = csv.Sniffer().sniff(sample, delimiters=",;\t|").delimiter
                except csv.Error:
                    delim = ","
            return [r for r in csv.reader(f, delimiter=delim)]

    sys.exit(f"Qo'llab-quvvatlanmaydigan format: {ext} (xlsx yoki csv kerak)")


def find_header(rows):
    """Nom va narx ustuni bor birinchi qator — sarlavha."""
    for i, row in enumerate(rows[:30]):
        mapping = {}
        for j, cell in enumerate(row):
            field = match_col(cell)
            if field and field not in mapping:
                mapping[field] = j
        if "name" in mapping and "price" in mapping:
            return i, mapping
    return None, None


def parse_price(value):
    """'1 782 000 so'm', '95.000', '1782000,50', 1782000 -> butun son."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return int(float(value) + 0.5) or None
    s = str(value).strip()
    if not s:
        return None

    # Valyuta so'zidan boshqa matn bo'lsa — bu narx emas (izoh qatori, sarlavha)
    letters = re.sub(r"(so'?m|som|sum|сум|сўм|uzs|у\.?е|usd|руб|dollar)", "",
                     s, flags=re.I)
    if len(re.findall(r"[^\W\d_]", letters, flags=re.UNICODE)) > 2:
        return None

    s = re.sub(r"[^\d,.]", "", s)
    if not s:
        return None

    seps = [i for i, ch in enumerate(s) if ch in ",."]
    if seps:
        last = seps[-1]
        tail = len(s) - last - 1
        if tail == 3 or len(seps) > 1:
            # "95.000", "1.782.000", "1,782,000" -> mingliklar ajratgichi
            s = re.sub(r"[,.]", "", s)
        else:
            # "1782000,50" -> kasr
            s = s[:last].replace(",", "").replace(".", "") + "." + s[last + 1:]
    try:
        n = float(s)
    except ValueError:
        return None
    return int(n + 0.5) if n > 0 else None


# ----------------------------------------------------------- bo'limga ajratish
def guess_tag(name, client_cat):
    """Mahsulot nomi (va mijoz bergan bo'lim) bo'yicha gen.py tagini tanlaydi."""
    n = (str(name or "") + " " + str(client_cat or "")).lower()

    if has(n, "smesitel", "смесител", "aralashtirg", "mixer"):
        return "SM"
    if has(n, "shlang", "podvodka", "гибк", "шланг"):
        return "SH"
    if has(n, "radiator", "kotyol", "kotel", "boyler", "kollektor", "manifold",
           "isitish", "отоплен", "радиатор", "котел", "kvt", "rasshirit"):
        return "IS"
    if has(n, "unitaz", "унитаз", "kabina", "кабин", "rakovina", "раковин",
           "umivalnik", "vanna ", "ванна", "bide", "pissuar"):
        return "YX"
    if has(n, "germetik", "герметик", "pena", "пена", "ko'pik", "kopik",
           "yelim", "kley", "клей", "lenta", "fum", "ptfe", "silikon"):
        return "KZ"
    if has(n, "filtr", "фильтр", "nasos", "насос", "kalit", "asbob",
           "instrument", "инструмент", "klyuch", "ключ"):
        return "SJ"
    return "TF"


# Fitinglar/santexnikaga umuman kirmaydigan qurilish mollalari
BUILDING = ["sement", "цемент", "g'isht", "gisht", "кирпич", "qum", "песок",
            "shagal", "щебен", "gips", "гипс", "shpaklyovka", "шпакл",
            "bo'yoq", "boyoq", "краск", "gruntovka", "грунтов", "profil",
            "gipskarton", "гипсокартон", "armatura", "арматур", "setka",
            "сетка", "plitka", "плитк", "keramogranit", "lamina", "shifer",
            "utepliteli", "penoplast", "мешок"]
ELECTRIC = ["kabel", "кабель", "provod", "провод", "rozetka", "розетк",
            "vyklyuchatel", "выключател", "lampa", "лампа", "svetilnik",
            "светильник", "avtomat", "автомат", "shchit", "щит"]


def route(name, client_cat):
    """-> (category, subcategory, art, photo|None)"""
    n = (str(name or "") + " " + str(client_cat or "")).lower()
    if has(n, *BUILDING):
        return C_QM, "Qurilish materiallari", "asbob", None
    if has(n, *ELECTRIC):
        return C_QM, "Elektr mollalari", "asbob", None
    return classify(name, guess_tag(name, client_cat))


def build(path, sheet=None, limit=None):
    rows = read_rows(path, sheet)
    hi, cols = find_header(rows)
    if hi is None:
        sys.exit(
            "Sarlavha topilmadi. Faylda kamida 'Nomi' va 'Narxi' ustunlari bo'lishi kerak.\n"
            "Ustun nomlari o'zbekcha, ruscha yoki inglizcha bo'lishi mumkin."
        )

    print("Sarlavha %d-qatorda. Ustunlar: %s" % (
        hi + 1, ", ".join("%s=%d" % (k, v + 1)
                          for k, v in sorted(cols.items(), key=lambda x: x[1]))))

    def cell(row, field):
        j = cols.get(field)
        if j is None or j >= len(row):
            return None
        v = row[j]
        s = "" if v is None else str(v).strip()
        return s or None

    raw, skipped = [], 0
    for row in rows[hi + 1:]:
        if not row or all(c is None or str(c).strip() == "" for c in row):
            continue
        name = cell(row, "name")
        price = parse_price(row[cols["price"]] if cols["price"] < len(row) else None)
        if not name or not price:
            skipped += 1
            continue
        raw.append({
            "name": re.sub(r"\s+", " ", name),
            "price": price,
            "client_cat": cell(row, "category"),
            "sku": cell(row, "sku"),
            "unit": cell(row, "unit"),
            "brand": cell(row, "brand"),
        })
        if limit and len(raw) >= limit:
            break

    if not raw:
        sys.exit("Birorta ham mahsulot o'qilmadi. Nomi va narxi to'ldirilganini tekshiring.")

    # Takrorlangan nomlarni tashlaymiz (narx ro'yxatlarida ko'p uchraydi)
    items, seen_name = [], set()
    for it in raw:
        key = it["name"].lower()
        if key in seen_name:
            skipped += 1
            continue
        seen_name.add(key)
        cat, sub, art, photo = route(it["name"], it["client_cat"])
        it.update(category=cat, subcategory=sub, art=art, photo=photo)
        items.append(it)

    print("O'qildi: %d ta mahsulot%s" % (
        len(items), (", %d ta qator tashlab ketildi" % skipped) if skipped else ""))

    seen_sku, used_sku, out = {}, set(), []
    for i, it in enumerate(items):
        pfx = PREFIX[it["category"]]

        sku = it["sku"]
        if not sku or sku in used_sku:        # kod yo'q yoki takrorlangan
            while True:
                n = seen_sku.get(pfx, 0) + 1
                seen_sku[pfx] = n
                sku = "NG-%s-%d" % (pfx, 1000 + n)
                if sku not in used_sku:
                    break
        used_sku.add(sku)

        out.append(build_product(
            i, it["name"], it["price"],
            it["category"], it["subcategory"], it["art"], it["photo"],
            sku=sku, brand=it["brand"], unit=it["unit"],
            client_cat=it["client_cat"],
        ))

    io.open(OUT_PRODUCTS, "w", encoding="utf-8").write(
        json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    counts = write_categories([(it["category"], it["subcategory"]) for it in items])

    print("Yozildi: %d ta mahsulot -> data/products.json" % len(out))
    print("Bo'limlar -> data/categories.ts")
    for c in sorted(counts, key=lambda x: -counts[x]):
        print("  %-28s %d" % (c, counts[c]))
    print("\nEndi: npm run build")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Excel/CSV narx ro'yxatini katalogga aylantiradi")
    ap.add_argument("file", help="Excel (.xlsx) yoki CSV fayl")
    ap.add_argument("--sheet", help="Excel varaq nomi (birinchisi standart)")
    ap.add_argument("--limit", type=int, help="Faqat birinchi N tasini olish (sinov uchun)")
    a = ap.parse_args()
    build(a.file, a.sheet, a.limit)
