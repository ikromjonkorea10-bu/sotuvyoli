"use client";

import { MessageCircle } from "lucide-react";
import { hapticFeedback } from "@/lib/telegram";

type Props = { label?: string; onClick: () => void };

/**
 * Pastda turadigan asosiy tugma.
 * Pastki menyu ustida turadi va kontentni yopmaydi —
 * sahifalarda pastki bo'shliq (padding) qoldirilgan.
 */
export default function StickyOrderButton({ label = "Buyurtma berish", onClick }: Props) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[56px] z-30 px-4 pb-2 lg:hidden">
      <div className="mx-auto max-w-[520px]">
        <button
          type="button"
          onClick={() => {
            hapticFeedback("medium");
            onClick();
          }}
          className="pointer-events-auto flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-nevo-blue px-5 text-[15.5px] font-semibold text-white shadow-lift transition-transform active:scale-[.99]"
        >
          <MessageCircle size={18} aria-hidden />
          {label}
        </button>
      </div>
    </div>
  );
}
