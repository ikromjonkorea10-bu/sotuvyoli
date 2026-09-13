"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ProductPhoto from "@/components/products/ProductPhoto";
import { BUSINESS } from "@/lib/business";

const SHOWCASE: Array<[string, string]> = [
  ["ppr-truba-pn16", "PP-R truba"],
  ["pe-otvod", "Polietilen fiting"],
  ["zadvijka-chuyan", "Chuyan zadvijka"],
  ["boyler-oq", "Suv isitgich"],
];

export default function Hero() {
  return (
    <section className="pt-4 sm:pt-8">
      <div className="grid gap-6 sm:grid-cols-2 sm:items-center sm:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-[12.5px] font-semibold uppercase tracking-wider text-nevo-blue">
            {BUSINESS.name}
          </p>
          <h1 className="mt-2 text-[27px] font-bold leading-[1.15] tracking-tight sm:text-[38px]">
            {BUSINESS.assortment} santexnika va qurilish mahsulotlari — barchasi bir joyda
          </h1>
          <p className="mt-3 max-w-[46ch] text-[15.5px] leading-snug text-muted">
            Keng assortiment, qulay yechimlar va {BUSINESS.location} bo&apos;ylab yetkazib berish.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/catalog"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-xl bg-nevo-blue px-5 text-[15.5px] font-semibold text-white shadow-card transition-transform active:scale-[.98]"
            >
              Mahsulotlarni ko&apos;rish
              <ArrowRight size={18} aria-hidden />
            </Link>
            <Link
              href="/tanlash"
              className="inline-flex min-h-[50px] items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-[15px] font-medium text-ink transition-colors hover:bg-tintbg"
            >
              Menga mahsulot topib bering
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3"
        >
          {SHOWCASE.map(([image, title], i) => (
            <div
              key={image}
              className="aspect-square overflow-hidden rounded-xl2 border border-line bg-surface shadow-card"
            >
              <ProductPhoto
                image={image}
                title={title}
                priority={i < 2}
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
