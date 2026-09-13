"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Truck, Store, MapPin, Loader2, Info } from "lucide-react";
import ContactActions from "@/components/products/ContactActions";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { track } from "@/lib/analytics";
import { BRANCHES, HAS_BRANCHES } from "@/lib/branches";
import {
  EMPTY_ADDRESS, addressIsUsable, buildOrderMessage, makeRequestId,
  type DeliveryMethod, type OrderAddress,
} from "@/lib/order";
import { cn } from "@/lib/utils";

/**
 * Buyurtma rasmiylashtirish.
 *
 * Server yo'q — shuning uchun "buyurtmangiz qabul qilindi" deyilmaydi.
 * O'rniga to'liq so'rov matni yig'iladi va mijoz uni Instagram yoki
 * telefon orqali yuboradi. Nima bo'layotgani ochiq yozilgan.
 */
export default function CheckoutForm({ onBack }: { onBack: () => void }) {
  const { lines, total } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<DeliveryMethod>("yetkazish");
  const [address, setAddress] = useState<OrderAddress>(EMPTY_ADDRESS);
  const [note, setNote] = useState("");
  const [geoState, setGeoState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [touched, setTouched] = useState(false);

  // So'rov raqami FAQAT brauzerda yasaladi: serverda boshqa, brauzerda
  // boshqa raqam chiqsa React "hydration mismatch" xatosi beradi.
  const [requestId, setRequestId] = useState("");
  useEffect(() => setRequestId(makeRequestId()), []);

  const phoneOk = phone.replace(/\D/g, "").length >= 9;
  const addressOk = method === "olib-ketish" || addressIsUsable(address);
  const ready = phoneOk && addressOk;

  const message = useMemo(
    () =>
      buildOrderMessage(
        { name, phone, method, address, note, lines, total },
        requestId,
      ),
    [name, phone, method, address, note, lines, total, requestId],
  );

  const field =
    "min-h-[48px] w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] outline-none transition-shadow placeholder:text-muted focus:border-nevo-blue focus:ring-4 focus:ring-blue-100";

  const set = (key: keyof OrderAddress) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [key]: e.target.value }));

  const askLocation = () => {
    if (!navigator.geolocation) {
      setGeoState("error");
      return;
    }
    setGeoState("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAddress((a) => ({
          ...a,
          geo: { lat: +pos.coords.latitude.toFixed(6), lon: +pos.coords.longitude.toFixed(6) },
        }));
        setGeoState("ok");
      },
      () => setGeoState("error"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[14.5px] font-medium text-nevo-blue"
      >
        <ArrowLeft size={17} aria-hidden />
        Savatga qaytish
      </button>

      <div className="mt-2 rounded-xl2 border border-line bg-surface p-4 shadow-card">
        <h2 className="text-[18px] font-bold tracking-tight">Buyurtma ma&apos;lumotlari</h2>
        <p className="mt-1 text-[13.5px] leading-snug text-muted">
          So&apos;rov raqami: <span className="font-semibold text-ink">{requestId}</span>
        </p>

        {/* Olish usuli */}
        <fieldset className="mt-4">
          <legend className="text-[13px] font-semibold uppercase tracking-wide text-muted">
            Olish usuli
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { key: "yetkazish", icon: Truck, label: "Yetkazib berish" },
              { key: "olib-ketish", icon: Store, label: "Filialdan olaman" },
            ] as const).map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => {
                  setMethod(o.key);
                  track("delivery_selected", { method: o.key });
                }}
                className={cn(
                  "flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-3 text-[14.5px] font-medium transition-colors",
                  method === o.key
                    ? "border-nevo-blue bg-tintbg text-nevo-blue"
                    : "border-line bg-surface text-ink hover:bg-tintbg",
                )}
              >
                <o.icon size={17} aria-hidden />
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>

        {method === "yetkazish" && (
          <>
            <div className="mt-4 flex gap-2.5 rounded-xl bg-tintbg p-3">
              <Info size={16} aria-hidden className="mt-0.5 shrink-0 text-nevo-blue" />
              <p className="text-[13px] leading-snug text-ink">
                Lokatsiya <span className="font-semibold">shart emas</span>. Qishloq
                manzilini yozsangiz ham yetib boramiz — mo&apos;ljalni aniqroq yozing.
              </p>
            </div>

            <div className="mt-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input className={field} placeholder="Viloyat" value={address.viloyat} onChange={set("viloyat")} aria-label="Viloyat" />
                <input className={field} placeholder="Tuman *" value={address.tuman} onChange={set("tuman")} onBlur={() => setTouched(true)} aria-label="Tuman" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input className={field} placeholder="Qishloq / shahar" value={address.qishloq} onChange={set("qishloq")} aria-label="Qishloq yoki shahar" />
                <input className={field} placeholder="Mahalla" value={address.mahalla} onChange={set("mahalla")} aria-label="Mahalla" />
              </div>
              <div className="grid grid-cols-[1fr_96px] gap-2">
                <input className={field} placeholder="Ko'cha" value={address.kocha} onChange={set("kocha")} aria-label="Ko'cha" />
                <input className={field} placeholder="Uy №" value={address.uy} onChange={set("uy")} aria-label="Uy raqami" />
              </div>
              <input
                className={field}
                placeholder="Mo'ljal — masalan: maktab yonidagi oq darvoza"
                value={address.moljal}
                onChange={set("moljal")}
                aria-label="Mo'ljal"
              />

              <button
                type="button"
                onClick={askLocation}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[14.5px] font-medium text-ink transition-colors hover:bg-tintbg"
              >
                {geoState === "loading" ? (
                  <Loader2 size={16} aria-hidden className="animate-spin" />
                ) : (
                  <MapPin size={16} aria-hidden />
                )}
                {geoState === "ok" ? "Lokatsiya qo'shildi ✓" : "Lokatsiyamni qo'shish (ixtiyoriy)"}
              </button>
              {geoState === "error" && (
                <p className="text-[12.5px] text-muted">
                  Lokatsiya olinmadi — muammo emas, manzil yozuvi yetarli.
                </p>
              )}
            </div>

            {touched && !addressOk && (
              <p className="mt-2 text-[13px] text-red-600">
                Kamida tuman va yana bitta aniqlik (qishloq, mahalla, ko&apos;cha yoki
                mo&apos;ljal) yozing.
              </p>
            )}
          </>
        )}

        {method === "olib-ketish" && !HAS_BRANCHES && (
          <div className="mt-4 flex gap-2.5 rounded-xl bg-tintbg p-3">
            <Info size={16} aria-hidden className="mt-0.5 shrink-0 text-nevo-blue" />
            <p className="text-[13px] leading-snug text-ink">
              Qaysi filialdan olish qulayligini operator siz bilan kelishadi —
              filial ro&apos;yxati saytga hali kiritilmagan.
            </p>
          </div>
        )}

        {method === "olib-ketish" && HAS_BRANCHES && (
          <ul className="mt-3 space-y-2">
            {BRANCHES.map((b) => (
              <li key={b.id} className="rounded-xl border border-line p-3">
                <p className="text-[14.5px] font-medium">{b.name}</p>
                <p className="text-[13px] text-muted">{b.address}</p>
              </li>
            ))}
          </ul>
        )}

        {/* Aloqa */}
        <div className="mt-4 space-y-2">
          <input className={field} placeholder="Ismingiz" value={name} onChange={(e) => setName(e.target.value)} aria-label="Ismingiz" />
          <input
            className={field}
            type="tel"
            inputMode="tel"
            placeholder="Telefon raqamingiz *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setTouched(true)}
            aria-label="Telefon raqamingiz"
          />
          {touched && !phoneOk && (
            <p className="text-[13px] text-red-600">Telefon raqamini to&apos;liq yozing.</p>
          )}
          <textarea
            className={cn(field, "min-h-[88px] py-3")}
            placeholder="Izoh (ixtiyoriy) — qachon kerak, qanday yetkazilsin..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Izoh"
          />
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3">
          <span className="text-[14.5px] text-muted">Jami (sayt narxi)</span>
          <span className="text-[20px] font-bold tracking-tight">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Yuborish */}
      <div className="mt-4 rounded-xl2 border border-line bg-surface p-4 shadow-card">
        <h3 className="text-[16px] font-semibold">So&apos;rovni yuborish</h3>
        <p className="mt-1 text-[13.5px] leading-snug text-muted">
          Matn tayyor. Nusxa oling va Instagram Direct yoki telefon orqali yuboring —
          operator {requestId} raqami bo&apos;yicha javob beradi.
        </p>

        {!ready && (
          <p className="mt-3 rounded-xl bg-tintbg p-3 text-[13.5px] leading-snug text-ink">
            Yuborishdan oldin telefon raqami
            {method === "yetkazish" ? " va manzilni" : "ni"} to&apos;ldiring.
          </p>
        )}

        <div className={cn("mt-3", !ready && "pointer-events-none opacity-50")}>
          <ContactActions
            message={message}
            onSent={() => track("order_submitted", { id: requestId, total, count: lines.length })}
          />
        </div>
      </div>
    </div>
  );
}
