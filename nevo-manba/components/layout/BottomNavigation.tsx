"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingCart, Phone } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { hapticFeedback } from "@/lib/telegram";

const ITEMS = [
  { href: "/", label: "Bosh sahifa", icon: Home, match: (p: string) => p === "/" },
  { href: "/catalog", label: "Katalog", icon: LayoutGrid, match: (p: string) => p.startsWith("/catalog") && !p.includes("search") },
  { href: "/savat", label: "Savat", icon: ShoppingCart, match: (p: string) => p.startsWith("/savat") },
  { href: "/aloqa", label: "Aloqa", icon: Phone, match: (p: string) => p.startsWith("/aloqa") },
];

export default function BottomNavigation() {
  const pathname = usePathname() || "/";
  const { count } = useCart();

  return (
    <nav
      aria-label="Asosiy menyu"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden"
    >
      <ul className="mx-auto flex max-w-shell">
        {ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.label} className="flex-1">
              <Link
                href={item.href}
                onClick={() => hapticFeedback()}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                  active ? "text-nevo-blue" : "text-muted hover:text-ink",
                )}
              >
                <span className="relative">
                  <Icon size={20} aria-hidden />
                  {item.href === "/savat" && count > 0 && (
                    <span
                      aria-hidden
                      className="absolute -right-2.5 -top-1.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-nevo-blue px-1 text-[10px] font-bold leading-none text-white"
                    >
                      {count > 99 ? "99+" : count}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
