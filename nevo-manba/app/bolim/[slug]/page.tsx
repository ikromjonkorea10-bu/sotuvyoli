import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Shell from "@/components/layout/Shell";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import ProductGrid from "@/components/products/ProductGrid";
import { CATEGORIES, CATEGORY_BY_SLUG } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { BUSINESS } from "@/lib/business";
import { formatPrice } from "@/lib/format";
import { absolute } from "@/lib/seo";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const category = CATEGORY_BY_SLUG.get(params.slug);
  if (!category) return { title: `Bo'lim topilmadi — ${BUSINESS.name}` };

  const items = PRODUCTS.filter((p) => p.category === category.name);
  const title = `${category.name} — narxlari | ${BUSINESS.name}`;
  const description =
    `${category.name}: ${items.length} ta mahsulot narxi bilan. ${category.hint}. ` +
    `${BUSINESS.location} bo'ylab yetkazib berish, aniq narxni operatordan so'rang.`;

  return {
    title,
    description,
    alternates: { canonical: absolute(`/bolim/${category.slug}`) },
    openGraph: { title, description, type: "website", url: absolute(`/bolim/${category.slug}`) },
  };
}

/**
 * Bo'lim sahifasi.
 *
 * Serverda to'liq chiziladi — mahsulot nomlari va narxlari HTML ichida
 * bo'ladi, ya'ni Google ham, JS o'chirilgan brauzer ham ko'radi.
 */
export default function CategoryPage({ params }: Props) {
  const category = CATEGORY_BY_SLUG.get(params.slug);
  if (!category) notFound();

  const items = PRODUCTS.filter((p) => p.category === category.name);
  if (items.length === 0) notFound();

  const prices = items.map((p) => p.price);
  const cheapest = Math.min(...prices);
  const priciest = Math.max(...prices);

  const bySub = category.children
    .map((sub) => ({
      sub,
      items: items.filter((p) => p.subcategory === sub.name),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <Shell>
      <div className="pt-4">
        <Breadcrumbs items={[{ label: "Katalog", href: "/catalog" }, { label: category.name }]} />

        <h1 className="mt-2 text-[24px] font-bold tracking-tight sm:text-[32px]">
          {category.name}
        </h1>
        <p className="mt-2 max-w-[640px] text-[15.5px] leading-relaxed text-muted">
          {category.hint}. Katalogda {items.length} ta pozitsiya, narxlari{" "}
          {formatPrice(cheapest)} dan {formatPrice(priciest)} gacha. Aniq narx va
          mavjudlikni operatorimiz tasdiqlaydi.
        </p>

        {/* Ichki bo'limlar — ichki havolalar SEO uchun ham foydali */}
        <nav aria-label="Ichki bo'limlar" className="mt-4 flex flex-wrap gap-2">
          {bySub.map(({ sub, items: subItems }) => (
            <Link
              key={sub.slug}
              href={`/catalog?sub=${sub.slug}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[13.5px] font-medium text-ink transition-colors hover:bg-tintbg"
            >
              {sub.name}
              <span className="text-[12px] text-muted">{subItems.length}</span>
            </Link>
          ))}
        </nav>

        <Link
          href={`/catalog?category=${category.slug}`}
          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-nevo-blue"
        >
          Filtr va saralash bilan ko&apos;rish
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>

      {bySub.map(({ sub, items: subItems }) => (
        <section key={sub.slug} className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-[19px] font-bold tracking-tight sm:text-[22px]">{sub.name}</h2>
            <Link
              href={`/catalog?sub=${sub.slug}`}
              className="-mr-2 inline-flex min-h-[44px] shrink-0 items-center px-2 text-[14px] font-medium text-nevo-blue"
            >
              Hammasi ({subItems.length}) →
            </Link>
          </div>
          <div className="mt-3">
            <ProductGrid products={subItems.slice(0, 8)} />
          </div>
        </section>
      ))}

      <section className="mt-10 rounded-xl2 border border-line bg-surface p-5">
        <h2 className="text-[17px] font-bold tracking-tight">Boshqa bo&apos;limlar</h2>
        <nav aria-label="Boshqa bo'limlar" className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
            <Link
              key={c.slug}
              href={`/bolim/${c.slug}`}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-line px-3 text-[13.5px] font-medium text-ink transition-colors hover:bg-tintbg"
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </section>
    </Shell>
  );
}
