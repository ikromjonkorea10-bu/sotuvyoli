import { PackageSearch, Boxes } from "lucide-react";
import type { Availability } from "@/types/product";

/**
 * Mavjudlik haqida.
 *
 * MUHIM: bu yerda hech qachon "omborda 12 ta bor" kabi son ko'rsatilmaydi.
 * Haqiqiy ombor ma'lumoti yo'q — shuning uchun faqat xavfsiz til ishlatiladi.
 */
export default function AvailabilityNote({ availability }: { availability: Availability }) {
  const inStock = availability === "available";
  const Icon = inStock ? Boxes : PackageSearch;

  return (
    <div className="mt-6 flex gap-3 rounded-xl border border-line bg-tintbg p-4">
      <Icon size={18} className="mt-[2px] shrink-0 text-nevo-blue" aria-hidden />
      <div>
        <p className="text-[15px] font-medium text-ink">
          {inStock ? "Odatda mavjud" : "Mavjudligini tekshiring"}
        </p>
        <p className="mt-1 text-[14px] leading-snug text-muted">
          {inStock
            ? "Bu mahsulot assortimentimizda doimiy turadi. Aniq qoldiq va o'lcham bo'yicha yozib so'rang — mutaxassisimiz tekshirib javob beradi."
            : "Bu mahsulot bo'yicha aniq holatni mutaxassisimiz tekshiradi. Yozing — mavjud variantlarni aytib beramiz."}
        </p>
      </div>
    </div>
  );
}
