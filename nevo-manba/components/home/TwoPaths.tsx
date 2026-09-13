import Link from "next/link";
import { Compass, HardHat, ArrowRight } from "lucide-react";

const PATHS = [
  {
    href: "/tanlash",
    icon: Compass,
    title: "Nima kerakligini bilmayapsizmi?",
    text: "Bir nechta savolga javob bering — katalogdan uchta mos variantni ko'rsatamiz.",
    cta: "Mahsulot tanlash",
    tone: "blue" as const,
  },
  {
    href: "/katta-buyurtma",
    icon: HardHat,
    title: "Obyekt uchun ko'p miqdorda kerakmi?",
    text: "Ro'yxatni bitta joyga yozing — narx va muddatni operatorimiz aytadi.",
    cta: "Katta buyurtma",
    tone: "navy" as const,
  },
];

/** Ikki yo'l: bilmaydiganga yordam, quruvchiga to'g'ridan-to'g'ri so'rov. */
export default function TwoPaths() {
  return (
    <section className="mt-10 grid gap-3 sm:grid-cols-2">
      {PATHS.map((p) => {
        const Icon = p.icon;
        const navy = p.tone === "navy";
        return (
          <Link
            key={p.href}
            href={p.href}
            className={`group flex flex-col rounded-xl2 p-5 shadow-card transition-shadow hover:shadow-lift ${
              navy ? "bg-nevo-navy text-white" : "border border-line bg-surface"
            }`}
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                navy ? "bg-white/10 text-white" : "bg-tintbg text-nevo-blue"
              }`}
            >
              <Icon size={21} aria-hidden />
            </span>
            <h2 className="mt-3.5 text-[18px] font-bold leading-snug tracking-tight sm:text-[20px]">
              {p.title}
            </h2>
            <p className={`mt-1.5 text-[14.5px] leading-snug ${navy ? "text-white/70" : "text-muted"}`}>
              {p.text}
            </p>
            <span
              className={`mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold ${
                navy ? "text-white" : "text-nevo-blue"
              }`}
            >
              {p.cta}
              <ArrowRight
                size={17}
                aria-hidden
                className="transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        );
      })}
    </section>
  );
}
