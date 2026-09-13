import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { BUSINESS } from "@/lib/business";
import { CartProvider } from "@/lib/cart";
import { organizationJsonLd, searchActionJsonLd, absolute } from "@/lib/seo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Inter o'z serverimizdan beriladi (Google Fonts'ga so'rov yo'q).
 * Telegram Mini App ichida tashqi so'rov kamaygani sayin ochilish tezlashadi.
 */
const inter = localFont({
  src: [
    { path: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/inter-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sotuvyoli.onrender.com"),
  title: `${BUSINESS.name} — ${BUSINESS.tagline}`,
  description: `${BUSINESS.assortment} santexnika va qurilish mahsulotlari. Mahsulotni toping, narx va mavjudligini biz bilan aniqlang. ${BUSINESS.location} bo'ylab yetkazib berish.`,
  openGraph: {
    title: `${BUSINESS.name} — ${BUSINESS.tagline}`,
    description: `${BUSINESS.assortment} mahsulot. Qidiring, toping, narxini so'rang.`,
    type: "website",
    locale: "uz_UZ",
    images: [{ url: `${BASE}/brand/nevo-logo.png`, width: 512, height: 512 }],
  },
  alternates: { canonical: absolute("/") },
  icons: {
    icon: `${BASE}/brand/nevo-logo-sm.png`,
    apple: `${BASE}/brand/nevo-logo.png`,
  },
};

export const viewport: Viewport = {
  themeColor: "#1D4ED8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={inter.variable}>
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(searchActionJsonLd()) }}
        />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
