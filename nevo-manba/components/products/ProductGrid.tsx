"use client";

import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import ProductRow from "./ProductRow";
import type { CatalogItem } from "@/types/product";

export type ViewMode = "grid" | "list";

type Props = {
  products: CatalogItem[];
  view?: ViewMode;
};

export default function ProductGrid({ products, view = "grid" }: Props) {
  return (
    <motion.div
      className={
        view === "grid"
          ? "grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4"
          : "grid grid-cols-1 gap-3"
      }
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }}
    >
      {products.map((product, i) => (
        <motion.div
          key={product.id}
          variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.22 }}
          className="h-full"
        >
          {view === "grid" ? (
            <ProductCard product={product} priority={i < 4} />
          ) : (
            <ProductRow product={product} />
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}
