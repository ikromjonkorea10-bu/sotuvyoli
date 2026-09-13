"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, MessageCircle, Check } from "lucide-react";
import ProductGallery from "./ProductGallery";
import AvailabilityNote from "./AvailabilityNote";
import RelatedProducts from "./RelatedProducts";
import BranchAvailability from "./BranchAvailability";
import AddToCartButton from "./AddToCartButton";
import GoesWith from "./GoesWith";
import PriceInquirySheet from "./PriceInquirySheet";
import Badge from "@/components/ui/Badge";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import StickyOrderButton from "@/components/layout/StickyOrderButton";
import { CATEGORY_BY_NAME, SUBCATEGORY_BY_NAME } from "@/data/categories";
import { formatPrice } from "@/lib/format";
import { hapticFeedback } from "@/lib/telegram";
import { track } from "@/lib/analytics";
import type { Product } from "@/types/product";

type Props = { product: Product; related: Product[]; goesWith: Product[] };

export default function ProductDetail({ product, related, goesWith }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    track("product_view", { sku: product.sku, category: product.category });
  }, [product.sku, product.category]);

  const categorySlug = CATEGORY_BY_NAME.get(product.category)?.slug;
  const subSlug = SUBCATEGORY_BY_NAME.get(product.subcategory)?.slug;

  return (
    <>
      <div className="pt-3">
        <Breadcrumbs
          items={[
            { label: "Katalog", href: "/catalog" },
            ...(categorySlug
              ? [{ label: product.category, href: `/catalog?category=${categorySlug}` }]
              : []),
            ...(subSlug ? [{ label: product.subcategory, href: `/catalog?sub=${subSlug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <Link
        href={categorySlug ? `/catalog?category=${categorySlug}` : "/catalog"}
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-[14.5px] font-medium text-muted hover:text-ink"
      >
        <ChevronLeft size={18} aria-hidden />
        Katalogga qaytish
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="mt-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
          <ProductGallery
            image={product.image}
            art={product.art}
            artLabel={product.artLabel}
            title={product.name}
          />

          <div className="mt-5 lg:mt-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge>{product.subcategory}</Badge>
              {product.brand && <Badge tone="muted">{product.brand}</Badge>}
            </div>

            <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-tight sm:text-[28px]">
              {product.name}
            </h1>

            <p className="mt-2 text-[15.5px] leading-relaxed text-muted">
              {product.shortDescription}
            </p>

            {/* Narx bloki */}
            <div className="mt-5 rounded-xl2 border border-line bg-surface p-4 shadow-card">
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                <p className="text-[28px] font-bold leading-none tracking-tight">
                  {formatPrice(product.price)}
                </p>
                <p className="text-[14px] text-muted">/ 1 {product.unit}</p>
              </div>
              {/*
                Narxlar endi NEVO GROUP praysidan — "namuna narx" emas.
                Lekin prays yangilanib turadi, shuning uchun sayt narxni
                KAFOLATLAMAYDI: oxirgi so'zni operator aytadi.
              */}
              <p className="mt-2 text-[13px] leading-snug text-muted">
                NEVO GROUP praysidagi narx. Miqdorga qarab chegirma bo&apos;lishi mumkin —
                buyurtmadan oldin operator aniq narxni tasdiqlaydi.
              </p>

              <div className="mt-3.5">
                <AddToCartButton product={product} variant="full" />
              </div>

              <button
                type="button"
                onClick={() => {
                  hapticFeedback("medium");
                  setSheetOpen(true);
                }}
                className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 text-[15px] font-medium text-ink transition-colors hover:bg-tintbg"
              >
                <MessageCircle size={17} aria-hidden />
                Shu mahsulot bo&apos;yicha so&apos;rash
              </button>

              <p className="mt-2.5 text-center text-[12.5px] text-muted">
                Mahsulot kodi: <span className="font-medium text-ink">{product.sku}</span>
              </p>
            </div>

            {/* Xususiyatlar */}
            {product.features.length > 0 && (
              <section aria-labelledby="xususiyatlar" className="mt-6">
                <h2 id="xususiyatlar" className="text-[17px] font-semibold tracking-tight">
                  Nima bilan yaxshi
                </h2>
                <ul className="mt-3 space-y-2">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <Check size={17} className="mt-[3px] shrink-0 text-nevo-blue" aria-hidden />
                      <span className="text-[14.5px] leading-snug text-ink">{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Texnik jadval */}
            {product.specs.length > 0 && (
              <section aria-labelledby="texnik" className="mt-6">
                <h2 id="texnik" className="text-[17px] font-semibold tracking-tight">
                  Texnik ma&apos;lumot
                </h2>
                <dl className="mt-3 overflow-hidden rounded-xl border border-line">
                  {product.specs.map((spec, i) => (
                    <div
                      key={spec.label}
                      className={`flex gap-3 px-4 py-2.5 text-[14px] ${
                        i % 2 === 0 ? "bg-surface" : "bg-tintbg"
                      }`}
                    >
                      <dt className="w-[42%] shrink-0 text-muted">{spec.label}</dt>
                      <dd className="font-medium text-ink">{spec.value}</dd>
                    </div>
                  ))}
                  <div
                    className={`flex gap-3 px-4 py-2.5 text-[14px] ${
                      product.specs.length % 2 === 0 ? "bg-surface" : "bg-tintbg"
                    }`}
                  >
                    <dt className="w-[42%] shrink-0 text-muted">O&apos;lchov birligi</dt>
                    <dd className="font-medium text-ink">{product.unit}</dd>
                  </div>
                </dl>
              </section>
            )}

            <BranchAvailability sku={product.sku} />

            <AvailabilityNote availability={product.availability} />
          </div>
        </div>

        <GoesWith products={goesWith} />

        <RelatedProducts products={related} category={product.category} />
      </motion.div>

      <PriceInquirySheet product={sheetOpen ? product : null} onClose={() => setSheetOpen(false)} />
      <StickyOrderButton label="Buyurtma berish" onClick={() => setSheetOpen(true)} />
    </>
  );
}
