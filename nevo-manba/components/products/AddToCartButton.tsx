"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Check, Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { hapticFeedback } from "@/lib/telegram";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { CatalogItem } from "@/types/product";

type Props = {
  product: CatalogItem;
  /** "card" — kartochkadagi ixcham tugma; "full" — mahsulot sahifasidagi katta. */
  variant?: "card" | "full";
  className?: string;
};

export default function AddToCartButton({ product, variant = "card", className }: Props) {
  const { add, lines, setQty } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const line = lines.find((l) => l.id === product.id);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1400);
    return () => clearTimeout(t);
  }, [justAdded]);

  // Savatda bor — miqdorni shu yerda boshqaramiz
  if (line) {
    const step = (delta: number) => {
      hapticFeedback();
      setQty(product.id, line.qty + delta);
    };
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-1 rounded-lg border border-nevo-blue bg-tintbg",
          variant === "full" ? "min-h-[52px] px-2" : "min-h-[44px] px-1.5",
          className,
        )}
      >
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Kamaytirish"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-nevo-blue transition-colors hover:bg-blue-100"
        >
          <Minus size={16} aria-hidden />
        </button>
        <span
          aria-live="polite"
          className={cn("font-semibold text-nevo-blue", variant === "full" ? "text-[16px]" : "text-[14.5px]")}
        >
          {line.qty} {product.unit}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Ko'paytirish"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-nevo-blue transition-colors hover:bg-blue-100"
        >
          <Plus size={16} aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        hapticFeedback();
        add(product);
        setJustAdded(true);
        track("add_to_cart", { sku: product.sku, price: product.price });
      }}
      className={cn(
        "inline-flex w-full items-center justify-center gap-1.5 rounded-lg font-medium transition-colors",
        variant === "full"
          ? "min-h-[52px] bg-nevo-blue px-4 text-[16px] font-semibold text-white hover:bg-blue-700"
          : "min-h-[44px] bg-tintbg px-3 text-[14.5px] text-nevo-blue hover:bg-blue-100",
        className,
      )}
    >
      {justAdded ? (
        <>
          <Check size={16} aria-hidden />
          Qo&apos;shildi
        </>
      ) : (
        <>
          <ShoppingCart size={16} aria-hidden />
          Savatga
        </>
      )}
    </button>
  );
}
