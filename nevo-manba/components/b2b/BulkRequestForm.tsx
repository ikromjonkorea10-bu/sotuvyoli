"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, ClipboardList, Info } from "lucide-react";
import ContactActions from "@/components/products/ContactActions";
import { buildBulkMessage, makeRequestId, type BulkRequest } from "@/lib/order";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const PROJECT_TYPES = [
  "Yakka tartibdagi uy",
  "Ko'p qavatli bino",
  "Ta'mirlash",
  "Savdo/ofis obyekti",
  "Issiqxona / ferma",
  "Boshqa",
];

const EMPTY: BulkRequest = {
  company: "",
  contact: "",
  phone: "",
  projectType: "",
  location: "",
  items: "",
  note: "",
};

export default function BulkRequestForm() {
  const [form, setForm] = useState<BulkRequest>(EMPTY);
  const [touched, setTouched] = useState(false);
  // So'rov raqami FAQAT brauzerda yasaladi: serverda boshqa, brauzerda
  // boshqa raqam chiqsa React "hydration mismatch" xatosi beradi.
  const [requestId, setRequestId] = useState("");
  useEffect(() => setRequestId(makeRequestId()), []);

  const phoneOk = form.phone.replace(/\D/g, "").length >= 9;
  const itemsOk = form.items.trim().length > 3;
  const ready = phoneOk && itemsOk;

  const message = useMemo(() => buildBulkMessage(form, requestId), [form, requestId]);

  const field =
    "min-h-[48px] w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] outline-none transition-shadow placeholder:text-muted focus:border-nevo-blue focus:ring-4 focus:ring-blue-100";

  const set = (key: keyof BulkRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const lineCount = form.items.split("\n").filter((l) => l.trim()).length;

  return (
    <div className="lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-8">
      <div className="rounded-xl2 border border-line bg-surface p-4 shadow-card sm:p-5">
        <h2 className="flex items-center gap-2 text-[18px] font-bold tracking-tight">
          <ClipboardList size={19} aria-hidden className="text-nevo-blue" />
          Kerakli mahsulotlar ro&apos;yxati
        </h2>
        <p className="mt-1 text-[13.5px] leading-snug text-muted">
          Har qatorga bitta mahsulot yozing. Kod bilan yozsangiz aniqroq bo&apos;ladi,
          lekin shart emas — nomi va soni ham yetadi.
        </p>

        <textarea
          className={cn(field, "mt-3 min-h-[180px] py-3 font-mono text-[14px] leading-relaxed")}
          placeholder={
            "Truba d75 — 120 metr\n" +
            "Burchak 90 daraja d75 — 40 dona\n" +
            "Sharli kran 1/2 — 15 dona\n" +
            "Germetik — 6 dona"
          }
          value={form.items}
          onChange={set("items")}
          onBlur={() => setTouched(true)}
          aria-label="Kerakli mahsulotlar ro'yxati"
        />
        <div className="mt-1.5 flex items-center justify-between text-[12.5px] text-muted">
          <span>{lineCount > 0 ? `${lineCount} ta pozitsiya` : "Hali bo'sh"}</span>
          {touched && !itemsOk && <span className="text-red-600">Ro&apos;yxatni to&apos;ldiring</span>}
        </div>

        <div className="mt-4 flex gap-2.5 rounded-xl bg-tintbg p-3">
          <Info size={16} aria-hidden className="mt-0.5 shrink-0 text-nevo-blue" />
          <p className="text-[13px] leading-snug text-ink">
            Smeta yoki loyiha fayli bo&apos;lsa — ro&apos;yxatni bo&apos;sh
            qoldirib &ldquo;Fayl yuboraman&rdquo; deb yozing, so&apos;ngra faylni
            Instagram Direct orqali tashlang. Operator o&apos;zi yig&apos;ib chiqadi.
          </p>
        </div>

        <h2 className="mt-6 flex items-center gap-2 text-[18px] font-bold tracking-tight">
          <Building2 size={19} aria-hidden className="text-nevo-blue" />
          Kim so&apos;rayapti
        </h2>

        <div className="mt-3 space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={field} placeholder="Tashkilot / brigada nomi" value={form.company} onChange={set("company")} aria-label="Tashkilot nomi" />
            <input className={field} placeholder="Mas'ul shaxs" value={form.contact} onChange={set("contact")} aria-label="Mas'ul shaxs" />
          </div>
          <input
            className={field}
            type="tel"
            inputMode="tel"
            placeholder="Telefon raqamingiz *"
            value={form.phone}
            onChange={set("phone")}
            onBlur={() => setTouched(true)}
            aria-label="Telefon raqamingiz"
          />
          {touched && !phoneOk && (
            <p className="text-[13px] text-red-600">Telefon raqamini to&apos;liq yozing.</p>
          )}
          <input className={field} placeholder="Obyekt qayerda (tuman, qishloq)" value={form.location} onChange={set("location")} aria-label="Obyekt joylashuvi" />
        </div>

        <fieldset className="mt-4">
          <legend className="text-[13px] font-semibold uppercase tracking-wide text-muted">
            Loyiha turi
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PROJECT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, projectType: f.projectType === t ? "" : t }))}
                className={cn(
                  "min-h-[40px] rounded-lg border px-3 text-[13.5px] font-medium transition-colors",
                  form.projectType === t
                    ? "border-nevo-blue bg-nevo-blue text-white"
                    : "border-line bg-surface text-ink hover:bg-tintbg",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        <textarea
          className={cn(field, "mt-4 min-h-[80px] py-3")}
          placeholder="Qo'shimcha izoh — muddat, yetkazish shartlari, to'lov shakli..."
          value={form.note}
          onChange={set("note")}
          aria-label="Qo'shimcha izoh"
        />
      </div>

      <div className="mt-5 rounded-xl2 border border-line bg-surface p-4 shadow-card lg:mt-0 lg:sticky lg:top-[78px] sm:p-5">
        <h2 className="text-[17px] font-bold tracking-tight">So&apos;rovni yuborish</h2>
        <p className="mt-1 text-[13.5px] leading-snug text-muted">
          So&apos;rov raqami: <span className="font-semibold text-ink">{requestId}</span>.
          Matn tayyor — nusxa oling va yuboring.
        </p>

        {!ready && (
          <p className="mt-3 rounded-xl bg-tintbg p-3 text-[13.5px] leading-snug text-ink">
            Yuborishdan oldin mahsulot ro&apos;yxati va telefon raqamini to&apos;ldiring.
          </p>
        )}

        <div className={cn("mt-3", !ready && "pointer-events-none opacity-50")}>
          <ContactActions
            message={message}
            instagramLabel="Instagram orqali yuborish"
            onSent={() => track("b2b_request", { id: requestId, items: lineCount })}
          />
        </div>

        <p className="mt-4 text-[12.5px] leading-snug text-muted">
          Katta buyurtmada narx miqdorga qarab kelishiladi. Sayt narxi —
          dona narxi, u yakuniy taklif emas.
        </p>
      </div>
    </div>
  );
}
