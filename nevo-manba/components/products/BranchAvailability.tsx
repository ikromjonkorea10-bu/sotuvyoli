import { MapPin, Info } from "lucide-react";
import { BRANCHES, HAS_BRANCHES, STOCK_LABEL, stockFor } from "@/lib/branches";
import { cn } from "@/lib/utils";

/**
 * Filialdagi mavjudlik.
 *
 * Filial ro'yxati kiritilmagan bo'lsa — soxta "Termiz: bor" yozilmaydi,
 * rostini aytadigan qisqa izoh chiqadi.
 */
export default function BranchAvailability({ sku }: { sku: string }) {
  if (!HAS_BRANCHES) {
    return (
      <div className="mt-4 flex gap-2.5 rounded-xl border border-line bg-tintbg p-3.5">
        <Info size={17} aria-hidden className="mt-0.5 shrink-0 text-nevo-blue" />
        <p className="text-[13.5px] leading-snug text-ink">
          <span className="font-semibold">Mavjudligini operator aniqlaydi.</span>{" "}
          Ombor qoldig&apos;i saytga real vaqtda ulanmagan — buyurtma berganingizda
          mutaxassisimiz {sku} kodi bo&apos;yicha tekshirib, tasdiqlab beradi.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-line bg-surface p-3.5">
      <h3 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-muted">
        <MapPin size={14} aria-hidden />
        Filiallarda
      </h3>
      <ul className="mt-2 divide-y divide-line">
        {BRANCHES.map((branch) => {
          const level = stockFor(sku, branch.id);
          return (
            <li key={branch.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-[14.5px] font-medium">{branch.name}</p>
                {branch.address && (
                  <p className="truncate text-[12.5px] text-muted">{branch.address}</p>
                )}
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-lg px-2 py-1 text-[12.5px] font-semibold",
                  level === "bor" && "bg-green-50 text-green-700",
                  level === "yoq" && "bg-red-50 text-red-700",
                  level === "nomalum" && "bg-tintbg text-muted",
                )}
              >
                {STOCK_LABEL[level]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
