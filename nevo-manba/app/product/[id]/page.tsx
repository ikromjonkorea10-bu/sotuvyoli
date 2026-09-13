import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/layout/Shell";
import ProductDetail from "@/components/products/ProductDetail";
import { PRODUCTS, PRODUCT_BY_ID } from "@/data/products";
import { goesWith } from "@/lib/related";
import { absolute, productJsonLd } from "@/lib/seo";
import { BUSINESS } from "@/lib/business";

type Props = { params: { id: string } };

/**
 * Statik eksport uchun majburiy: har bir mahsulot sahifasi oldindan yasaladi.
 *
 * TEZ BUILD uchun: NEVO_MAX_PRODUCT_PAGES=500 npm run build
 * (faqat birinchi 500 tasi yasaladi — dizaynni tez tekshirish uchun).
 * Haqiqiy chiqarishda o'zgaruvchi qo'yilmaydi va hammasi yasaladi.
 */
export function generateStaticParams() {
  const limit = Number(process.env.NEVO_MAX_PRODUCT_PAGES) || 0;
  const list = limit > 0 ? PRODUCTS.slice(0, limit) : PRODUCTS;
  return list.map((product) => ({ id: product.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const product = PRODUCT_BY_ID.get(params.id);
  if (!product) return { title: `Mahsulot topilmadi — ${BUSINESS.name}` };

  const title = `${product.name} — narxi va tavsifi | ${BUSINESS.name}`;
  const description =
    `${product.name} (kod: ${product.sku})${product.brand ? `, ${product.brand}` : ""}. ` +
    `${product.shortDescription}. ${BUSINESS.location} bo'ylab yetkazib berish — ` +
    "narx va mavjudlikni operatordan aniqlang.";

  return {
    title,
    description,
    alternates: { canonical: absolute(`/product/${product.id}`) },
    openGraph: {
      title,
      description,
      type: "website",
      url: absolute(`/product/${product.id}`),
      ...(product.image
        ? { images: [{ url: absolute(`/mahsulot/${product.image}.webp`), width: 900, height: 900 }] }
        : {}),
    },
  };
}

export default function ProductPage({ params }: Props) {
  const product = PRODUCT_BY_ID.get(params.id);
  if (!product) notFound();

  const related = PRODUCTS.filter(
    (p) => p.subcategory === product.subcategory && p.id !== product.id,
  ).slice(0, 8);

  const companions = goesWith(product, PRODUCTS);

  return (
    <Shell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)) }}
      />
      <ProductDetail product={product} related={related} goesWith={companions} />
    </Shell>
  );
}
