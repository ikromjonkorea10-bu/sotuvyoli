import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductPhoto from "@/components/products/ProductPhoto";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";

/** Har bir bo'limga o'sha bo'limdagi haqiqiy mahsulot rasmi. */
const PHOTO_FOR: Record<string, string> = {
  "truba-va-fitinglar": "pe-otvod",
  "zapor-armatura": "zadvijka-chuyan",
  "yongin-jihozlari": "yongin-gidrant",
  "isitish-tizimi": "boyler-oq",
  "elektr-jihozlari": "ktp-ktps",
};

/** Yangi bo'lim qo'shilsa — o'sha bo'limdagi birinchi rasmni oladi. */
function photoFor(categorySlug: string, categoryName: string) {
  return (
    PHOTO_FOR[categorySlug] ??
    PRODUCTS.find((p) => p.category === categoryName && p.image)?.image
  );
}

export default function PopularSections() {
  return (
    <section className="mt-10">
      <h2 className="text-[21px] font-bold tracking-tight sm:text-[26px]">Mashhur bo&apos;limlar</h2>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Katta urg'u plitkasi */}
        <Link
          href="/catalog?sort=arzon"
          className="group relative row-span-2 flex flex-col justify-between overflow-hidden rounded-xl2 bg-nevo-navy p-5 text-white shadow-card"
        >
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-white/60">
              Katalog
            </p>
            <p className="mt-2 text-[24px] font-bold leading-[1.15] sm:text-[28px]">
              {PRODUCTS.length} ta mahsulot narxi bilan
            </p>
            <p className="mt-2 text-[14px] leading-snug text-white/70">
              Qidiring, narx bo&apos;yicha saralang, to&apos;g&apos;ridan-to&apos;g&apos;ri
              buyurtma bering.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-semibold">
            Katalogga o&apos;tish
            <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        {CATEGORIES.map((category) => {
          const count = PRODUCTS.filter((p) => p.category === category.name).length;
          return (
            <Link
              key={category.slug}
              href={`/bolim/${category.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl2 border border-line bg-surface shadow-card transition-shadow hover:shadow-lift"
            >
              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[14.5px] font-semibold leading-snug group-hover:text-nevo-blue">
                  {category.name}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted">
                  {category.hint}
                </p>
                <p className="mt-1.5 text-[12px] font-medium text-nevo-blue">{count} ta mahsulot</p>
              </div>
              <div className="h-[104px] overflow-hidden bg-tintbg sm:h-[124px]">
                <div className="h-full w-full transition-transform duration-300 group-hover:scale-105">
                  <ProductPhoto
                    image={photoFor(category.slug, category.name)}
                    title={category.name}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
