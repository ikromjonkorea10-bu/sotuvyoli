"use client";

import { useState } from "react";
import StickyOrderButton from "@/components/layout/StickyOrderButton";
import GeneralInquirySheet from "@/components/products/GeneralInquirySheet";

export default function HomeSticky() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <StickyOrderButton
        label="Mutaxassisdan so'rash"
        onClick={() => setOpen(true)}
      />
      <GeneralInquirySheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
