export type Availability = "available" | "check";

/** Mahsulot texnik xususiyati — nomi va qiymati. */
export type Spec = { label: string; value: string };

export type Product = {
  id: string;
  /** Ombor kodi — mijoz so'rov yozganda shu kodni yuboradi. */
  sku: string;
  name: string;
  brand?: string;
  category: string;
  /** Ikkinchi bosqich bo'lim (masalan "Kran va ventillar"). */
  subcategory: string;
  /** public/mahsulot/<image>.webp — haqiqiy foto bo'lsa. */
  image?: string;
  /** Foto bo'lmasa: texnik chizma turi (ProductArt). */
  art?: string;
  /** Chizma ustidagi o'lcham yozuvi, masalan "d25" yoki "1/2\"". */
  artLabel?: string;
  /** DEMO narx (so'm). Nevo GROUP tasdiqlagach almashtiriladi. */
  price: number;
  /** O'lchov birligi: dona, m, komplekt, rulon. */
  unit: string;
  shortDescription: string;
  features: string[];
  specs: Spec[];
  keywords: string[];
  availability: Availability;
};

/**
 * Kartochka va ro'yxat uchun yetarli bo'lgan qisqa ko'rinish.
 *
 * Katalog brauzerda public/data/index.json dan shu shaklda keladi —
 * to'liq Product (features, specs, keywords) faqat mahsulot
 * sahifasida kerak, u esa serverda oldindan yasaladi.
 */
export type CatalogItem = {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  category: string;
  subcategory: string;
  image?: string;
  art?: string;
  artLabel?: string;
  price: number;
  unit: string;
  shortDescription: string;
};
