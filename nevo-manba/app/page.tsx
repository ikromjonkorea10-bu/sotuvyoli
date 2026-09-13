import Shell from "@/components/layout/Shell";
import Hero from "@/components/home/Hero";
import QuoteRequest from "@/components/home/QuoteRequest";
import TrustStats from "@/components/home/TrustStats";
import PopularSections from "@/components/home/PopularSections";
import TwoPaths from "@/components/home/TwoPaths";
import ProductRail from "@/components/home/ProductRail";
import WhyNevo from "@/components/home/WhyNevo";
import HumanHelp from "@/components/home/HumanHelp";
import FinalCTA from "@/components/home/FinalCTA";
import HomeSticky from "@/components/home/HomeSticky";
import { PRODUCTS } from "@/data/products";

export default function HomePage() {
  const selected = PRODUCTS.slice(0, 8);
  const budget = PRODUCTS.slice()
    .sort((a, b) => a.price - b.price)
    .slice(0, 8);

  return (
    <Shell>
      <Hero />
      <QuoteRequest />
      <TrustStats />
      <PopularSections />
      <TwoPaths />
      <ProductRail
        title="Tanlangan mahsulotlar"
        subtitle="Ko'p so'raladigan pozitsiyalar"
        products={selected}
      />
      <ProductRail
        title="Arzon narxlar"
        subtitle="Kichik xarid uchun ham keldik"
        products={budget}
      />
      <WhyNevo />
      <HumanHelp />
      <FinalCTA />
      <HomeSticky />
    </Shell>
  );
}
