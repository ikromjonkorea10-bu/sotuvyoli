"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import ProductPhoto from "./ProductPhoto";
import AddToCartButton from "./AddToCartButton";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/types/product";

/**
 * "Birga kerak bo'lishi mumkin".
 *
 * Sarlavha ataylab shunday: bizda "ko'pincha birga olinadi" deydigan
 * sotuv statistikasi yo'q, shuning uchun uni o'ylab topmaymiz.
 */
export default function GoesWith({ products }: { products: CatalogItem[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="birga" className="mt-10">
      <h2 id="birga" className="text-[19px] font-bold tracking-tight sm:text-[22px]">
        Shu ish uchun yana kerak bo&apos;lishi mumkin
      </h2>
      <p className="mt-1 text-[13.5px] text-muted">
        O&apos;rnatishda odatda birga ishlatiladi — kerak bo&apos;lsa savatga qo&apos;shing
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {products.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center gap-3 rounded-xl2 border border-line bg-surface p-3 shadow-card"
          >
            <Link
              href={`/product/${p.id}`}
              className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-lg"
            >
              <ProductPhoto image={p.image} art={p.art} artLabel={p.artLabel} title={p.name} />
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/product/${p.id}`}
                className="flex min-h-[40px] items-center rounded hover:text-nevo-blue"
              >
                <h3 className="line-clamp-2 text-[14px] font-medium leading-snug">{p.name}</h3>
              </Link>
              <p className="text-[14.5px] font-bold">{formatPrice(p.price)}</p>
            </div>

            <div className="w-full shrink-0 min-[400px]:w-[120px]">
              <AddToCartButton product={p} />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted">
        <Plus size={13} aria-hidden />
        Kerak emas bo&apos;lsa e&apos;tibor bermang — bu majburiy to&apos;plam emas
      </p>
    </section>
  );
}
