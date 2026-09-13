import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { absolute } from "@/lib/seo";

/**
 * sitemap.xml — Google qaysi sahifalar borligini shu yerdan biladi.
 * Mahsulot qo'shilsa o'zi yangilanadi.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: absolute("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absolute("/catalog"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absolute("/tanlash"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absolute("/katta-buyurtma"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absolute("/aloqa"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  for (const category of CATEGORIES) {
    pages.push({
      url: absolute(`/bolim/${category.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const product of PRODUCTS) {
    pages.push({
      url: absolute(`/product/${product.id}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return pages;
}
