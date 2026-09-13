"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ProductPhoto from "./ProductPhoto";
import AddToCartButton from "./AddToCartButton";
import Badge from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/types/product";

type Props = { product: CatalogItem; priority?: boolean };

export default function ProductCard({ product, priority }: Props) {
  return (
    <motion.article
      whileTap={{ scale: 0.98 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl2 border border-line bg-surface shadow-card transition-shadow hover:shadow-lift"
    >
      {/* Butun kartochka bosiladi — kichkina matn havolasi emas */}
      <Link
        href={`/product/${product.id}`}
        className="absolute inset-0 z-0 rounded-xl2"
        aria-label={`${product.name} — batafsil`}
      >
        <span className="sr-only">{product.name}</span>
      </Link>

      <div className="pointer-events-none aspect-square overflow-hidden">
        <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]">
          <ProductPhoto
            image={product.image}
            art={product.art}
            artLabel={product.artLabel}
            title={product.name}
            priority={priority}
          />
        </div>
      </div>

      <div className="pointer-events-none flex flex-1 flex-col p-3.5">
        <div className="flex items-center gap-1.5">
          <Badge>{product.subcategory}</Badge>
          {product.brand && <Badge tone="muted">{product.brand}</Badge>}
        </div>

        <h3 className="mt-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-nevo-blue">
          {product.name}
        </h3>

        <p className="mt-2 text-[17px] font-bold leading-none tracking-tight text-ink">
          {formatPrice(product.price)}
        </p>
        <p className="mt-1 mb-3 text-[12.5px] text-muted">
          1 {product.unit} · {product.sku}
        </p>

        <div className="pointer-events-auto relative z-10 mt-auto">
          <AddToCartButton product={product} />
        </div>
      </div>
    </motion.article>
  );
}
