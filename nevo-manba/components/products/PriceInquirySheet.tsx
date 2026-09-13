"use client";

import Sheet from "@/components/ui/Sheet";
import ContactActions from "./ContactActions";
import ProductPhoto from "./ProductPhoto";
import { buildProductInquiryMessage } from "@/lib/contact";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/types/product";

type Props = { product: CatalogItem | null; onClose: () => void };

export default function PriceInquirySheet({ product, onClose }: Props) {
  return (
    <Sheet open={Boolean(product)} onClose={onClose} title="Buyurtma berish">
      {product && (
        <>
          <p className="text-[15px] leading-snug text-muted">
            Tayyor xabarni nusxalab bizga yuboring — mahsulot kodi ichida yozilgan.
            Mutaxassisimiz aniq narx va mavjudlikni tasdiqlaydi.
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-tintbg p-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
              <ProductPhoto
                image={product.image}
                art={product.art}
                artLabel={product.artLabel}
                title={product.name}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium leading-tight">{product.name}</p>
              <p className="mt-0.5 text-[13px] font-semibold text-ink">
                {formatPrice(product.price)} <span className="font-normal text-muted">/ 1 {product.unit}</span>
              </p>
              <p className="mt-0.5 text-[12.5px] text-muted">Kod: {product.sku}</p>
            </div>
          </div>

          <div className="mt-4">
            <ContactActions message={buildProductInquiryMessage(product)} />
          </div>
        </>
      )}
    </Sheet>
  );
}
