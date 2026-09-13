import Link from "next/link";
import ProductGrid from "@/components/products/ProductGrid";
import type { CatalogItem } from "@/types/product";

type Props = {
  title: string;
  subtitle?: string;
  products: CatalogItem[];
  href?: string;
};

/** Bosh sahifadagi mahsulot bloki — sarlavha + panjara + "Hammasi". */
export default function ProductRail({ title, subtitle, products, href = "/catalog" }: Props) {
  if (!products.length) return null;

  return (
    <section className="mt-10">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[21px] font-bold tracking-tight sm:text-[26px]">{title}</h2>
          {subtitle && <p className="mt-1 text-[14px] text-muted">{subtitle}</p>}
        </div>
        <Link
          href={href}
          className="-mr-2 inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-2 text-[14.5px] font-medium text-nevo-blue"
        >
          Hammasi →
        </Link>
      </div>

      <div className="mt-4">
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
