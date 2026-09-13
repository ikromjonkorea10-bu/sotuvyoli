/**
 * Kompaniya aloqa ma'lumotlari — FAQAT shu yerda turadi.
 * Bir joyda o'zgartirilsa, butun saytda o'zgaradi.
 */
export const BUSINESS = {
  name: "NEVO GROUP",
  tagline: "Santexnika va qurilish mahsulotlari",
  /** Yetkazib berish hududi — butun mamlakat bo'ylab. */
  location: "O'zbekiston",
  assortment: "10 000+",

  /** Instagram sahifasi (@ belgisisiz). */
  instagram: "nevo_group_uzbekistan",

  /**
   * Telefon raqamlari. Birinchisi asosiy.
   * label — ekranda ko'rinadigan ko'rinish, tel — bosilganda teriladigan raqam.
   */
  phones: [
    { label: "+998 95 260 11 00", tel: "+998952601100" },
    { label: "+998 99 863 11 00", tel: "+998998631100" },
  ],
} as const;

export const PLACEHOLDER_PREFIX = "REPLACE_WITH";
