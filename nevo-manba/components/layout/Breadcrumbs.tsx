import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SITE_URL, withBase } from "@/lib/seo";

export type Crumb = { label: string; href?: string };

/**
 * Yo'l ko'rsatkichi + Google uchun BreadcrumbList belgisi.
 *
 * Bitta joyda yozilgani uchun qidiruv natijasida ham,
 * sahifada ham bir xil ko'rinadi.
 */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Bosh sahifa", href: "/" }, ...items];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${SITE_URL}${withBase(c.href)}` } : {}),
    })),
  };

  return (
    <>
      <nav aria-label="Yo'l">
        <ol className="flex flex-wrap items-center gap-x-1 text-[13px] text-muted">
          {all.map((c, i) => (
            <li key={`${c.label}-${i}`} className="flex items-center gap-x-1">
              {i > 0 && <ChevronRight size={13} aria-hidden className="shrink-0" />}
              {c.href && i < all.length - 1 ? (
                <Link
                  href={c.href}
                  className="-mx-1 inline-flex min-h-[40px] items-center rounded px-1 hover:text-nevo-blue"
                >
                  {c.label}
                </Link>
              ) : (
                <span className="inline-flex min-h-[40px] items-center" aria-current={i === all.length - 1 ? "page" : undefined}>
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
