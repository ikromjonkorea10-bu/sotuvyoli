"use client";

import { useState } from "react";
import { ClipboardList, ArrowRight } from "lucide-react";
import Sheet from "@/components/ui/Sheet";
import ContactActions from "@/components/products/ContactActions";
import { hapticFeedback } from "@/lib/telegram";

/**
 * "3 ta taklif olish" bloki.
 *
 * Mijoz nima kerakligini yozadi — sayt undan tayyor so'rov matnini
 * yig'adi va nusxa olib Instagram Direct'ga qo'yish uchun beradi.
 * Backend yo'q: hamma narsa brauzerda bo'ladi, hech qayerga
 * yuborilmaydi va saqlanmaydi.
 */
export default function QuoteRequest() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);

  const ready = name.trim().length >= 2;
  const showError = touched && !ready;

  const message = [
    "Assalomu alaykum!",
    `Kerak: ${name.trim()}`,
    qty.trim() ? `Miqdori: ${qty.trim()}` : null,
    note.trim() ? `Izoh: ${note.trim()}` : null,
    "Mos variantlarni narxi bilan taklif qila olasizmi?",
  ]
    .filter(Boolean)
    .join("\n");

  const field =
    "min-h-[48px] w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] outline-none transition-shadow placeholder:text-muted focus:border-nevo-blue focus:ring-4 focus:ring-blue-100";

  return (
    <>
      <section className="mt-6 rounded-xl2 border border-nevo-blue/20 bg-tintbg p-5 sm:flex sm:items-center sm:gap-6 sm:p-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-bold leading-snug tracking-tight sm:text-[23px]">
            Qurilish uchun mahsulot qidiryapsizmi?
          </h2>
          <p className="mt-2 max-w-[62ch] text-[14.5px] leading-snug text-muted">
            Tovar nomi, tavsif va sonini yozing — katalogdan mos tovarlarni ajratib,{" "}
            <span className="font-semibold text-ink">3 xil eng yaxshi taklif</span> beramiz.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            hapticFeedback("medium");
            setOpen(true);
          }}
          className="mt-4 inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-nevo-blue px-6 text-[15.5px] font-semibold text-white shadow-card transition-transform active:scale-[.99] sm:mt-0 sm:w-auto"
        >
          3 xil taklif olish
          <ArrowRight size={18} aria-hidden />
        </button>
      </section>

      <Sheet open={open} onClose={() => setOpen(false)} title="Nima kerak?">
        <p className="text-[14.5px] leading-snug text-muted">
          Qisqacha yozing — biz mos variantlarni narxi bilan taklif qilamiz.
        </p>

        <div className="mt-4 grid gap-2.5">
          <div>
            <label htmlFor="q-name" className="text-[13px] font-medium text-muted">
              Tovar nomi yoki tavsifi
            </label>
            <input
              id="q-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="Masalan: oshxona uchun kran"
              aria-invalid={showError}
              className={`${field} mt-1 ${showError ? "border-red-400" : ""}`}
            />
            {showError && (
              <p className="mt-1 text-[13px] text-red-600">Nima kerakligini yozing</p>
            )}
          </div>

          <div>
            <label htmlFor="q-qty" className="text-[13px] font-medium text-muted">
              Soni (ixtiyoriy)
            </label>
            <input
              id="q-qty"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Masalan: 4 dona"
              className={`${field} mt-1`}
            />
          </div>

          <div>
            <label htmlFor="q-note" className="text-[13px] font-medium text-muted">
              Qo&apos;shimcha (ixtiyoriy)
            </label>
            <input
              id="q-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="O'lcham, rang, muddat..."
              className={`${field} mt-1`}
            />
          </div>
        </div>

        {ready ? (
          <div className="mt-4">
            <ContactActions message={message} instagramLabel="Instagramda yuborish" />
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-tintbg p-4">
            <div className="flex gap-2.5">
              <ClipboardList size={17} className="mt-[2px] shrink-0 text-nevo-blue" aria-hidden />
              <p className="text-[14px] leading-snug text-muted">
                Yuqoriga nima kerakligini yozing — tayyor xabar shu yerda paydo bo&apos;ladi.
              </p>
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}
