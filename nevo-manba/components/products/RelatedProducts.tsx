"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProductPhoto from "./ProductPhoto";
import { CATEGORY_BY_NAME } from "@/data/categories";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";

type Props = { products: Product[]; category: string };

export default function RelatedProducts({ products, category }: Props) {
  if (!products.length) return null;
  const slug = CATEGORY_BY_NAME.get(category)?.slug;

  return (
    <section aria-labelledby="oxshash" className="mt-8">
      <div className="flex items-end justify-between gap-3">
        <h2 id="oxshash" className="text-[17px] font-semibold tracking-tight">
          Shu bo&apos;limdan yana
        </h2>
        {slug && (
          <Link
            href={`/catalog?category=${slug}`}
            className="-mr-2 inline-flex min-h-[44px] items-center gap-0.5 rounded-lg px-2 text-[14px] font-medium text-nevo-blue"
          >
            Hammasi
            <ChevronRight size={15} aria-hidden />
          </Link>
        )}
      </div>

      <div className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/product/${product.id}`}
            className="w-[148px] shrink-0 overflow-hidden rounded-xl2 border border-line bg-surface shadow-card"
          >
            <div className="aspect-square overflow-hidden">
              <ProductPhoto
                image={product.image}
                art={product.art}
                artLabel={product.artLabel}
                title={product.name}
              />
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-[13.5px] font-medium leading-snug">{product.name}</p>
              <p className="mt-1 text-[13px] font-bold text-ink">{formatPrice(product.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
