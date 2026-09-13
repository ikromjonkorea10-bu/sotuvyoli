"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import STATS from "@/data/stats.json";
import { hapticFeedback } from "@/lib/telegram";

/**
 * Bo'limlar qatori.
 *
 * Kompyuterda ustiga borilsa ichki bo'limlar ochiladi,
 * telefonda yon tomonga suriladigan qator bo'lib qoladi.
 */
export default function CategoryNav() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <nav aria-label="Bo'limlar" className="border-b border-line bg-surface">
      <div className="no-scrollbar mx-auto flex max-w-shell gap-1 overflow-x-auto px-5 lg:overflow-visible">
        {CATEGORIES.map((category) => {
          const count = (STATS.byCategory as Record<string, number>)[category.name] ?? 0;
          return (
            <div
              key={category.slug}
              className="relative shrink-0"
              onMouseEnter={() => setOpen(category.slug)}
              onMouseLeave={() => setOpen(null)}
            >
              <Link
                href={`/bolim/${category.slug}`}
                onClick={() => hapticFeedback()}
                className="inline-flex min-h-[46px] items-center gap-1 whitespace-nowrap px-2.5 text-[13.5px] font-medium text-ink hover:text-nevo-blue"
              >
                {category.name}
                <ChevronDown size={14} aria-hidden className="hidden text-muted lg:block" />
              </Link>

              {open === category.slug && (
                <div className="absolute left-0 top-full z-50 hidden min-w-[240px] rounded-xl border border-line bg-surface p-1.5 shadow-lift lg:block">
                  <p className="px-3 py-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted">
                    {count} ta mahsulot
                  </p>
                  {category.children.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/catalog?sub=${sub.slug}`}
                      className="block rounded-lg px-3 py-2 text-[14px] text-ink hover:bg-tintbg hover:text-nevo-blue"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
