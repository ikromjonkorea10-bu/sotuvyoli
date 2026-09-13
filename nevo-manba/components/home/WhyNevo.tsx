import { Boxes, Wrench, Truck, Zap, Tags, ShieldCheck, Layers, MessagesSquare } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";

const ITEMS = [
  { icon: Boxes, title: `${BUSINESS.assortment} mahsulot`, text: "Uy, qurilish va professional ehtiyoj" },
  { icon: Layers, title: `${CATEGORIES.length} ta bo'lim`, text: "Santexnikadan qurilishgacha" },
  { icon: Tags, title: "Narx ko'rinib turadi", text: "Yashirin narx yo'q" },
  { icon: Truck, title: "Yetkazib berish", text: `${BUSINESS.location} bo'ylab` },
  { icon: Wrench, title: "Tanlashda yordam", text: "Mos variantni topib beramiz" },
  { icon: MessagesSquare, title: "Instagram va telefon", text: "Qulay yo'l bilan bog'laning" },
  { icon: Zap, title: "Tezkor javob", text: "Ish vaqtida tez javob beramiz" },
  { icon: ShieldCheck, title: `${PRODUCTS.length} ta pozitsiya`, text: "Kodi bilan aniq buyurtma" },
];

export default function WhyNevo() {
  return (
    <section className="mt-10">
      <h2 className="text-[21px] font-bold tracking-tight sm:text-[26px]">Nega NEVO GROUP?</h2>
      <ul className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="rounded-xl2 border border-line bg-surface p-3.5 shadow-card"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-tintbg text-nevo-blue">
              <Icon size={18} aria-hidden />
            </span>
            <p className="mt-2.5 text-[14px] font-semibold leading-snug">{title}</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
