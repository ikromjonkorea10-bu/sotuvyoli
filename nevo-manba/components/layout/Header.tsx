"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, Menu, Phone } from "lucide-react";
import CartButton from "./CartButton";
import { BUSINESS } from "@/lib/business";
import { getPhoneUrl } from "@/lib/contact";
import { hapticFeedback, initMiniApp } from "@/lib/telegram";
import { cn } from "@/lib/utils";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Logotip + Katalog tugmasi + keng qidiruv qatori. */
export default function Header() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    initMiniApp();
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    hapticFeedback();
    const term = q.trim();
    router.push(term ? `/catalog?search=${encodeURIComponent(term)}` : "/catalog?focus=1");
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-shadow duration-200",
        scrolled ? "border-b border-line bg-surface/95 shadow-card backdrop-blur" : "bg-surface",
      )}
    >
      <div className="mx-auto flex h-[62px] max-w-shell items-center gap-2.5 px-5 sm:gap-4">
        <Link
          href="/"
          className="-ml-1 flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-1"
          aria-label={`${BUSINESS.name} — bosh sahifa`}
        >
          <img
            src={`${BASE}/brand/nevo-logo-sm.png`}
            alt=""
            aria-hidden
            width={36}
            height={36}
            className="h-9 w-9 shrink-0"
          />
          <span className="hidden text-[16px] font-bold tracking-tight sm:inline">
            {BUSINESS.name}
          </span>
        </Link>

        <Link
          href="/catalog"
          onClick={() => hapticFeedback()}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-nevo-blue px-3.5 text-[14.5px] font-semibold text-white transition-transform active:scale-[.98] sm:px-5 sm:text-[15px]"
        >
          <Menu size={18} aria-hidden />
          Katalog
        </Link>

        <form onSubmit={submit} className="relative min-w-0 flex-1" role="search">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Mahsulot qidirish..."
            aria-label="Mahsulot qidirish"
            className="min-h-[44px] w-full rounded-xl border border-line bg-bg pl-3.5 pr-[52px] text-[14.5px] outline-none transition-shadow placeholder:text-muted focus:border-nevo-blue focus:ring-4 focus:ring-blue-100 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="submit"
            aria-label="Qidirish"
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg bg-nevo-blue text-white"
          >
            <Search size={17} aria-hidden />
          </button>
        </form>

        <CartButton />

        <a
          href={getPhoneUrl(BUSINESS.phones[0].tel)}
          onClick={() => hapticFeedback()}
          aria-label="Qo'ng'iroq qilish"
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line text-nevo-blue hover:bg-tintbg lg:flex"
        >
          <Phone size={19} aria-hidden />
        </a>
      </div>
    </header>
  );
}
