"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, CornerDownLeft, Layers } from "lucide-react";
import { suggestFrom, type Catalog } from "@/lib/catalog-client";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  /** Katalog berilsa — yozayotganda takliflar chiqadi. */
  catalog?: Catalog | null;
};

export default function SearchBar({
  value,
  onChange,
  placeholder = "Mahsulot qidirish...",
  className,
  autoFocus,
  catalog,
}: Props) {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!catalog || value.trim().length < 2) return [];
    return suggestFrom(catalog, value);
  }, [catalog, value]);

  useEffect(() => setActive(-1), [value]);

  // Tashqariga bosilsa yopiladi
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const choose = (s: { label: string; kind: "product" | "section"; id?: string }) => {
    setOpen(false);
    if (s.kind === "product" && s.id) {
      router.push(`/product/${s.id}`);
      return;
    }
    onChange(s.label);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && suggestions.length > 0;

  return (
    <div ref={box} className={cn("relative", className)}>
      <Search
        size={18}
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        inputMode="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label="Mahsulot qidirish"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        className="min-h-[48px] w-full rounded-xl border border-line bg-surface pl-11 pr-11 text-[15px] outline-none transition-shadow placeholder:text-muted focus:border-nevo-blue focus:ring-4 focus:ring-blue-100 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            setOpen(false);
          }}
          aria-label="Qidiruvni tozalash"
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-tintbg"
        >
          <X size={17} aria-hidden />
        </button>
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-lift"
        >
          {suggestions.map((s, i) => (
            <li key={`${s.kind}-${s.label}`} role="presentation">
              <button
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(s)}
                className={cn(
                  "flex min-h-[44px] w-full items-center gap-2.5 px-3.5 text-left text-[14.5px] transition-colors",
                  i === active ? "bg-tintbg" : "hover:bg-tintbg",
                )}
              >
                {s.kind === "section" ? (
                  <Layers size={15} aria-hidden className="shrink-0 text-nevo-blue" />
                ) : (
                  <Search size={15} aria-hidden className="shrink-0 text-muted" />
                )}
                <span className="min-w-0 flex-1 truncate">{s.label}</span>
                {s.kind === "section" && (
                  <span className="shrink-0 text-[12px] text-muted">bo&apos;lim</span>
                )}
                {i === active && (
                  <CornerDownLeft size={13} aria-hidden className="shrink-0 text-muted" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
