"use client";

import { useEffect, useRef, useState } from "react";
import ProductArt from "./ProductArt";
import { BLUR } from "@/data/blur";
import { cn } from "@/lib/utils";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

type Props = {
  /** Haqiqiy foto (public/mahsulot/<image>.webp). */
  image?: string;
  /** Foto bo'lmasa — texnik chizma turi. */
  art?: string;
  artLabel?: string;
  title: string;
  priority?: boolean;
  className?: string;
};

/**
 * Mahsulot tasviri.
 *
 * Foto bor bo'lsa — foto (yuklanmaguncha xira kichik nusxa ko'rinadi).
 * Foto yo'q bo'lsa — texnik chizma. Fitting, mufta, zaglushka kabi
 * qismlarni sanoat kataloglarida ham chizma bilan ko'rsatishadi.
 */
export default function ProductPhoto({
  image,
  art,
  artLabel,
  title,
  priority = false,
  className,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const blur = image ? BLUR[image] : undefined;

  useEffect(() => {
    const el = ref.current;
    if (el?.complete && el.naturalWidth > 0) setLoaded(true);
  }, []);

  if (!image) {
    return <ProductArt art={art ?? "mufta"} label={artLabel} title={title} className={className} />;
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-tintbg", className)}>
      {blur && !loaded && (
        <img
          src={blur}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-lg"
        />
      )}
      <img
        ref={ref}
        src={`${BASE}/mahsulot/${image}.webp`}
        alt={title}
        width={512}
        height={512}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "relative h-full w-full object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
