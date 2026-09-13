"use client";

import { useState } from "react";
import Sheet from "@/components/ui/Sheet";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Facets } from "@/lib/catalog-client";

export type Filters = {
  category: string | null;
  subcategory: string | null;
  brand: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  size: string | null;
  material: string | null;
  onlyAvailable: boolean;
};

export const EMPTY_FILTERS: Filters = {
  category: null,
  subcategory: null,
  brand: null,
  minPrice: null,
  maxPrice: null,
  size: null,
  material: null,
  onlyAvailable: false,
};

type Props = {
  open: boolean;
  onClose: () => void;
  value: Filters;
  onApply: (next: Filters) => void;
  /** Bo'lim ro'yxati (katalogdan kelgan). */
  categories: string[];
  /** Tanlangan holatga mos dinamik filtrlar. */
  facets: Facets;
  /** Tanlanayotgan filtr uchun natija sonini hisoblaydi (jonli). */
  countFor: (filters: Filters) => number;
  priceMin: number;
  priceMax: number;
};

const PRICE_STEPS: Array<{ label: string; min: number | null; max: number | null }> = [
  { label: "Hammasi", min: null, max: null },
  { label: "50 000 so'mgacha", min: null, max: 50000 },
  { label: "50 000 – 300 000", min: 50000, max: 300000 },
  { label: "300 000 – 1 mln", min: 300000, max: 1000000 },
  { label: "1 mln dan yuqori", min: 1000000, max: null },
];

export default function FilterSheet({
  open, onClose, value, onApply,
  categories, facets, countFor, priceMin, priceMax,
}: Props) {
  const [draft, setDraft] = useState<Filters>(value);

  // Panel ochilganda tashqi holatdan boshlanadi
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(value);
  }

  const chip = (active: boolean) =>
    cn(
      "min-h-[40px] rounded-lg border px-3 text-[13.5px] font-medium transition-colors",
      active
        ? "border-nevo-blue bg-nevo-blue text-white"
        : "border-line bg-surface text-ink hover:bg-tintbg",
    );

  const section = (
    title: string,
    options: Array<{ value: string; count: number }>,
    current: string | null,
    set: (next: string | null) => void,
  ) =>
    options.length > 1 && (
      <section className="mt-5">
        <h3 className="text-[13px] font-semibold uppercase tracking-wide text-muted">{title}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={chip(!current)} onClick={() => set(null)}>
            Hammasi
          </button>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              className={chip(current === o.value)}
              onClick={() => set(current === o.value ? null : o.value)}
            >
              {o.value}
              <span className={cn("ml-1.5 text-[12px]", current === o.value ? "text-white/70" : "text-muted")}>
                {o.count}
              </span>
            </button>
          ))}
        </div>
      </section>
    );

  return (
    <Sheet open={open} onClose={onClose} title="Filtr">
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        <section>
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-muted">Bo&apos;lim</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={chip(!draft.category)}
              onClick={() => setDraft({ ...draft, category: null, subcategory: null })}
            >
              Hammasi
            </button>
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                className={chip(draft.category === name)}
                onClick={() =>
                  setDraft({
                    ...draft,
                    category: draft.category === name ? null : name,
                    subcategory: null,
                  })
                }
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        {section("Ichki bo'lim", facets.subcategories, draft.subcategory,
          (next) => setDraft({ ...draft, subcategory: next }))}

        <section className="mt-5">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-muted">Narx</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRICE_STEPS.map((step) => (
              <button
                key={step.label}
                type="button"
                className={chip(draft.minPrice === step.min && draft.maxPrice === step.max)}
                onClick={() => setDraft({ ...draft, minPrice: step.min, maxPrice: step.max })}
              >
                {step.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-muted">
            Katalogdagi narxlar: {formatPrice(priceMin)} – {formatPrice(priceMax)}
          </p>
        </section>

        {section("O'lcham", facets.sizes, draft.size,
          (next) => setDraft({ ...draft, size: next }))}
        {section("Material", facets.materials, draft.material,
          (next) => setDraft({ ...draft, material: next }))}
        {section("Brend", facets.brands, draft.brand,
          (next) => setDraft({ ...draft, brand: next }))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => {
            setDraft(EMPTY_FILTERS);
            onApply(EMPTY_FILTERS);
          }}
          className="min-h-[48px] rounded-xl border border-line bg-surface text-[15px] font-medium text-ink"
        >
          Tozalash
        </button>
        <button
          type="button"
          onClick={() => {
            onApply(draft);
            onClose();
          }}
          className="min-h-[48px] rounded-xl bg-nevo-blue text-[15px] font-semibold text-white"
        >
          Ko&apos;rsatish ({countFor(draft)})
        </button>
      </div>
    </Sheet>
  );
}
