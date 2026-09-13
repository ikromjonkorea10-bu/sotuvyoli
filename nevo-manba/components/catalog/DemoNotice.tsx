"use client";

import { useEffect, useState } from "react";
import { Info, X } from "lucide-react";

const KEY = "nevo-demo-notice";

/**
 * Narx qayerdan kelganini bir marta aytadigan qatorcha.
 *
 * Narxlar endi NEVO GROUP ning o'z praysidan — namuna emas. Lekin
 * prays sanasi bor va ba'zilari dollardan o'girilgan, shuning uchun
 * "aniq narxni tasdiqlang" yozuvi qoladi. Foydalanuvchi yopsa
 * qaytib chiqmaydi.
 */
export default function DemoNotice() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);

  if (hidden) return null;

  return (
    <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-line bg-tintbg px-3.5 py-3">
      <Info size={17} className="mt-[2px] shrink-0 text-nevo-blue" aria-hidden />
      <p className="flex-1 text-[13.5px] leading-snug text-muted">
        Narxlar NEVO GROUP praysidan olingan. Prays vaqti-vaqti bilan yangilanadi —
        buyurtma berishdan oldin operatorimiz aniq narxni tasdiqlaydi.
      </p>
      <button
        type="button"
        aria-label="Yopish"
        onClick={() => {
          setHidden(true);
          try {
            localStorage.setItem(KEY, "1");
          } catch {
            /* saqlanmasa ham muhim emas */
          }
        }}
        className="-mr-1.5 -mt-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface"
      >
        <X size={15} aria-hidden />
      </button>
    </div>
  );
}
