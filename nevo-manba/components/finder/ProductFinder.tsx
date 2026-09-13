"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, Trophy, Shuffle, Tag, Info } from "lucide-react";
import ProductPhoto from "@/components/products/ProductPhoto";
import AddToCartButton from "@/components/products/AddToCartButton";
import { loadCatalog, selectRows, buildFacets, type Catalog, type Row } from "@/lib/catalog-client";
import { CATEGORY_BY_NAME, SUBCATEGORY_BY_NAME } from "@/data/categories";
import { formatPrice } from "@/lib/format";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Mahsulot topuvchi.
 *
 * Bu SUN'IY INTELLEKT EMAS va shunday deb ko'rsatilmaydi. Bu —
 * savollarga qarab katalogni filtrlaydigan oddiy, tushunarli mantiq.
 * Shuning uchun natija har doim takrorlanadi va tekshirib bo'ladi.
 */

type Answers = {
  category: string | null;
  subcategory: string | null;
  size: string | null;
  qty: number | null;
  budget: number | null;
};

const EMPTY: Answers = { category: null, subcategory: null, size: null, qty: null, budget: null };

const QTY_OPTIONS = [
  { label: "1–5 ta", value: 5 },
  { label: "5–20 ta", value: 20 },
  { label: "20–100 ta", value: 100 },
  { label: "100 dan ko'p", value: 500 },
];

const BUDGET_OPTIONS = [
  { label: "Eng arzoni bo'lsin", value: 50000 },
  { label: "O'rtacha", value: 300000 },
  { label: "Sifatliroq bo'lsin", value: 0 },
];

export default function ProductFinder() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY);

  useEffect(() => {
    loadCatalog().then(setCatalog).catch(() => setCatalog(null));
  }, []);

  const pool = useMemo(
    () =>
      catalog
        ? selectRows(catalog, {
            category: answers.category,
            subcategory: answers.subcategory,
            size: answers.size,
            sort: "mos",
          })
        : [],
    [catalog, answers],
  );

  const facets = useMemo(
    () =>
      catalog
        ? buildFacets(
            selectRows(catalog, { category: answers.category, subcategory: answers.subcategory }),
          )
        : null,
    [catalog, answers.category, answers.subcategory],
  );

  const subFacets = useMemo(
    () => (catalog ? buildFacets(selectRows(catalog, { category: answers.category })) : null),
    [catalog, answers.category],
  );

  /** Uchta variant: eng mos, muqobil, arzonroq. Hammasi haqiqiy katalogdan. */
  const picks = useMemo(() => {
    if (pool.length === 0) return null;

    const byPrice = pool.slice().sort((a, b) => a.price - b.price);
    const cheapest = byPrice[0];

    // "Eng mos": byudjet tanlangan bo'lsa o'shanga yaqin, aks holda o'rtacha narxli
    let best: Row;
    if (answers.budget && answers.budget > 0) {
      best = pool.reduce((acc, p) =>
        Math.abs(p.price - answers.budget!) < Math.abs(acc.price - answers.budget!) ? p : acc,
      );
    } else if (answers.budget === 0) {
      best = byPrice[byPrice.length - 1]; // "sifatliroq bo'lsin"
    } else {
      best = byPrice[Math.floor(byPrice.length / 2)];
    }

    const alternative =
      pool.find((p) => p.id !== best.id && p.brand && p.brand !== best.brand) ??
      pool.find((p) => p.id !== best.id && p.subcategory !== best.subcategory) ??
      pool.find((p) => p.id !== best.id);

    const budget = cheapest.id !== best.id && cheapest.id !== alternative?.id ? cheapest : undefined;

    return { best, alternative, budget, total: pool.length };
  }, [pool, answers.budget]);

  const steps = [
    {
      title: "Nima ustida ishlayapsiz?",
      hint: "Bo'limni tanlang",
      options: (catalog?.cats ?? []).map((c) => ({ label: c, value: c })),
      current: answers.category,
      set: (v: string | null) => setAnswers({ ...EMPTY, category: v }),
    },
    {
      title: "Aniqroq nima kerak?",
      hint: "Bilmasangiz — o'tkazib yuboring",
      options: (subFacets?.subcategories ?? []).map((s) => ({
        label: `${s.value} (${s.count})`,
        value: s.value,
      })),
      current: answers.subcategory,
      set: (v: string | null) => setAnswers((a) => ({ ...a, subcategory: v, size: null })),
    },
    {
      title: "O'lchami ma'lummi?",
      hint: "Bilmasangiz — o'tkazib yuboring, operator aniqlaydi",
      options: (facets?.sizes ?? []).map((s) => ({ label: `${s.value} (${s.count})`, value: s.value })),
      current: answers.size,
      set: (v: string | null) => setAnswers((a) => ({ ...a, size: v })),
    },
    {
      title: "Qancha kerak?",
      hint: "Taxminan — miqdorga qarab narx o'zgarishi mumkin",
      options: QTY_OPTIONS.map((q) => ({ label: q.label, value: String(q.value) })),
      current: answers.qty != null ? String(answers.qty) : null,
      set: (v: string | null) => setAnswers((a) => ({ ...a, qty: v ? Number(v) : null })),
    },
    {
      title: "Narx bo'yicha nima muhim?",
      hint: "Ixtiyoriy",
      options: BUDGET_OPTIONS.map((b) => ({ label: b.label, value: String(b.value) })),
      current: answers.budget != null ? String(answers.budget) : null,
      set: (v: string | null) => setAnswers((a) => ({ ...a, budget: v ? Number(v) : null })),
    },
  ];

  const done = step >= steps.length;
  const active = steps[Math.min(step, steps.length - 1)];

  if (!catalog) {
    return (
      <div className="rounded-xl2 border border-line bg-surface p-6 text-center text-[15px] text-muted">
        Katalog yuklanyapti...
      </div>
    );
  }

  // Natijadan katalogga o'tish havolasi — o'sha filtr bilan ochiladi
  const catalogParams = new URLSearchParams();
  if (answers.subcategory) {
    const slug = SUBCATEGORY_BY_NAME.get(answers.subcategory)?.slug;
    if (slug) catalogParams.set("sub", slug);
  } else if (answers.category) {
    const slug = CATEGORY_BY_NAME.get(answers.category)?.slug;
    if (slug) catalogParams.set("category", slug);
  }
  const catalogHref = catalogParams.toString()
    ? `/catalog?${catalogParams.toString()}`
    : "/catalog";

  if (done && picks) {
    const cards: Array<{ row: Row | undefined; label: string; icon: typeof Trophy; why: string }> = [
      {
        row: picks.best,
        label: "Sizga mos",
        icon: Trophy,
        why: answers.budget === 0 ? "Tanlangan guruhdagi eng qimmat (odatda sifatliroq)"
          : answers.budget ? "Belgilagan narx darajangizga eng yaqini"
          : "Tanlovingizga mos, o'rtacha narxdagi variant",
      },
      { row: picks.alternative, label: "Muqobil", icon: Shuffle, why: "Boshqa brend yoki turdagi variant" },
      { row: picks.budget, label: "Arzonroq", icon: Tag, why: "Shu tanlovdagi eng arzon narx" },
    ];

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14.5px] text-muted">
            Tanlovingizga <span className="font-semibold text-ink">{picks.total} ta</span> mahsulot
            mos keldi. Shulardan:
          </p>
          <button
            type="button"
            onClick={() => {
              setAnswers(EMPTY);
              setStep(0);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line px-3 text-[13.5px] font-medium"
          >
            <RotateCcw size={14} aria-hidden />
            Boshidan
          </button>
        </div>

        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {cards.filter((c) => c.row).map((c) => {
            const row = c.row!;
            const Icon = c.icon;
            return (
              <li
                key={c.label}
                className={cn(
                  "flex flex-col overflow-hidden rounded-xl2 border bg-surface shadow-card",
                  c.label === "Sizga mos" ? "border-nevo-blue" : "border-line",
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold",
                    c.label === "Sizga mos" ? "bg-nevo-blue text-white" : "bg-tintbg text-ink",
                  )}
                >
                  <Icon size={14} aria-hidden />
                  {c.label}
                </div>

                <Link href={`/product/${row.id}`} className="aspect-square overflow-hidden">
                  <ProductPhoto image={row.image} art={row.art} artLabel={row.artLabel} title={row.name} />
                </Link>

                <div className="flex flex-1 flex-col p-3">
                  <Link href={`/product/${row.id}`}>
                    <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug hover:text-nevo-blue">
                      {row.name}
                    </h3>
                  </Link>
                  <p className="mt-1 text-[17px] font-bold">{formatPrice(row.price)}</p>
                  <p className="mt-1 text-[12px] leading-snug text-muted">{c.why}</p>
                  {answers.qty && (
                    <p className="mt-1.5 text-[12.5px] text-ink">
                      ~{answers.qty} {row.unit}: {formatPrice(row.price * answers.qty)}
                    </p>
                  )}
                  <div className="mt-3">
                    <AddToCartButton product={row} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex gap-2.5 rounded-xl border border-line bg-tintbg p-3.5">
          <Info size={17} aria-hidden className="mt-0.5 shrink-0 text-nevo-blue" />
          <p className="text-[13.5px] leading-snug text-ink">
            Bu tanlov <span className="font-semibold">sun&apos;iy intellekt emas</span> —
            javoblaringizga qarab katalogni filtrlab, narx bo&apos;yicha uchta variant
            ko&apos;rsatdi. Ishingizga aynan nima to&apos;g&apos;ri kelishini operatorimiz
            aniqroq aytadi.
          </p>
        </div>

        <Link
          href={catalogHref}
          className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-line bg-surface text-[15px] font-medium text-ink hover:bg-tintbg"
        >
          Barcha {picks.total} ta variantni ko&apos;rish
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-xl2 border border-line bg-surface p-6 text-center">
        <p className="text-[15.5px] font-semibold">Bu tanlovga mos mahsulot topilmadi</p>
        <p className="mx-auto mt-1.5 max-w-[420px] text-[14px] leading-snug text-muted">
          Katalogda hammasi emas — operatorimizdan so&apos;rasangiz omborda borini aytadi.
        </p>
        <button
          type="button"
          onClick={() => {
            setAnswers(EMPTY);
            setStep(0);
          }}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-nevo-blue px-4 text-[15px] font-semibold text-white"
        >
          <RotateCcw size={15} aria-hidden />
          Qaytadan
        </button>
      </div>
    );
  }

  const canSkip = step > 0;
  const hasOptions = active.options.length > 0;

  return (
    <div className="rounded-xl2 border border-line bg-surface p-4 shadow-card sm:p-5">
      {/* Qadam ko'rsatkichi */}
      <div className="flex items-center gap-1.5">
        {steps.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i <= step ? "bg-nevo-blue" : "bg-line",
            )}
          />
        ))}
      </div>

      <p className="mt-3 text-[12.5px] font-medium text-muted">
        {step + 1} / {steps.length}
      </p>
      <h2 className="mt-0.5 text-[19px] font-bold tracking-tight sm:text-[22px]">{active.title}</h2>
      <p className="mt-1 text-[13.5px] text-muted">{active.hint}</p>

      {hasOptions ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {active.options.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => {
                active.set(o.value);
                setStep(step + 1);
              }}
              className={cn(
                "min-h-[48px] rounded-xl border px-4 text-[14.5px] font-medium transition-colors",
                active.current === o.value
                  ? "border-nevo-blue bg-nevo-blue text-white"
                  : "border-line bg-surface text-ink hover:bg-tintbg",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-tintbg p-3 text-[13.5px] text-ink">
          Bu bosqichda tanlov yo&apos;q — davom eting.
        </p>
      )}

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[14.5px] font-medium text-muted disabled:opacity-40"
        >
          <ArrowLeft size={16} aria-hidden />
          Orqaga
        </button>

        <button
          type="button"
          onClick={() => {
            const next = step + 1;
            setStep(next);
            if (next >= steps.length) {
              track("product_finder_completed", {
                category: answers.category ?? "",
                results: pool.length,
              });
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-[14.5px] font-semibold text-nevo-blue"
        >
          {canSkip || !hasOptions ? "O'tkazib yuborish" : "Keyingi"}
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
