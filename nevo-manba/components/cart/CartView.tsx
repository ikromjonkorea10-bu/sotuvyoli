"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight } from "lucide-react";
import ProductPhoto from "@/components/products/ProductPhoto";
import CheckoutForm from "./CheckoutForm";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { hapticFeedback } from "@/lib/telegram";
import { track } from "@/lib/analytics";

export default function CartView() {
  const { lines, total, count, setQty, remove, loading } = useCart();
  const [checkout, setCheckout] = useState(false);

  if (loading) {
    return (
      <div className="py-16 text-center text-[15px] text-muted">Savat ochilyapti...</div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-xl2 border border-line bg-surface px-5 py-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-tintbg text-nevo-blue">
          <ShoppingCart size={24} aria-hidden />
        </div>
        <h2 className="mt-4 text-[17px] font-semibold">Savat bo&apos;sh</h2>
        <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-snug text-muted">
          Katalogdan kerakli mahsulotlarni tanlang — keyin hammasini bitta
          so&apos;rov qilib yuboramiz.
        </p>
        <Link
          href="/catalog"
          className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-nevo-blue px-5 text-[15px] font-semibold text-white"
        >
          Katalogga o&apos;tish
          <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
    );
  }

  if (checkout) {
    return <CheckoutForm onBack={() => setCheckout(false)} />;
  }

  return (
    <>
      <ul className="space-y-3">
        {lines.map((line) => (
          <li
            key={line.id}
            className="flex gap-3 rounded-xl2 border border-line bg-surface p-3 shadow-card"
          >
            <Link
              href={`/product/${line.id}`}
              className="h-[84px] w-[84px] shrink-0 overflow-hidden rounded-lg sm:h-[100px] sm:w-[100px]"
            >
              <ProductPhoto
                image={line.image}
                art={line.art}
                artLabel={line.artLabel}
                title={line.name}
              />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <Link href={`/product/${line.id}`} className="min-w-0">
                <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug hover:text-nevo-blue">
                  {line.name}
                </h3>
              </Link>
              <p className="mt-0.5 text-[12.5px] text-muted">
                Kod: {line.sku} · {formatPrice(line.price)} / 1 {line.unit}
              </p>

              <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                <div className="flex items-center rounded-lg border border-line">
                  <button
                    type="button"
                    aria-label="Kamaytirish"
                    onClick={() => {
                      hapticFeedback();
                      setQty(line.id, line.qty - 1);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-l-lg text-ink transition-colors hover:bg-tintbg"
                  >
                    <Minus size={15} aria-hidden />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={line.qty}
                    aria-label={`${line.name} miqdori`}
                    onChange={(e) => setQty(line.id, Number(e.target.value) || 1)}
                    className="h-10 w-12 border-x border-line text-center text-[14.5px] font-semibold outline-none focus:bg-tintbg [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label="Ko'paytirish"
                    onClick={() => {
                      hapticFeedback();
                      setQty(line.id, line.qty + 1);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-r-lg text-ink transition-colors hover:bg-tintbg"
                  >
                    <Plus size={15} aria-hidden />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-[16px] font-bold leading-none">
                    {formatPrice(line.price * line.qty)}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(line.id)}
                    className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-[12.5px] text-muted transition-colors hover:text-red-600"
                  >
                    <Trash2 size={13} aria-hidden />
                    O&apos;chirish
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 rounded-xl2 border border-line bg-surface p-4 shadow-card">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] text-muted">{count} ta pozitsiya</span>
          <span className="text-[22px] font-bold tracking-tight">{formatPrice(total)}</span>
        </div>
        <p className="mt-1.5 text-[12.5px] leading-snug text-muted">
          Bu — saytdagi narxlar bo&apos;yicha hisob. Yakuniy summani va yetkazib
          berish narxini operatorimiz tasdiqlaydi.
        </p>

        <button
          type="button"
          onClick={() => {
            setCheckout(true);
            track("checkout_started", { count, total });
          }}
          className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-nevo-blue text-[16px] font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Buyurtmani rasmiylashtirish
          <ArrowRight size={18} aria-hidden />
        </button>

        <Link
          href="/catalog"
          className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center text-[14.5px] font-medium text-nevo-blue"
        >
          Yana mahsulot qo&apos;shish
        </Link>
      </div>
    </>
  );
}
