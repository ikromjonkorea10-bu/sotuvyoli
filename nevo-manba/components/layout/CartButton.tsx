"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { hapticFeedback } from "@/lib/telegram";
import { cn } from "@/lib/utils";

/** Header'dagi savat tugmasi — ichidagi soni bilan. */
export default function CartButton({ className }: { className?: string }) {
  const { count, loading } = useCart();

  return (
    <Link
      href="/savat"
      onClick={() => hapticFeedback()}
      aria-label={count > 0 ? `Savat — ${count} ta mahsulot` : "Savat"}
      className={cn(
        "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line text-ink transition-colors hover:bg-tintbg",
        className,
      )}
    >
      <ShoppingCart size={19} aria-hidden />
      {!loading && count > 0 && (
        <span
          aria-hidden
          className="absolute -right-1 -top-1 inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-nevo-blue px-1 text-[11px] font-bold leading-none text-white ring-2 ring-surface"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
