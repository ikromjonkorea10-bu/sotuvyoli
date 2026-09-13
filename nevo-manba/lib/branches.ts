import file from "@/data/branches.json";

/**
 * Filiallar va ombor qoldig'i.
 *
 * QOIDA: bu yerda faqat NEVO GROUP tasdiqlagan ma'lumot bo'ladi.
 * Ma'lumot yo'q ekan — sayt "operator aniqlaydi" deydi, o'ylab
 * topilgan filial yoki qoldiq KO'RSATILMAYDI.
 */

export type Branch = {
  id: string;
  name: string;
  address: string;
  phone?: string;
  hours?: string;
  deliveryArea?: string;
  geo?: { lat: number; lon: number };
  active: boolean;
};

export type StockLevel = "bor" | "yoq" | "nomalum";

export const BRANCHES: Branch[] = ((file as { branches?: Branch[] }).branches ?? []).filter(
  (b) => b.active,
);

/** Filial ma'lumoti umuman kiritilganmi. */
export const HAS_BRANCHES = BRANCHES.length > 0;

/**
 * Mahsulotning filialdagi holati.
 *
 * Qoldiq ma'lumoti ulanmagan ekan — hamma joyda "nomalum" qaytadi,
 * ya'ni sahifada "Operator aniqlaydi" yozuvi chiqadi.
 */
export function stockFor(_sku: string, _branchId: string): StockLevel {
  return "nomalum";
}

export const STOCK_LABEL: Record<StockLevel, string> = {
  bor: "Bor",
  yoq: "Hozir yo'q",
  nomalum: "Operator aniqlaydi",
};
