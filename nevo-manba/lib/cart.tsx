"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CatalogItem } from "@/types/product";

/**
 * Savat — butunlay brauzerda.
 *
 * Hech qanday server yo'q: buyurtma ma'lumoti hech qayerga yuborilmaydi.
 * Mijoz "Buyurtmani rasmiylashtirish" bosganda tayyor matn yig'iladi va
 * u Instagram Directga yoki telefonga o'tadi. Soxta "buyurtmangiz
 * qabul qilindi" yozuvi YO'Q — chunki uni qabul qiladigan tizim yo'q.
 */

export type CartLine = {
  id: string;
  sku: string;
  name: string;
  price: number;
  unit: string;
  image?: string;
  art?: string;
  artLabel?: string;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  count: number;
  total: number;
  add: (item: CatalogItem, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** localStorage o'qilguncha true — SSR va brauzer mos kelishi uchun. */
  loading: boolean;
};

const KEY = "nevo.cart.v1";
const CartContext = createContext<CartState | null>(null);

function read(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l) => l && typeof l.id === "string" && typeof l.qty === "number" && l.qty > 0,
    );
  } catch {
    return []; // maxfiy rejim yoki o'chirilgan xotira — savat shunchaki saqlanmaydi
  }
}

function write(lines: CartLine[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* saqlab bo'lmasa ham savat shu sessiyada ishlayveradi */
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLines(read());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) write(lines);
  }, [lines, loading]);

  // Boshqa oynada savat o'zgarsa — bu yerda ham yangilanadi
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setLines(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((item: CatalogItem, qty = 1) => {
    setLines((current) => {
      const found = current.find((l) => l.id === item.id);
      if (found) {
        return current.map((l) => (l.id === item.id ? { ...l, qty: l.qty + qty } : l));
      }
      return [
        ...current,
        {
          id: item.id,
          sku: item.sku,
          name: item.name,
          price: item.price,
          unit: item.unit,
          image: item.image,
          art: item.art,
          artLabel: item.artLabel,
          qty,
        },
      ];
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((current) =>
      qty <= 0
        ? current.filter((l) => l.id !== id)
        : current.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, 9999) } : l)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setLines((current) => current.filter((l) => l.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartState>(
    () => ({
      lines,
      count: lines.reduce((sum, l) => sum + l.qty, 0),
      total: lines.reduce((sum, l) => sum + l.qty * l.price, 0),
      add,
      setQty,
      remove,
      clear,
      loading,
    }),
    [lines, add, setQty, remove, clear, loading],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart faqat CartProvider ichida ishlaydi");
  return ctx;
}
