"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowUpDown, LayoutGrid, Rows3, X, RefreshCw } from "lucide-react";
import SearchBar from "@/components/search/SearchBar";
import ProductGrid, { type ViewMode } from "@/components/products/ProductGrid";
import ProductSkeleton from "@/components/products/ProductSkeleton";
import EmptySearchState from "@/components/products/EmptySearchState";
import GeneralInquirySheet from "@/components/products/GeneralInquirySheet";
import StickyOrderButton from "@/components/layout/StickyOrderButton";
import FilterSheet, { EMPTY_FILTERS, type Filters } from "./FilterSheet";
import SortSheet from "./SortSheet";
import DemoNotice from "./DemoNotice";
import { CATEGORY_BY_SLUG, CATEGORY_BY_NAME, SUBCATEGORY_BY_SLUG, SUBCATEGORY_BY_NAME } from "@/data/categories";
import {
  loadCatalog, selectRows, buildFacets, SORT_OPTIONS,
  type Catalog, type SortKey,
} from "@/lib/catalog-client";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Bir marta ko'rsatiladigan mahsulot soni. 10 000 ta bo'lsa ham DOM kichik qoladi. */
const PAGE = 24;

export default function CatalogView() {
  const params = useSearchParams();

  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [query, setQuery] = useState(params.get("search") ?? "");
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY_FILTERS,
    category: CATEGORY_BY_SLUG.get(params.get("category") ?? "")?.name ?? null,
    subcategory: SUBCATEGORY_BY_SLUG.get(params.get("sub") ?? "")?.name ?? null,
  });
  const [sort, setSort] = useState<SortKey>("mos");
  const [view, setView] = useState<ViewMode>("grid");
  const [shown, setShown] = useState(PAGE);

  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);

  const shouldFocus = params.get("focus") === "1";

  const fetchCatalog = useCallback(() => {
    setLoadError(false);
    loadCatalog()
      .then(setCatalog)
      .catch(() => setLoadError(true));
  }, []);

  useEffect(fetchCatalog, [fetchCatalog]);

  // O'zimiz yozgan oxirgi URL — tashqaridan kelgan o'zgarishni ajratish uchun
  const lastWritten = useRef<string | null>(null);
  const urlSearch = params.get("search") ?? "";

  // Header qidiruvidan (yoki tashqi havoladan) yangi so'z kelsa, katalog uni oladi
  useEffect(() => {
    if (lastWritten.current !== null && urlSearch === lastWritten.current) return;
    if (urlSearch !== query) setQuery(urlSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearch]);

  /**
   * Havolani ulashsa ham o'sha filtr bilan ochilishi uchun URL yangilanadi.
   *
   * MUHIM: bu yerda router.replace ISHLATILMAYDI. useRouter() har
   * chizilishda yangi obyekt qaytaradi va effekt uni bog'liqlik sifatida
   * ushlasa — cheksiz qayta yo'naltirish aylanmasi hosil bo'ladi
   * (10 000 mahsulotli katalogda sahifa qotib qoldi). history.replaceState
   * esa faqat manzil qatorini almashtiradi: qayta chizish ham,
   * qayta yuklash ham yo'q.
   */
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set("search", query.trim());
    if (filters.category) {
      const slug = CATEGORY_BY_NAME.get(filters.category)?.slug;
      if (slug) next.set("category", slug);
    }
    if (filters.subcategory) {
      const slug = SUBCATEGORY_BY_NAME.get(filters.subcategory)?.slug;
      if (slug) next.set("sub", slug);
    }
    const qs = next.toString();
    lastWritten.current = query.trim();

    const path = window.location.pathname;
    const url = qs ? `${path}?${qs}` : path;
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [query, filters.category, filters.subcategory]);

  // Filtr yoki qidiruv o'zgarsa — boshidan ko'rsatamiz
  useEffect(() => setShown(PAGE), [query, filters, sort]);

  useEffect(() => {
    if (!query.trim()) return;
    const t = setTimeout(() => track("search", { query: query.trim() }), 700);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(
    () => (catalog ? selectRows(catalog, { search: query, ...filters, sort }) : []),
    [catalog, query, filters, sort],
  );

  // Filtr paneli uchun: bo'lim tanlangan holatda qolgan variantlar
  const facetRows = useMemo(
    () =>
      catalog
        ? selectRows(catalog, {
            search: query,
            category: filters.category,
            sort: "mos",
          })
        : [],
    [catalog, query, filters.category],
  );
  const facets = useMemo(() => buildFacets(facetRows), [facetRows]);

  const countFor = useCallback(
    (f: Filters) => (catalog ? selectRows(catalog, { search: query, ...f, sort }).length : 0),
    [catalog, query, sort],
  );

  const activeFilters =
    (filters.category ? 1 : 0) +
    (filters.subcategory ? 1 : 0) +
    (filters.brand ? 1 : 0) +
    (filters.size ? 1 : 0) +
    (filters.material ? 1 : 0) +
    (filters.onlyAvailable ? 1 : 0) +
    (filters.minPrice != null || filters.maxPrice != null ? 1 : 0);

  const sortLabel = SORT_OPTIONS.find((o) => o.key === sort)?.label ?? "";

  const barButton =
    "inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[13.5px] font-medium text-ink transition-colors hover:bg-tintbg";

  const chips = [
    query.trim() && { label: `"${query.trim()}"`, clear: () => setQuery("") },
    filters.category && {
      label: filters.category,
      clear: () => setFilters({ ...filters, category: null, subcategory: null }),
    },
    filters.subcategory && {
      label: filters.subcategory,
      clear: () => setFilters({ ...filters, subcategory: null }),
    },
    filters.brand && { label: filters.brand, clear: () => setFilters({ ...filters, brand: null }) },
    filters.size && { label: filters.size, clear: () => setFilters({ ...filters, size: null }) },
    filters.material && {
      label: filters.material,
      clear: () => setFilters({ ...filters, material: null }),
    },
    (filters.minPrice != null || filters.maxPrice != null) && {
      label: "Narx",
      clear: () => setFilters({ ...filters, minPrice: null, maxPrice: null }),
    },
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  return (
    <>
      <div className="pt-4">
        <h1 className="text-[24px] font-bold tracking-tight sm:text-[30px]">Katalog</h1>
        <p className="mt-1 text-[14.5px] text-muted">
          Mahsulotni qidiring, bo&apos;lim va narx bo&apos;yicha saralang
        </p>

        <div className="mt-4">
          <SearchBar
            value={query}
            onChange={setQuery}
            autoFocus={shouldFocus}
            placeholder="Katalogdan qidirish..."
            catalog={catalog}
          />
        </div>

        <DemoNotice />

        {/* Boshqaruv paneli — filtr, saralash, ko'rinish */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            disabled={!catalog}
            className={cn(barButton, !catalog && "opacity-50")}
          >
            <SlidersHorizontal size={16} aria-hidden />
            Filtr
            {activeFilters > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-nevo-blue px-1 text-[11px] font-bold text-white">
                {activeFilters}
              </span>
            )}
          </button>

          <button type="button" onClick={() => setSortOpen(true)} className={barButton}>
            <ArrowUpDown size={16} aria-hidden />
            <span className="hidden sm:inline">{sortLabel}</span>
            <span className="sm:hidden">Saralash</span>
          </button>

          <div className="ml-auto flex overflow-hidden rounded-lg border border-line bg-surface">
            <button
              type="button"
              aria-label="Panjara ko'rinishi"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={cn(
                "flex h-[42px] w-[42px] items-center justify-center transition-colors",
                view === "grid" ? "bg-nevo-blue text-white" : "text-muted hover:bg-tintbg",
              )}
            >
              <LayoutGrid size={17} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Ro'yxat ko'rinishi"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={cn(
                "flex h-[42px] w-[42px] items-center justify-center border-l border-line transition-colors",
                view === "list" ? "bg-nevo-blue text-white" : "text-muted hover:bg-tintbg",
              )}
            >
              <Rows3 size={17} aria-hidden />
            </button>
          </div>
        </div>

        {/* Tanlangan filtrlar */}
        {chips.length > 0 && catalog && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13.5px] text-muted">{results.length} ta mahsulot</span>
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.clear}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 text-[13px] font-medium text-ink"
              >
                {c.label}
                <X size={13} aria-hidden />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        {loadError ? (
          <div className="rounded-xl2 border border-line bg-surface p-6 text-center">
            <p className="text-[15.5px] font-semibold">Katalog yuklanmadi</p>
            <p className="mx-auto mt-1 max-w-[380px] text-[14px] leading-snug text-muted">
              Internet aloqasi uzilgan bo&apos;lishi mumkin. Qayta urinib ko&apos;ring —
              mahsulotlar saqlanib turibdi.
            </p>
            <button
              type="button"
              onClick={fetchCatalog}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-nevo-blue px-4 text-[15px] font-semibold text-white"
            >
              <RefreshCw size={16} aria-hidden />
              Qayta yuklash
            </button>
          </div>
        ) : !catalog ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : results.length ? (
          <>
            <ProductGrid products={results.slice(0, shown)} view={view} />

            {shown < results.length && (
              <div className="mt-6 flex flex-col items-center gap-2">
                <p className="text-[13.5px] text-muted">
                  {Math.min(shown, results.length)} / {results.length} ko&apos;rsatildi
                </p>
                <button
                  type="button"
                  onClick={() => setShown((n) => n + PAGE)}
                  className="inline-flex min-h-[48px] items-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-tintbg"
                >
                  Yana {Math.min(PAGE, results.length - shown)} ta ko&apos;rsatish
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptySearchState
            query={query.trim() || undefined}
            onClear={() => {
              setQuery("");
              setFilters(EMPTY_FILTERS);
            }}
          />
        )}
      </div>

      {catalog && (
        <FilterSheet
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          value={filters}
          onApply={(next) => {
            setFilters(next);
            track("filter_used", { count: countFor(next) });
          }}
          categories={catalog.cats}
          facets={facets}
          countFor={countFor}
          priceMin={catalog.priceMin}
          priceMax={catalog.priceMax}
        />
      )}
      <SortSheet open={sortOpen} onClose={() => setSortOpen(false)} value={sort} onChange={setSort} />
      <GeneralInquirySheet open={askOpen} onClose={() => setAskOpen(false)} />
      <StickyOrderButton label="Mutaxassisdan so'rash" onClick={() => setAskOpen(true)} />
    </>
  );
}
