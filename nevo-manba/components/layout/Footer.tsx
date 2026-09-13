"use client";

import Link from "next/link";
import { Instagram, Phone, MapPin } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { getInstagramUrl, getPhoneUrl } from "@/lib/contact";
import { CATEGORIES } from "@/data/categories";
import { hapticFeedback, openExternal } from "@/lib/telegram";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface">
      <div className="mx-auto max-w-shell px-5 py-8">
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {/* Kompaniya */}
          <div>
            <div className="flex items-center gap-2">
              <img
                src={`${BASE}/brand/nevo-logo-sm.png`}
                alt=""
                aria-hidden
                width={36}
                height={36}
                className="h-9 w-9"
              />
              <span className="text-[16px] font-bold tracking-tight">{BUSINESS.name}</span>
            </div>
            <p className="mt-2.5 max-w-[36ch] text-[13.5px] leading-snug text-muted">
              {BUSINESS.tagline}. {BUSINESS.assortment} mahsulot.
            </p>

            <ul className="mt-3.5 space-y-2 text-[14px]">
              <li className="flex items-start gap-2 text-muted">
                <MapPin size={16} className="mt-[3px] shrink-0 text-nevo-blue" aria-hidden />
                {BUSINESS.location} bo&apos;ylab yetkazib berish
              </li>
              {BUSINESS.phones.map((phone) => (
                <li key={phone.tel}>
                  <a
                    href={getPhoneUrl(phone.tel)}
                    onClick={() => hapticFeedback()}
                    className="inline-flex min-h-[40px] items-center gap-2 font-medium text-ink hover:text-nevo-blue"
                  >
                    <Phone size={16} className="shrink-0 text-nevo-blue" aria-hidden />
                    {phone.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    hapticFeedback();
                    openExternal(getInstagramUrl());
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 font-medium text-ink hover:text-nevo-blue"
                >
                  <Instagram size={16} className="shrink-0 text-nevo-blue" aria-hidden />
                  @{BUSINESS.instagram}
                </button>
              </li>
            </ul>
          </div>

          {/* Bo'limlar */}
          <nav aria-labelledby="f-bolimlar">
            <h3 id="f-bolimlar" className="text-[14px] font-semibold">
              Bo&apos;limlar
            </h3>
            <ul className="mt-2.5 space-y-0.5">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/bolim/${c.slug}`}
                    className="inline-flex min-h-[40px] items-center text-[13.5px] text-muted hover:text-nevo-blue"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Xaridorga */}
          <nav aria-labelledby="f-xarid">
            <h3 id="f-xarid" className="text-[14px] font-semibold">
              Xaridorga
            </h3>
            <ul className="mt-2.5 space-y-0.5">
              {[
                { href: "/catalog", label: "Butun katalog" },
                { href: "/tanlash", label: "Menga mos mahsulotni toping" },
                { href: "/katta-buyurtma", label: "Katta qurilish buyurtmasi" },
                { href: "/savat", label: "Savat" },
                { href: "/aloqa", label: "Qanday buyurtma beriladi" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[40px] items-center text-[13.5px] text-muted hover:text-nevo-blue"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Aloqa */}
          <div>
            <h3 className="text-[14px] font-semibold">Savolingiz bormi?</h3>
            <p className="mt-2.5 text-[13.5px] leading-snug text-muted">
              Kerakli mahsulotni topishda yordam beramiz — yozing yoki qo&apos;ng&apos;iroq qiling.
            </p>
            <Link
              href="/aloqa"
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-nevo-blue px-4 text-[14.5px] font-semibold text-white"
            >
              Biz bilan bog&apos;lanish
            </Link>
          </div>
        </div>

        <div className="mt-7 border-t border-line pt-5 text-[12.5px] leading-snug text-muted">
          <p>
            © {new Date().getFullYear()} {BUSINESS.name}. Barcha huquqlar himoyalangan.
          </p>
          <p className="mt-1.5">
            Narxlar va rasmlar NEVO GROUP praysidan olingan. Prays vaqti-vaqti bilan
            yangilanadi — aniq narx va mavjudlikni operatorimiz tasdiqlaydi.
          </p>
        </div>
      </div>
    </footer>
  );
}
