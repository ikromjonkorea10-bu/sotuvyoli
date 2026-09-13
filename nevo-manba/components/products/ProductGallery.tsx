"use client";

import { motion } from "framer-motion";
import ProductPhoto from "./ProductPhoto";

/**
 * Mahsulot tasviri bloki.
 *
 * Bitta toza rasm — soxta "3 ta foto" galereyasi yasalmaydi.
 */
type Props = { image?: string; art?: string; artLabel?: string; title: string };

export default function ProductGallery({ image, art, artLabel, title }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="mx-auto w-full max-w-[540px] overflow-hidden rounded-xl2 border border-line bg-tintbg"
    >
      {/*
        MUHIM: 540px dan kattaroq qilinmaydi. Rasmlar 512px qilib
        saqlanadi (manba — mijozning prays varag'i, undan kattasi yo'q).
        Blokni kengaytirsak brauzer rasmni cho'zadi va xira ko'rinadi.
      */}
      <div className="aspect-square w-full">
        <ProductPhoto image={image} art={art} artLabel={artLabel} title={title} priority />
      </div>
    </motion.div>
  );
}
