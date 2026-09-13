import { Check } from "lucide-react";

/**
 * Mahsulot xususiyatlari.
 *
 * Bu ro'yxatda faqat ma'lum bo'lgan narsalar turadi. Aniq bo'lmagan
 * o'lcham, material yoki brend "bog'laning" deb yozilgan — uydirilmaydi.
 */
export default function ProductFeatures({ features }: { features: string[] }) {
  if (!features.length) return null;

  return (
    <section aria-labelledby="xususiyatlar" className="mt-6">
      <h2 id="xususiyatlar" className="text-[17px] font-semibold tracking-tight">
        Xususiyatlari
      </h2>
      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {features.map((feature) => (
          <li key={feature} className="flex gap-3 px-4 py-3">
            <Check size={17} className="mt-[3px] shrink-0 text-nevo-blue" aria-hidden />
            <span className="text-[14.5px] leading-snug text-ink">{feature}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
