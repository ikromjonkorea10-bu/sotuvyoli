import { Suspense } from "react";
import Shell from "@/components/layout/Shell";
import CatalogView from "@/components/catalog/CatalogView";
import CatalogFallback from "@/components/catalog/CatalogFallback";
import { PRODUCTS } from "@/data/products";

export const metadata = {
  title: "Katalog — NEVO GROUP",
  description: `${PRODUCTS.length} ta santexnika va qurilish mahsuloti. Qidiring, bo'lim va narx bo'yicha saralang.`,
};

export default function CatalogPage() {
  return (
    <Shell>
      <Suspense fallback={<CatalogFallback />}>
        <CatalogView />
      </Suspense>
    </Shell>
  );
}
