import { indexDoc, rank, suggest, type Indexed } from "./search-core";

/**
 * Brauzer tarafdagi katalog.
 *
 * Mahsulotlar JavaScript bundle ichida EMAS — public/data/index.json
 * dan bir marta yuklanadi va keshlanadi. Shuning uchun katalog
 * 200 ta mahsulotda ham, 10 000 tada ham bir xil tez ochiladi.
 */

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export type Row = {
  id: string;
  sku: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  subcategory: string;
  brand?: string;
  image?: string;
  art?: string;
  artLabel?: string;
  shortDescription: string;
  available: boolean;
};

export type Catalog = {
  rows: Row[];
  entries: Indexed[];
  cats: string[];
  subs: string[];
  /** subs[i] qaysi bo'limga tegishli (cats indeksi). */
  subParent: number[];
  brands: string[];
  priceMin: number;
  priceMax: number;
};

type RawIndex = {
  cats: string[];
  subs: string[];
  subParent: number[];
  brands: string[];
  units: string[];
  arts: string[];
  descs: string[];
  labels: string[];
  rows: Array<
    [string, string, string, number, number, number, number, number,
     string, number, number, number, number]
  >;
};

let cached: Promise<Catalog> | null = null;

/** Katalogni yuklaydi (bir marta). Qayta chaqirilsa keshdan beradi. */
export function loadCatalog(): Promise<Catalog> {
  if (cached) return cached;

  cached = fetch(`${BASE}/data/index.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`index.json: ${response.status}`);
      return response.json() as Promise<RawIndex>;
    })
    .then((raw) => {
      const rows: Row[] = raw.rows.map((r) => ({
        id: r[0],
        sku: r[1],
        name: r[2],
        price: r[3],
        unit: raw.units[r[4]] ?? "dona",
        category: raw.cats[r[5]],
        subcategory: raw.subs[r[6]],
        brand: r[7] >= 0 ? raw.brands[r[7]] : undefined,
        image: r[8] || undefined,
        art: r[9] >= 0 ? raw.arts[r[9]] : undefined,
        available: r[10] === 0,
        shortDescription: r[11] >= 0 ? raw.descs[r[11]] : "",
        artLabel: r[12] >= 0 ? raw.labels[r[12]] : undefined,
      }));

      const prices = rows.map((r) => r.price);
      return {
        rows,
        entries: rows.map((r) =>
          indexDoc({
            id: r.id,
            sku: r.sku,
            name: r.name,
            brand: r.brand,
            category: r.category,
            subcategory: r.subcategory,
          }),
        ),
        cats: raw.cats,
        subs: raw.subs,
        subParent: raw.subParent,
        brands: raw.brands.slice().sort((a, b) => a.localeCompare(b)),
        priceMin: Math.min(...prices),
        priceMax: Math.max(...prices),
      };
    })
    .catch((error) => {
      cached = null; // keyingi urinishda qayta yuklansin
      throw error;
    });

  return cached;
}

export type SortKey = "mos" | "arzon" | "qimmat" | "nom-az" | "nom-za";

export const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: "mos", label: "Mosligi bo'yicha" },
  { key: "arzon", label: "Narxi: arzondan qimmatga" },
  { key: "qimmat", label: "Narxi: qimmatdan arzonga" },
  { key: "nom-az", label: "Nomi: A dan Z gacha" },
  { key: "nom-za", label: "Nomi: Z dan A gacha" },
];

export type Query = {
  search?: string;
  category?: string | null;
  subcategory?: string | null;
  brand?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  onlyAvailable?: boolean;
  size?: string | null;
  material?: string | null;
  sort?: SortKey;
};

/** Filtr + qidiruv + saralash. Sahifalash alohida (paginate). */
export function selectRows(catalog: Catalog, query: Query): Row[] {
  const {
    search = "",
    category = null,
    subcategory = null,
    brand = null,
    minPrice = null,
    maxPrice = null,
    onlyAvailable = false,
    size = null,
    material = null,
    sort = "mos",
  } = query;

  // Qidiruv bo'lsa avval u — tartib shu yerda tug'iladi
  let rows: Row[];
  if (search.trim()) {
    rows = rank(catalog.entries, catalog.rows, search).map((r) => r.item);
  } else {
    rows = catalog.rows.slice();
  }

  if (category) rows = rows.filter((r) => r.category === category);
  if (subcategory) rows = rows.filter((r) => r.subcategory === subcategory);
  if (brand) rows = rows.filter((r) => r.brand === brand);
  if (minPrice != null) rows = rows.filter((r) => r.price >= minPrice);
  if (maxPrice != null) rows = rows.filter((r) => r.price <= maxPrice);
  if (onlyAvailable) rows = rows.filter((r) => r.available);
  if (size || material) rows = rows.filter((r) => matchesFacet(r, size, material));

  switch (sort) {
    case "arzon":
      return rows.sort((a, b) => a.price - b.price);
    case "qimmat":
      return rows.sort((a, b) => b.price - a.price);
    case "nom-az":
      return rows.sort((a, b) => a.name.localeCompare(b.name, "uz"));
    case "nom-za":
      return rows.sort((a, b) => b.name.localeCompare(a.name, "uz"));
    default:
      return rows;
  }
}

/** Qidiruv maydoni ostidagi takliflar. */
export function suggestFrom(catalog: Catalog, search: string) {
  return suggest(catalog.entries, search);
}

/** Berilgan filtrda qaysi brendlar bor (filtr ro'yxatini toraytirish uchun). */
export function brandsIn(rows: Row[]): string[] {
  const set = new Set<string>();
  for (const r of rows) if (r.brand) set.add(r.brand);
  return [...set].sort((a, b) => a.localeCompare(b));
}

/**
 * Dinamik filtrlar — faqat hozirgi natijalarda HAQIQATAN uchraydigan
 * qiymatlar ko'rsatiladi. Bo'sh filtr chiqmaydi.
 */
export type Facets = {
  subcategories: Array<{ value: string; count: number }>;
  brands: Array<{ value: string; count: number }>;
  sizes: Array<{ value: string; count: number }>;
  materials: Array<{ value: string; count: number }>;
};

const MATERIALS: Array<[RegExp, string]> = [
  [/polipropilen|\bppr\b/i, "Polipropilen"],
  [/latun|jez/i, "Latun"],
  [/\bmis\b/i, "Mis"],
  [/chuyan/i, "Chuyan"],
  [/alyuminiy/i, "Alyuminiy"],
  [/plastik|\bpvx\b|\bpvc\b/i, "Plastik"],
  [/rezina/i, "Rezina"],
  [/po'lat|polat|stal/i, "Po'lat"],
  [/nikel/i, "Nikel"],
  [/xrom/i, "Xrom"],
];

/** Nomdan o'lcham belgisini ajratadi: "d25", "75 mm", "1/2" */
function sizeOf(name: string): string | null {
  const fraction = name.match(/\b(\d\/\d)\b/);
  if (fraction) return `${fraction[1]}"`;
  const dm = name.match(/\bd\s?-?\s?(\d{1,3})\b/i);
  if (dm) return `d${dm[1]}`;
  const mm = name.match(/\b(\d{2,3})\s?mm\b/i);
  if (mm) return `${mm[1]} mm`;
  return null;
}

function tally(values: Array<string | null | undefined>) {
  const map = new Map<string, number>();
  for (const v of values) if (v) map.set(v, (map.get(v) ?? 0) + 1);
  return [...map.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export function buildFacets(rows: Row[]): Facets {
  return {
    subcategories: tally(rows.map((r) => r.subcategory)),
    brands: tally(rows.map((r) => r.brand)),
    sizes: tally(rows.map((r) => sizeOf(r.name))).slice(0, 14),
    materials: tally(
      rows.map((r) => MATERIALS.find(([re]) => re.test(r.name))?.[1] ?? null),
    ),
  };
}

/** Mahsulot berilgan o'lcham/material filtriga mos keladimi. */
export function matchesFacet(row: Row, size: string | null, material: string | null): boolean {
  if (size && sizeOf(row.name) !== size) return false;
  if (material) {
    const found = MATERIALS.find(([re]) => re.test(row.name))?.[1] ?? null;
    if (found !== material) return false;
  }
  return true;
}
