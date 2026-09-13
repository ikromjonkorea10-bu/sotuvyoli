import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Clock, Layers, Instagram } from "lucide-react";
import Shell from "@/components/layout/Shell";
import ContactActions from "@/components/products/ContactActions";
import ContactSticky from "@/components/contact/ContactSticky";
import { BUSINESS } from "@/lib/business";
import { buildGeneralInquiryMessage } from "@/lib/contact";

export const metadata: Metadata = {
  title: `Aloqa — ${BUSINESS.name}`,
  description: `${BUSINESS.name} bilan bog'laning. Narx, mavjudlik va yetkazib berish bo'yicha savollaringizga javob beramiz.`,
};

const FACTS = [
  { icon: MapPin, label: "Joylashuv", value: BUSINESS.location },
  { icon: Layers, label: "Assortiment", value: `${BUSINESS.assortment} mahsulot` },
  { icon: Instagram, label: "Instagram", value: `@${BUSINESS.instagram}` },
  { icon: Clock, label: "Javob vaqti", value: "Ish vaqtida javob beramiz" },
];

const STEPS = [
  "Mahsulot nomini yoki kodini yozing",
  "Mutaxassisimiz narx va mavjudlikni tekshiradi",
  "Kelishilgan holda buyurtmani rasmiylashtiramiz",
];

export default function ContactPage() {
  return (
    <Shell>
      <div className="pt-4">
        <h1 className="text-[24px] font-bold tracking-tight sm:text-[30px]">Aloqa</h1>
        <p className="mt-1.5 max-w-[52ch] text-[15px] leading-snug text-muted">
          Narx, o&apos;lcham yoki mavjudlik bo&apos;yicha savolingiz bo&apos;lsa — yozing. Kerakli
          mahsulotni topishda yordam beramiz.
        </p>

        <div className="mt-5">
          <ContactActions message={buildGeneralInquiryMessage()} />
        </div>

        <section aria-labelledby="malumot" className="mt-8">
          <h2 id="malumot" className="text-[17px] font-semibold tracking-tight">
            Qisqacha ma&apos;lumot
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {FACTS.map((fact) => {
              const Icon = fact.icon;
              return (
                <li
                  key={fact.label}
                  className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4"
                >
                  <Icon size={18} className="mt-[2px] shrink-0 text-nevo-blue" aria-hidden />
                  <div>
                    <p className="text-[13px] text-muted">{fact.label}</p>
                    <p className="mt-0.5 text-[15px] font-medium text-ink">{fact.value}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[13.5px] leading-snug text-muted">
            Aniq do&apos;kon manzili va ish vaqti kompaniya tomonidan tasdiqlangach shu yerga
            qo&apos;shiladi.
          </p>
        </section>

        <section aria-labelledby="qanday" className="mt-8">
          <h2 id="qanday" className="text-[17px] font-semibold tracking-tight">
            Qanday ishlaydi
          </h2>
          <ol className="mt-3 space-y-2">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 rounded-xl border border-line bg-surface p-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tintbg text-[12.5px] font-semibold text-nevo-blue">
                  {index + 1}
                </span>
                <span className="text-[14.5px] leading-snug text-ink">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8 rounded-xl2 border border-line bg-tintbg p-5">
          <h2 className="text-[18px] font-bold tracking-tight">Avval katalogni ko&apos;ring</h2>
          <p className="mt-1.5 text-[14.5px] leading-snug text-muted">
            Kerakli mahsulotni topsangiz, so&apos;rov matni avtomatik tayyorlanadi.
          </p>
          <Link
            href="/catalog"
            className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-surface px-5 text-[15px] font-medium text-ink shadow-card"
          >
            Katalogga o&apos;tish
          </Link>
        </section>
      </div>

      <ContactSticky />
    </Shell>
  );
}
