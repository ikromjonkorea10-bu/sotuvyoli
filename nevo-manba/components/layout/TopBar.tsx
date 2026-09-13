"use client";

import Link from "next/link";
import { Instagram, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { getInstagramUrl, getPhoneUrl } from "@/lib/contact";
import { hapticFeedback, openExternal } from "@/lib/telegram";

/** Eng yuqoridagi ingichka panel — telefon va Instagram doim ko'rinib turadi. */
export default function TopBar() {
  const main = BUSINESS.phones[0];

  return (
    <div className="safe-top border-b border-line bg-nevo-navy text-white">
      <div className="mx-auto flex h-11 max-w-shell items-center justify-between gap-3 px-5 text-[12.5px]">
        <span className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2 py-[3px] font-medium">
          {BUSINESS.location} bo&apos;ylab yetkazib berish
        </span>

        <div className="flex items-center gap-1">
          <Link href="/aloqa" className="hidden min-h-[40px] items-center px-2 text-white/70 hover:text-white sm:inline-flex">
            Biz bilan bog&apos;lanish
          </Link>
          <button
            type="button"
            aria-label="Instagram sahifamiz"
            onClick={() => {
              hapticFeedback();
              openExternal(getInstagramUrl());
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded px-2 text-white/80 hover:text-white"
          >
            <Instagram size={14} aria-hidden />
            <span className="hidden sm:inline">@{BUSINESS.instagram}</span>
          </button>
          <a
            href={getPhoneUrl(main.tel)}
            onClick={() => hapticFeedback()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded px-2 font-semibold hover:text-white"
          >
            <Phone size={14} aria-hidden />
            {main.label}
          </a>
        </div>
      </div>
    </div>
  );
}
