import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { formatPrice } from "@/lib/format";

/**
 * Katalogning serverda chiziladigan ko'rinishi.
 *
 * JS yuklanmaguncha (va JS umuman ishlamasa, shu jumladan qidiruv
 * robotlari uchun) shu HTML ko'rinadi — bo'sh skelet emas, haqiqiy
 * mahsulot nomlari va narxlari. JS yuklangach interaktiv katalog
 * uni almashtiradi.
 *
 * Har bo'limdan cheklangan miqdorda ko'rsatiladi: 10 000 mahsulotda
 * bu HTML megabaytlab bo'lib ketmasligi kerak. To'liq ro'yxat
 * /bolim/<slug> sahifalarida — havolasi shu yerda turibdi.
 */
const PER_CATEGORY = 12;
export default function CatalogFallback() {
  return (
    <div className="pt-4">
      <h1 className="text-[24px] font-bold tracking-tight sm:text-[30px]">Katalog</h1>
      <p className="mt-1 text-[14.5px] text-muted">
        Mahsulotni qidiring, bo&apos;lim va narx bo&apos;yicha saralang
      </p>

      {CATEGORIES.map((category) => {
        const all = PRODUCTS.filter((p) => p.category === category.name);
        if (!all.length) return null;
        const items = all.slice(0, PER_CATEGORY);
        return (
          <section key={category.slug} className="mt-7">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-[17px] font-semibold tracking-tight">{category.name}</h2>
              <Link
                href={`/bolim/${category.slug}`}
                className="shrink-0 text-[13.5px] font-medium text-nevo-blue"
              >
                Hammasi ({all.length}) →
              </Link>
            </div>
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
              {items.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/product/${product.id}`}
                    className="flex min-h-[52px] items-center justify-between gap-3 bg-surface px-4 py-2.5"
                  >
                    <span className="text-[14.5px] leading-snug text-ink">{product.name}</span>
                    <span className="shrink-0 text-[14px] font-semibold text-ink">
                      {formatPrice(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
