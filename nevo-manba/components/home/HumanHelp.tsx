"use client";

import Link from "next/link";
import AskButton from "@/components/products/AskButton";

export default function HumanHelp() {
  return (
    <section className="mt-10 rounded-xl2 border border-line bg-tintbg p-5 sm:p-7">
      <h2 className="text-[20px] font-bold leading-snug tracking-tight sm:text-[24px]">
        Uy uchunmi yoki qurilish uchunmi?
      </h2>
      <p className="mt-2 max-w-[46ch] text-[15px] leading-snug text-muted">
        Kerakli mahsulotni topishda yordam beramiz.
      </p>
      <div className="mt-4 grid gap-2 sm:max-w-md sm:grid-cols-2">
        <Link
          href="/catalog"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-surface px-4 text-[15px] font-medium text-ink shadow-card"
        >
          Mahsulotlarni ko&apos;rish
        </Link>
        <AskButton label="Mutaxassis bilan bog'lanish" />
      </div>
    </section>
  );
}
