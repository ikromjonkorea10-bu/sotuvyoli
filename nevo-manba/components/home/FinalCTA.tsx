import AskButton from "@/components/products/AskButton";

export default function FinalCTA() {
  return (
    <section className="mt-10 rounded-xl2 bg-nevo-navy px-5 py-8 text-white sm:px-8 sm:py-10">
      <h2 className="text-[22px] font-bold leading-snug tracking-tight sm:text-[27px]">
        Kerakli mahsulotni topdingizmi?
      </h2>
      <p className="mt-2 max-w-[44ch] text-[15px] leading-snug text-white/70">
        Narx va mavjudligini bilish uchun biz bilan bog&apos;laning.
      </p>
      <div className="mt-5 sm:max-w-sm">
        <AskButton label="Bog'lanish" className="bg-white !text-nevo-navy" />
      </div>
    </section>
  );
}
