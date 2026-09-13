import { BUSINESS } from "./business";

/**
 * SEO uchun umumiy joy — manzil, schema.org belgilari.
 *
 * QOIDA: bu yerda ham o'ylab topilgan ma'lumot yo'q. Manzil, ish
 * vaqti, reyting, sertifikat yozilmaydi — chunki ular tasdiqlanmagan.
 */

/** Domen ulanganda shu qatorni o'zgartirasiz — qolgani o'zi moslashadi. */
export const SITE_URL = "https://sotuvyoli.onrender.com";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Ichki yo'lga basePath qo'shadi: "/catalog" -> "/nevo/catalog/" */
export function withBase(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const full = `${BASE}${clean}`;
  if (full.includes("?") || full.includes("#") || full.endsWith("/")) return full;
  // Fayl (rasm, sitemap.xml) — oxiriga "/" qo'yilmaydi
  if (/\.[a-z0-9]{2,5}$/i.test(full)) return full;
  return `${full}/`;
}

export function absolute(path: string): string {
  return `${SITE_URL}${withBase(path)}`;
}

/**
 * Tashkilot belgisi. Faqat aniq bilgan narsamiz yoziladi:
 * nom, Instagram, telefonlar, faoliyat hududi.
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    name: BUSINESS.name,
    description: BUSINESS.tagline,
    url: absolute("/"),
    image: absolute("/brand/nevo-logo.png"),
    telephone: BUSINESS.phones.map((p) => p.tel),
    sameAs: [`https://instagram.com/${BUSINESS.instagram}`],
    areaServed: { "@type": "Country", name: "Uzbekistan" },
    // Manzil, ish vaqti va reyting ATAYLAB yozilmagan — tasdiqlanmagan.
  };
}

/**
 * Mahsulot belgisi.
 *
 * Narx demo bo'lgani uchun `priceValidUntil` va `availability`
 * bo'rttirilmaydi: mavjudlikni operator tasdiqlaydi.
 */
export function productJsonLd(product: {
  name: string;
  sku: string;
  brand?: string;
  shortDescription: string;
  price: number;
  id: string;
  image?: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    category: product.category,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.image ? { image: absolute(`/mahsulot/${product.image}.webp`) } : {}),
    offers: {
      "@type": "Offer",
      url: absolute(`/product/${product.id}`),
      priceCurrency: "UZS",
      price: product.price,
      availability: "https://schema.org/InStoreOnly",
      seller: { "@type": "Organization", name: BUSINESS.name },
    },
  };
}

/** Sayt ichida qidirish — Google natijada qidiruv maydonini ko'rsatishi mumkin. */
export function searchActionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BUSINESS.name,
    url: absolute("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absolute("/catalog")}?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}
