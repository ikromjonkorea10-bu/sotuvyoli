/** 1 782 000 so'm ko'rinishida — O'zbekistonda qabul qilingan yozuv. */
export function formatPrice(value: number): string {
  return `${value.toLocaleString("ru-RU").replace(/ /g, " ")} so'm`;
}

/** Narxni birlik bilan: "42 000 so'm / qop". */
export function formatPriceWithUnit(value: number, unit: string): string {
  return `${formatPrice(value)} / ${unit}`;
}
