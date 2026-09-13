import { canonical, canonicalTokens, closeEnough, tokenize } from "./text";

/**
 * Qidiruv yadrosi — ham server (to'liq Product), ham brauzer (ixcham
 * indeks) bir xil natija berishi uchun umumiy "hujjat" ustida ishlaydi.
 */
/** Kod (SKU) bo'yicha moslik shu balldan boshlanadi. */
const SKU_MATCH = 700;

export type SearchDoc = {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  category: string;
  subcategory: string;
  /** Qo'shimcha kalit so'zlar (bo'lsa). */
  keywords?: string[];
};

/** Hujjatning oldindan hisoblangan qidiruv shakli. */
export type Indexed = {
  doc: SearchDoc;
  /** Mahsulot nomidagi so'zlar — eng kuchli signal. */
  nameTokens: string[];
  /** Brend, kod, kalit so'zlar — o'rtacha signal. */
  attrTokens: Set<string>;
  /** Bo'lim nomlari — eng zaif signal (butun bo'limga tegishli). */
  taxoTokens: Set<string>;
  skuNorm: string;
  nameNorm: string;
};

export function indexDoc(doc: SearchDoc): Indexed {
  const nameTokens = tokenize(doc.name).map(canonical);

  const attr = new Set<string>();
  for (const t of tokenize(doc.sku)) attr.add(t);
  if (doc.brand) for (const t of tokenize(doc.brand)) attr.add(canonical(t));
  for (const k of doc.keywords ?? []) for (const t of tokenize(k)) attr.add(canonical(t));

  const taxo = new Set<string>();
  for (const t of tokenize(doc.category)) taxo.add(canonical(t));
  for (const t of tokenize(doc.subcategory)) taxo.add(canonical(t));

  return {
    doc,
    nameTokens,
    attrTokens: attr,
    taxoTokens: taxo,
    skuNorm: doc.sku.toLowerCase().replace(/[^a-z0-9]/g, ""),
    nameNorm: doc.name.toLowerCase(),
  };
}

/**
 * Bitta token hujjatga qanchalik mos kelishi.
 * 0 = umuman mos emas.
 */
function tokenScore(entry: Indexed, token: string): number {
  // Nomda aniq moslik — eng kuchli
  if (entry.nameTokens.includes(token)) return 20;
  if (entry.attrTokens.has(token)) return 9;

  // Boshlanishi bo'yicha ("sme" -> "smesitel")
  for (const t of entry.nameTokens) {
    if (t.startsWith(token)) return token.length >= 3 ? 14 : 8;
  }
  for (const t of entry.attrTokens) {
    if (t.startsWith(token)) return token.length >= 3 ? 6 : 3;
  }

  // Bir harf xatosi ("smesitl" -> "smesitel")
  for (const t of entry.nameTokens) {
    if (closeEnough(t, token)) return 11;
  }
  for (const t of entry.attrTokens) {
    if (closeEnough(t, token)) return 5;
  }

  // Bo'lim nomi — eng zaif: butun bo'limga tegishli, aniqlik bermaydi
  if (entry.taxoTokens.has(token)) return 3;
  for (const t of entry.taxoTokens) {
    if (t.startsWith(token) && token.length >= 3) return 2;
  }
  return 0;
}

/**
 * Hujjat bahosi. Har bir so'rov tokeni mos kelishi SHART (AND) —
 * "vero 75" ikkalasi ham bor mahsulotni topadi, faqat bittasi
 * bor mahsulotni emas.
 */
export function scoreDoc(entry: Indexed, queryTokens: string[], rawQuery: string): number {
  if (queryTokens.length === 0) return 0;

  // Kod bo'yicha to'liq moslik — eng yuqori
  const q = rawQuery.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (q.length >= 3) {
    if (entry.skuNorm === q) return 1000;
    if (entry.skuNorm.includes(q)) return SKU_MATCH;
  }

  let total = 0;
  for (const token of queryTokens) {
    const s = tokenScore(entry, token);
    if (s === 0) return 0;
    total += s;
  }

  // Nomning o'zida ketma-ket uchrasa — qo'shimcha ball
  const phrase = queryTokens.join(" ");
  if (entry.nameNorm.includes(phrase)) total += 12;
  if (entry.nameNorm.startsWith(queryTokens[0])) total += 4;

  // Qisqa nom odatda aniqroq javob (ta'siri kichik bo'lsin)
  total += Math.max(0, 3 - entry.nameTokens.length / 4);

  return total;
}

export type Ranked<T> = { item: T; score: number };

/** Ro'yxatni so'rov bo'yicha baholab, tartiblab qaytaradi. */
export function rank<T>(
  entries: Indexed[],
  items: T[],
  query: string,
): Ranked<T>[] {
  const tokens = canonicalTokens(query);
  if (tokens.length === 0) return [];

  const out: Ranked<T>[] = [];
  let bestScore = 0;
  for (let i = 0; i < entries.length; i++) {
    const score = scoreDoc(entries[i], tokens, query);
    if (score > 0) {
      out.push({ item: items[i], score });
      if (score > bestScore) bestScore = score;
    }
  }

  // Kod bo'yicha aniq moslik topilsa — faqat shuni ko'rsatamiz.
  // "NG-TF-1001" so'ralganda 22 ta begona natija chiqmasin.
  if (bestScore >= SKU_MATCH) {
    return out.filter((r) => r.score >= SKU_MATCH).sort((a, b) => b.score - a.score);
  }

  out.sort((a, b) => b.score - a.score);
  return out;
}

/**
 * Qidiruv maydoni ostidagi takliflar.
 * Mahsulot nomlari + bo'lim nomlari, takrorlanmagan.
 */
export function suggest(
  entries: Indexed[],
  query: string,
  limit = 6,
): Array<{ label: string; kind: "product" | "section"; id?: string }> {
  const tokens = canonicalTokens(query);
  if (tokens.length === 0) return [];

  const sections = new Map<string, number>();
  const products: Array<{ label: string; id: string; score: number }> = [];

  for (const entry of entries) {
    const score = scoreDoc(entry, tokens, query);
    if (score <= 0) continue;
    products.push({ label: entry.doc.name, id: entry.doc.id, score });
    sections.set(entry.doc.subcategory, (sections.get(entry.doc.subcategory) ?? 0) + score);
  }

  products.sort((a, b) => b.score - a.score);

  const out: Array<{ label: string; kind: "product" | "section"; id?: string }> = [];
  const topSections = [...sections.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);
  for (const [name] of topSections) out.push({ label: name, kind: "section" });

  const seen = new Set<string>();
  for (const p of products) {
    if (out.length >= limit) break;
    if (seen.has(p.label)) continue;
    seen.add(p.label);
    out.push({ label: p.label, kind: "product", id: p.id });
  }
  return out.slice(0, limit);
}
