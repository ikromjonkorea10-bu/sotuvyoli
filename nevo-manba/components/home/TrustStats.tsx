import { Boxes, Truck, PhoneCall } from "lucide-react";
import { BUSINESS } from "@/lib/business";

const ITEMS = [
  { icon: Boxes, title: BUSINESS.assortment, text: "Mahsulot" },
  { icon: Truck, title: BUSINESS.location, text: "bo'ylab yetkazib berish" },
  { icon: PhoneCall, title: "Tezkor", text: "buyurtma va aloqa" },
];

export default function TrustStats() {
  return (
    <section className="mt-6">
      <ul className="grid grid-cols-3 gap-2">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="rounded-xl border border-line bg-surface px-3 py-3 text-center shadow-card"
          >
            <Icon size={18} className="mx-auto text-nevo-blue" aria-hidden />
            <p className="mt-1.5 text-[14px] font-semibold leading-tight">{title}</p>
            <p className="mt-0.5 text-[11.5px] leading-tight text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
