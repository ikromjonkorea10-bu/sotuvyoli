import type { Category } from "@/types/category";

/**
 * Bo'lim daraxti — NEVO GROUP praysidagi haqiqiy taqsimotga mos.
 * Bu fayl QO'LDA tahrirlanmaydi: scripts/import_nevo.py uni qayta yozadi.
 */
export const CATEGORIES: Category[] = [
  {
    slug: "truba-va-fitinglar",
    name: "Truba va fitinglar",
    hint: "PPR, polietilen, kompression",
    icon: "pipe",
    children: [
      { slug: "polietilen-fitinglar", name: "Polietilen fitinglar" },
      { slug: "trubalar", name: "Trubalar" },
      { slug: "kompression-fitinglar", name: "Kompression fitinglar" },
      { slug: "xomut-va-mahkamlagich", name: "Xomut va mahkamlagichlar" },
      { slug: "ppr-fitinglar", name: "PPR fitinglar" },
      { slug: "kran-va-ventil", name: "Kran va ventillar" },
    ],
  },
  {
    slug: "zapor-armatura",
    name: "Zapor armatura",
    hint: "Zadvijka, zatvor, filtr, flanets",
    icon: "valve",
    children: [
      { slug: "zadvijkalar", name: "Zadvijkalar" },
      { slug: "flanets-va-kompensator", name: "Flanets va kompensator" },
      { slug: "zatvor-va-klapan", name: "Zatvor va klapanlar" },
      { slug: "filtr-va-vantuz", name: "Filtr va vantuz" },
    ],
  },
  {
    slug: "yongin-jihozlari",
    name: "Yong'in jihozlari",
    hint: "Shlang, gidrant, yong'in krani",
    icon: "fire",
    children: [
      { slug: "yongin-shlang", name: "Yong'in shlangi va fitingi" },
      { slug: "gidrant-va-kran", name: "Gidrant va kran" },
    ],
  },
  {
    slug: "isitish-tizimi",
    name: "Isitish tizimi",
    hint: "Suv isitgichlar",
    icon: "radiator",
    children: [
      { slug: "suv-isitgichlar", name: "Suv isitgichlar" },
    ],
  },
  {
    slug: "elektr-jihozlari",
    name: "Elektr jihozlari",
    hint: "Transformator podstansiyalari",
    icon: "power",
    children: [
      { slug: "transformator", name: "Transformator podstansiyalari" },
    ],
  },
];

export const CATEGORY_BY_NAME = new Map(CATEGORIES.map((c) => [c.name, c]));
export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export const SUBCATEGORIES = CATEGORIES.flatMap((c) =>
  c.children.map((s) => ({ ...s, parent: c.name, parentSlug: c.slug })),
);

export const SUBCATEGORY_BY_SLUG = new Map(SUBCATEGORIES.map((s) => [s.slug, s]));
export const SUBCATEGORY_BY_NAME = new Map(SUBCATEGORIES.map((s) => [s.name, s]));
