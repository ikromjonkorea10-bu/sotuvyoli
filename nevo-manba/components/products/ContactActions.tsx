"use client";

import { useEffect, useState } from "react";
import { Instagram, Phone, Copy, Check } from "lucide-react";
import { getInstagramDmUrl, getPhoneUrl, getPhones } from "@/lib/contact";
import { hapticFeedback, openExternal } from "@/lib/telegram";
import { track } from "@/lib/analytics";

type Props = {
  /** Nusxa olinadigan tayyor matn. Berilmasa nusxa bloki ko'rsatilmaydi. */
  message?: string;
  instagramLabel?: string;
  /** Instagram yoki telefon bosilganda (buyurtma yuborilganda) chaqiriladi. */
  onSent?: () => void;
};

/**
 * Aloqa tugmalari: Instagram Direct + telefon raqamlari.
 *
 * Instagram Directga matnni oldindan yozib bo'lmaydi, shuning uchun
 * avval matn nusxa olinadi, keyin Direct ochiladi — mijoz faqat qo'yadi.
 */
export default function ContactActions({
  message,
  instagramLabel = "Instagramda yozish",
  onSent,
}: Props) {
  const [copied, setCopied] = useState(false);
  const phones = getPhones();

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    if (!message) return;
    hapticFeedback();
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      track("copy_message", {});
    } catch {
      // Eski brauzer — zaxira usul
      try {
        const ta = document.createElement("textarea");
        ta.value = message;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(true);
      } catch {
        /* nusxa olinmadi — matn baribir ko'rinib turibdi */
      }
    }
  }

  return (
    <div className="grid gap-2">
      {message && (
        <div className="rounded-xl border border-line bg-tintbg p-3">
          <p className="text-[13px] font-medium text-muted">Tayyor xabar</p>
          <p className="mt-1 max-h-[180px] overflow-y-auto whitespace-pre-line text-[14px] leading-snug text-ink">
            {message}
          </p>
          <button
            type="button"
            onClick={copy}
            className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-surface px-3 text-[13.5px] font-medium text-nevo-blue shadow-card"
          >
            {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            {copied ? "Nusxa olindi" : "Nusxa olish"}
          </button>
        </div>
      )}

      <a
        href={getInstagramDmUrl()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.preventDefault();
          hapticFeedback("medium");
          track("instagram_click", {});
          onSent?.();
          openExternal(getInstagramDmUrl());
        }}
        className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-nevo-blue px-5 text-[16px] font-semibold text-white shadow-card transition-transform active:scale-[.99]"
      >
        <Instagram size={18} aria-hidden />
        {instagramLabel}
      </a>

      <div className="grid gap-2 sm:grid-cols-2">
        {phones.map((phone) => (
          <a
            key={phone.tel}
            href={getPhoneUrl(phone.tel)}
            onClick={() => {
              hapticFeedback();
              track("phone_click", { phone: phone.label });
              onSent?.();
            }}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-[15.5px] font-medium text-ink transition-colors hover:bg-tintbg"
          >
            <Phone size={17} className="text-nevo-blue" aria-hidden />
            {phone.label}
          </a>
        ))}
      </div>
    </div>
  );
}
