"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import GeneralInquirySheet from "./GeneralInquirySheet";
import { hapticFeedback } from "@/lib/telegram";
import { cn } from "@/lib/utils";

type Props = { label?: string; className?: string };

/**
 * "Bog'lanish" tugmasi.
 *
 * Aloqa manzili sozlangan-sozlanmaganidan qat'i nazar, tugma bir xil ishlaydi:
 * pastdan panel ochiladi. Shu sababli sahifada bir xil ogohlantirish
 * bir necha marta takrorlanmaydi.
 */
export default function AskButton({ label = "Mutaxassis bilan bog'lanish", className }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          hapticFeedback("medium");
          setOpen(true);
        }}
        className={cn(
          "inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-nevo-blue px-5 text-[15.5px] font-semibold text-white shadow-card transition-transform active:scale-[.99]",
          className,
        )}
      >
        <MessageCircle size={18} aria-hidden />
        {label}
      </button>
      <GeneralInquirySheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
