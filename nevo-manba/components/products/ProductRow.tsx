"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ProductPhoto from "./ProductPhoto";
import AddToCartButton from "./AddToCartButton";
import Badge from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/types/product";

type Props = { product: CatalogItem };

/** Ro'yxat ko'rinishi — bir qatorda ko'proq ma'lumot sig'adi. */
export default function ProductRow({ product }: Props) {
  return (
    <motion.article
      whileTap={{ scale: 0.995 }}
      className="group relative flex gap-3 overflow-hidden rounded-xl2 border border-line bg-surface p-3 shadow-card transition-shadow hover:shadow-lift"
    >
      <Link
        href={`/product/${product.id}`}
        className="absolute inset-0 z-0 rounded-xl2"
        aria-label={`${product.name} — batafsil`}
      >
        <span className="sr-only">{product.name}</span>
      </Link>

      <div className="pointer-events-none h-[104px] w-[104px] shrink-0 overflow-hidden rounded-lg sm:h-[128px] sm:w-[128px]">
        <ProductPhoto
          image={product.image}
          art={product.art}
          artLabel={product.artLabel}
          title={product.name}
        />
      </div>

      <div className="pointer-events-none flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge>{product.subcategory}</Badge>
          {product.brand && <Badge tone="muted">{product.brand}</Badge>}
        </div>

        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug transition-colors group-hover:text-nevo-blue">
          {product.name}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-muted">{product.shortDescription}</p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-[17px] font-bold leading-none tracking-tight">
              {formatPrice(product.price)}
            </p>
            <p className="mt-1 text-[12px] text-muted">
              1 {product.unit} · {product.sku}
            </p>
          </div>
          <div className="pointer-events-auto relative z-10 w-[150px] shrink-0">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
