import type { Product } from "@/types/product";
import raw from "./products.json";

/**
 * KATALOG — yagona manba: data/products.json
 *
 * JSON fayl QO'LDA tahrirlanmaydi, skript yozadi:
 *   python3 scripts/import_prices.py "mijoz-narxlari.xlsx"   (narx, nom, bo'lim)
 *   python3 scripts/import_photos.py "fotolar-papkasi"        (rasm)
 *   python3 scripts/gen.py                                    (demo namunasi)
 *
 * DIQQAT: bu faylni FAQAT server komponentlari import qilsin.
 * Mijoz (client) tarafda katalog public/data/index.json ni yuklaydi —
 * shunda 10 000 mahsulot ham brauzerga bir yo'la tushmaydi.
 * Qarang: lib/catalog-client.ts
 */
export const PRODUCTS = raw as Product[];

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
