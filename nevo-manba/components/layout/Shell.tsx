import TopBar from "./TopBar";
import Header from "./Header";
import CategoryNav from "./CategoryNav";
import Footer from "./Footer";
import BottomNavigation from "./BottomNavigation";

/** Ilova qobig'i: yuqori panel + header + bo'limlar + kontent + futer + pastki menyu. */
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <Header />
      <CategoryNav />
      <main className="mx-auto max-w-shell px-5">{children}</main>
      <Footer />
      <div className="pb-[132px] lg:pb-0" />
      <BottomNavigation />
    </>
  );
}
