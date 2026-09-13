import { BUSINESS } from "./business";
import type { CatalogItem } from "@/types/product";

/** Instagram sahifasi. */
export function getInstagramUrl(): string {
  return `https://instagram.com/${BUSINESS.instagram}`;
}

/** Instagram Direct — to'g'ridan-to'g'ri yozish oynasi. */
export function getInstagramDmUrl(): string {
  return `https://ig.me/m/${BUSINESS.instagram}`;
}

export function getPhones() {
  return BUSINESS.phones;
}

export function getPhoneUrl(tel: string): string {
  return `tel:${tel.replace(/[^\d+]/g, "")}`;
}

/**
 * Mahsulot bo'yicha tayyor so'rov matni.
 *
 * Instagram Direct'ga matnni oldindan yozib bo'lmaydi (Telegramdan farqi shu),
 * shuning uchun matn nusxa olinadigan qilib ko'rsatiladi.
 * Narx va mavjudlik bu yerda ham uydirilmaydi.
 */
export function buildProductInquiryMessage(product: CatalogItem): string {
  return [
    "Assalomu alaykum!",
    `Katalogdan buyurtma: ${product.name}`,
    `Kod: ${product.sku}`,
    "Aniq narxi va mavjudligini ayta olasizmi?",
  ].join("\n");
}

export function buildGeneralInquiryMessage(): string {
  return "Assalomu alaykum! Mahsulot bo'yicha savolim bor edi.";
}
