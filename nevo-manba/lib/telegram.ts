"use client";

/**
 * Telegram Mini App ustidagi yupqa qatlam.
 *
 * Demo oddiy brauzerda ham to'liq ishlaydi — Telegram SDK shart emas.
 * Keyinchalik rasmiy SDK qo'shilsa, UI ni qayta yozish kerak bo'lmaydi.
 */
type TelegramWebApp = {
  ready?: () => void;
  expand?: () => void;
  close?: () => void;
  openTelegramLink?: (url: string) => void;
  openLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred?: (style: string) => void;
    notificationOccurred?: (type: string) => void;
  };
  isVersionAtLeast?: (v: string) => boolean;
  platform?: string;
};

function tg(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { Telegram?: { WebApp?: TelegramWebApp } })
    .Telegram?.WebApp ?? null;
}

export function isInsideTelegram(): boolean {
  return Boolean(tg()?.platform);
}

export function initMiniApp(): void {
  const app = tg();
  if (!app) return;
  try {
    app.ready?.();
    app.expand?.();
  } catch {
    /* eski versiyalar — muhim emas */
  }
}

/**
 * Tashqi havolani ochish (Instagram va h.k.).
 *
 * Telegram ichida oddiy window.open ba'zan bloklanadi —
 * shuning uchun avval Mini App'ning o'z usuli sinaladi.
 */
export function openExternal(url: string): void {
  const app = tg();
  try {
    if (app?.openLink) {
      app.openLink(url);
      return;
    }
  } catch {
    /* pastdagi zaxira yo'lga o'tamiz */
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function closeMiniApp(): void {
  try {
    tg()?.close?.();
  } catch {
    /* brauzerda yopib bo'lmaydi */
  }
}

export function hapticFeedback(style: "light" | "medium" | "success" = "light"): void {
  try {
    const h = tg()?.HapticFeedback;
    if (!h) return;
    if (style === "success") h.notificationOccurred?.("success");
    else h.impactOccurred?.(style);
  } catch {
    /* qo'llab-quvvatlanmasa e'tiborsiz */
  }
}
