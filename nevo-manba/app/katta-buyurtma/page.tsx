import type { Metadata } from "next";
import Shell from "@/components/layout/Shell";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import BulkRequestForm from "@/components/b2b/BulkRequestForm";
import { BUSINESS } from "@/lib/business";
import { absolute } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Katta qurilish buyurtmasi — ${BUSINESS.name}`,
  description:
    `Qurilish obyekti uchun ko'p miqdorda santexnika va qurilish mahsulotlari. ` +
    `Ro'yxatni yuboring — ${BUSINESS.location} bo'ylab narx va yetkazib berish shartlarini aytamiz.`,
  alternates: { canonical: absolute("/katta-buyurtma") },
};

export default function BulkOrderPage() {
  return (
    <Shell>
      <div className="pt-4">
        <Breadcrumbs items={[{ label: "Katta buyurtma" }]} />
        <h1 className="mt-2 text-[24px] font-bold tracking-tight sm:text-[32px]">
          Katta qurilish buyurtmasi
        </h1>
        <p className="mt-2 max-w-[620px] text-[15.5px] leading-relaxed text-muted">
          Obyekt uchun bir nechta pozitsiya kerakmi? Bittalab qidirib o&apos;tirmang —
          ro&apos;yxatni yozib yuboring, narxini va qancha muddatda yig&apos;ilishini
          operatorimiz aytadi.
        </p>
      </div>

      <div className="mt-6">
        <BulkRequestForm />
      </div>
    </Shell>
  );
}
