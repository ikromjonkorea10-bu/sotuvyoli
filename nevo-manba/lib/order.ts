import { BUSINESS } from "./business";
import { formatPrice } from "./format";
import type { CartLine } from "./cart";

/**
 * Buyurtma so'rovi matnini yig'ish.
 *
 * MUHIM: bu yerda hech narsa serverga yuborilmaydi. Matn tayyorlanadi,
 * mijoz uni nusxalab Instagram Direct yoki telefon orqali yuboradi.
 * Shuning uchun "buyurtmangiz qabul qilindi" deb yozilmaydi —
 * buyurtmani NEVO operatori tasdiqlaydi.
 */

export type DeliveryMethod = "yetkazish" | "olib-ketish";

export type OrderAddress = {
  viloyat: string;
  tuman: string;
  qishloq: string;
  mahalla: string;
  kocha: string;
  uy: string;
  moljal: string;
  /** Brauzer bergan koordinata (ixtiyoriy — qishloqda majburiy emas). */
  geo?: { lat: number; lon: number } | null;
};

export type OrderDraft = {
  name: string;
  phone: string;
  method: DeliveryMethod;
  address: OrderAddress;
  note: string;
  lines: CartLine[];
  total: number;
};

export const EMPTY_ADDRESS: OrderAddress = {
  viloyat: "",
  tuman: "",
  qishloq: "",
  mahalla: "",
  kocha: "",
  uy: "",
  moljal: "",
  geo: null,
};

/**
 * So'rov raqami — brauzerda yasaladi, ikkala tomon bir narsaga
 * murojaat qilishi uchun. Bu "buyurtma tasdiqlandi" degani EMAS.
 */
export function makeRequestId(date = new Date()): string {
  const y = String(date.getFullYear()).slice(2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `NG-${y}${m}${d}-${rand}`;
}

/** Manzil bitta qatorga yig'iladi (bo'sh maydonlar tashlanadi). */
export function formatAddress(a: OrderAddress): string {
  return [a.viloyat, a.tuman, a.qishloq, a.mahalla, a.kocha, a.uy && `${a.uy}-uy`]
    .filter(Boolean)
    .join(", ");
}

/** Manzil yetarlimi — yetkazib berish uchun eng kam talab. */
export function addressIsUsable(a: OrderAddress): boolean {
  const parts = [a.tuman, a.qishloq, a.mahalla, a.kocha].filter((v) => v.trim().length > 1);
  // Tuman + yana bitta aniqlik (yoki mo'ljal) bo'lsa kifoya
  return a.tuman.trim().length > 1 && (parts.length >= 2 || a.moljal.trim().length > 2);
}

export function buildOrderMessage(order: OrderDraft, requestId: string): string {
  const lines: string[] = [];
  lines.push("Assalomu alaykum!");
  lines.push(`Saytdan buyurtma so'rovi — ${requestId}`);
  lines.push("");

  for (const [i, l] of order.lines.entries()) {
    lines.push(`${i + 1}. ${l.name}`);
    lines.push(`   Kod: ${l.sku} · ${l.qty} ${l.unit} × ${formatPrice(l.price)}`);
  }

  lines.push("");
  lines.push(`Jami (sayt narxi bo'yicha): ${formatPrice(order.total)}`);
  lines.push("");

  if (order.method === "olib-ketish") {
    lines.push("Olish usuli: filialdan o'zim olib ketaman");
  } else {
    lines.push("Olish usuli: yetkazib berish");
    const addr = formatAddress(order.address);
    if (addr) lines.push(`Manzil: ${addr}`);
    if (order.address.moljal) lines.push(`Mo'ljal: ${order.address.moljal}`);
    if (order.address.geo) {
      lines.push(
        `Lokatsiya: https://maps.google.com/?q=${order.address.geo.lat},${order.address.geo.lon}`,
      );
    }
  }

  lines.push("");
  if (order.name) lines.push(`Ism: ${order.name}`);
  if (order.phone) lines.push(`Telefon: ${order.phone}`);
  if (order.note.trim()) lines.push(`Izoh: ${order.note.trim()}`);

  lines.push("");
  lines.push("Narx va mavjudligini tasdiqlab bera olasizmi?");
  return lines.join("\n");
}

/** B2B (katta qurilish buyurtmasi) so'rovi. */
export type BulkRequest = {
  company: string;
  contact: string;
  phone: string;
  projectType: string;
  location: string;
  items: string;
  note: string;
};

export function buildBulkMessage(request: BulkRequest, requestId: string): string {
  const lines: string[] = [];
  lines.push("Assalomu alaykum!");
  lines.push(`Katta buyurtma so'rovi — ${requestId}`);
  lines.push("");
  if (request.company) lines.push(`Tashkilot: ${request.company}`);
  if (request.contact) lines.push(`Mas'ul shaxs: ${request.contact}`);
  if (request.phone) lines.push(`Telefon: ${request.phone}`);
  if (request.projectType) lines.push(`Loyiha turi: ${request.projectType}`);
  if (request.location) lines.push(`Obyekt joylashuvi: ${request.location}`);
  if (request.items.trim()) {
    lines.push("");
    lines.push("Kerakli mahsulotlar:");
    for (const row of request.items.split("\n")) {
      const t = row.trim();
      if (t) lines.push(`  - ${t}`);
    }
  }
  if (request.note.trim()) {
    lines.push("");
    lines.push(`Qo'shimcha: ${request.note.trim()}`);
  }
  lines.push("");
  lines.push(`Taklif va narx bera olasizmi? (${BUSINESS.name})`);
  return lines.join("\n");
}
