/**
 * Hodisa qatlami — hozir hech qayerga yuborilmaydi.
 *
 * Google Analytics, Yandex Metrika yoki Meta Pixel ulanganda faqat
 * shu faylni o'zgartirish kifoya: sahifalarga tegilmaydi.
 * Hozircha hodisalar navbatda turadi (window.__nevoEvents) — shunda
 * ulangan kuni tarixni ham yuborish mumkin.
 */

export type EventName =
  | "product_view"
  | "search"
  | "filter_used"
  | "add_to_cart"
  | "remove_from_cart"
  | "checkout_started"
  | "order_submitted"
  | "phone_click"
  | "instagram_click"
  | "delivery_selected"
  | "branch_selected"
  | "b2b_request"
  | "product_finder_completed"
  | "copy_message";

export type EventPayload = Record<string, string | number | boolean | undefined>;

type QueuedEvent = { name: EventName; payload: EventPayload; at: number };

const MAX_QUEUE = 200;

declare global {
  interface Window {
    __nevoEvents?: QueuedEvent[];
    /** Tashqi analitika ulanganda shu funksiya o'rnatiladi. */
    __nevoTrack?: (name: string, payload: EventPayload) => void;
    dataLayer?: unknown[];
  }
}

export function track(name: EventName, payload: EventPayload = {}): void {
  if (typeof window === "undefined") return;

  const event: QueuedEvent = { name, payload, at: Date.now() };

  try {
    // 1) Tashqi analitika ulangan bo'lsa — unga
    if (typeof window.__nevoTrack === "function") {
      window.__nevoTrack(name, payload);
    }
    // 2) Google Tag Manager bo'lsa — dataLayer'ga
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: name, ...payload });
    }
    // 3) Har holda navbatga
    const queue = (window.__nevoEvents ??= []);
    queue.push(event);
    if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE);
  } catch {
    /* analitika hech qachon sahifani buzmasin */
  }
}
