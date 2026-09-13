"use client";

import { SearchX, RotateCcw } from "lucide-react";
import AskButton from "./AskButton";

type Props = {
  query?: string;
  /** Filtr va qidiruvni tozalash (berilsa tugma chiqadi). */
  onClear?: () => void;
};

export default function EmptySearchState({ query, onClear }: Props) {
  return (
    <div className="rounded-xl2 border border-line bg-surface px-5 py-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-tintbg text-nevo-blue">
        <SearchX size={24} aria-hidden />
      </div>
      <h3 className="mt-4 text-[17px] font-semibold">Mahsulot topilmadi</h3>
      <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-snug text-muted">
        {query ? `"${query}" bo'yicha natija yo'q. ` : "Tanlangan filtrga mos mahsulot yo'q. "}
        Bu mahsulot omborda bo&apos;lishi mumkin — katalogda hammasi emas.
        Operatorimizdan so&apos;rasangiz aniqlab beradi.
      </p>

      <div className="mx-auto mt-5 flex max-w-xs flex-col gap-2">
        <AskButton label="Mutaxassisdan so'rash" />
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[14.5px] font-medium text-ink transition-colors hover:bg-tintbg"
          >
            <RotateCcw size={15} aria-hidden />
            Filtrni tozalash
          </button>
        )}
      </div>
    </div>
  );
}
