"use client";

import Sheet from "@/components/ui/Sheet";
import ContactActions from "./ContactActions";
import { buildGeneralInquiryMessage } from "@/lib/contact";

type Props = { open: boolean; onClose: () => void };

/** Umumiy so'rov paneli — mahsulot tanlanmagan holat uchun. */
export default function GeneralInquirySheet({ open, onClose }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title="Mutaxassis bilan bog'lanish">
      <p className="text-[15px] leading-snug text-muted">
        Nima kerakligini yozing — mahsulot nomi, o&apos;lchami yoki shunchaki vazifasi. Kerakli
        variantni topib, narx va mavjudligini aytamiz.
      </p>

      <div className="mt-4">
        <ContactActions message={buildGeneralInquiryMessage()} />
      </div>
    </Sheet>
  );
}
