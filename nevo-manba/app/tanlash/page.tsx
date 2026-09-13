import type { Metadata } from "next";
import Shell from "@/components/layout/Shell";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import ProductFinder from "@/components/finder/ProductFinder";
import { BUSINESS } from "@/lib/business";
import { absolute } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Menga mos mahsulotni toping — ${BUSINESS.name}`,
  description:
    "Nima kerakligini bilmayapsizmi? Bir nechta savolga javob bering — katalogdan " +
    "uchta mos variantni ko'rsatamiz: sizga mos, muqobil va arzonrog'i.",
  alternates: { canonical: absolute("/tanlash") },
};

export default function FinderPage() {
  return (
    <Shell>
      <div className="pt-4">
        <Breadcrumbs items={[{ label: "Mahsulot tanlash" }]} />
        <h1 className="mt-2 text-[24px] font-bold tracking-tight sm:text-[32px]">
          Nima kerakligini bilmayapsizmi?
        </h1>
        <p className="mt-2 max-w-[620px] text-[15.5px] leading-relaxed text-muted">
          Bir nechta savol — va katalogdan uchta variant chiqaramiz. Bilmagan
          savolingizni o&apos;tkazib yuborsangiz ham bo&apos;ladi.
        </p>
      </div>

      <div className="mt-6">
        <ProductFinder />
      </div>
    </Shell>
  );
}
