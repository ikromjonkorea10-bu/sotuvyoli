import type { Metadata } from "next";
import Shell from "@/components/layout/Shell";
import CartView from "@/components/cart/CartView";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata: Metadata = {
  title: "Savat — NEVO GROUP",
  description: "Tanlagan mahsulotlaringiz. Buyurtmani rasmiylashtiring — operator narx va mavjudlikni tasdiqlaydi.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <Shell>
      <div className="pt-4">
        <Breadcrumbs items={[{ label: "Savat" }]} />
        <h1 className="mt-2 text-[24px] font-bold tracking-tight sm:text-[30px]">Savat</h1>
      </div>
      <div className="mt-5">
        <CartView />
      </div>
    </Shell>
  );
}
