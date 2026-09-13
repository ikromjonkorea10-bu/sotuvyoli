"use client";

import { AlertTriangle, RotateCw } from "lucide-react";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-shell flex-col items-center justify-center px-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tintbg text-nevo-blue">
        <AlertTriangle size={26} aria-hidden />
      </div>
      <h1 className="mt-5 text-xl font-semibold">Xatolik yuz berdi</h1>
      <p className="mt-2 max-w-sm text-[15px] text-muted">
        Sahifani ko'rsatib bo'lmadi. Qayta urinib ko'ring.
      </p>
      <button
        onClick={reset}
        className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-nevo-blue px-5 font-medium text-white"
      >
        <RotateCw size={17} aria-hidden />
        Qayta yuklash
      </button>
    </main>
  );
}
