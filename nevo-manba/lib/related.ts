import type { Product } from "@/types/product";

/**
 * "Shu bilan birga kerak bo'lishi mumkin".
 *
 * MUHIM: bu sotuv statistikasi EMAS — bizda mijozlar nimani birga
 * olgani haqida ma'lumot yo'q va uni o'ylab topmaymiz. Bu — santexnika
 * ishining mantiqi: truba bo'lsa fitting va germetik kerak bo'ladi.
 * Shuning uchun sarlavha ham "ko'pincha birga olinadi" emas,
 * "kerak bo'lishi mumkin".
 */

const COMPANIONS: Record<string, string[]> = {
  "Trubalar": ["PPR fitinglar", "Polietilen fitinglar", "Xomut va mahkamlagichlar"],
  "PPR fitinglar": ["Trubalar", "Kran va ventillar", "Xomut va mahkamlagichlar"],
  "Polietilen fitinglar": ["Trubalar", "Kompression fitinglar", "Xomut va mahkamlagichlar"],
  "Kompression fitinglar": ["Polietilen fitinglar", "Trubalar", "Kran va ventillar"],
  "Kran va ventillar": ["Kompression fitinglar", "Polietilen fitinglar", "Xomut va mahkamlagichlar"],
  "Xomut va mahkamlagichlar": ["Trubalar", "Polietilen fitinglar"],
  "Zadvijkalar": ["Flanets va kompensator", "Filtr va vantuz", "Zatvor va klapanlar"],
  "Zatvor va klapanlar": ["Flanets va kompensator", "Zadvijkalar", "Filtr va vantuz"],
  "Filtr va vantuz": ["Zadvijkalar", "Flanets va kompensator"],
  "Flanets va kompensator": ["Zadvijkalar", "Zatvor va klapanlar", "Filtr va vantuz"],
  "Yong'in shlangi va fitingi": ["Gidrant va kran", "Flanets va kompensator"],
  "Gidrant va kran": ["Yong'in shlangi va fitingi", "Zadvijkalar"],
  "Suv isitgichlar": ["Kran va ventillar", "PPR fitinglar"],
};

/** Nomdagi o'lcham raqami — moslikni aniqlash uchun. */
function sizeNumbers(name: string): Set<string> {
  const out = new Set<string>();
  for (const m of name.matchAll(/\b(\d{2,3})\b/g)) out.add(m[1]);
  for (const m of name.matchAll(/\bd\s?-?\s?(\d{2,3})\b/gi)) out.add(m[1]);
  return out;
}

export function goesWith(product: Product, all: Product[], limit = 4): Product[] {
  const wanted = COMPANIONS[product.subcategory];
  if (!wanted) return [];

  const mySizes = sizeNumbers(product.name);

  const scored = all
    .filter((p) => p.id !== product.id && wanted.includes(p.subcategory))
    .map((p) => {
      const rank = wanted.indexOf(p.subcategory);
      let score = (wanted.length - rank) * 10;

      // Bir xil o'lchamdagi mahsulot birinchi turadi
      if (mySizes.size > 0) {
        const theirs = sizeNumbers(p.name);
        for (const s of mySizes) if (theirs.has(s)) score += 25;
      }
      // Bir xil brend — ehtimol bir tizim
      if (product.brand && p.brand === product.brand) score += 5;

      return { p, score };
    })
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price);

  // Har bir ichki bo'limdan ko'pi bilan 2 ta — ro'yxat rang-barang bo'lsin
  const perSub = new Map<string, number>();
  const out: Product[] = [];
  for (const { p } of scored) {
    const used = perSub.get(p.subcategory) ?? 0;
    if (used >= 2) continue;
    perSub.set(p.subcategory, used + 1);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}
