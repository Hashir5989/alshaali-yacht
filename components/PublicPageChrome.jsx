"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VipEnquiryModal from "@/components/VipEnquiryModal";
import { useState } from "react";

export default function PublicPageChrome({ children, dark = false }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");

  return (
    <>
      <Header onOpenEnquiry={(name = "") => { setSelected(name); setOpen(true); }} />
      <main className={`${dark ? "min-h-screen bg-[#202020] text-white" : "min-h-screen bg-white text-[#202020]"} overflow-x-hidden`}>
        {children}
      </main>
      <Footer onOpenEnquiry={(name = "") => { setSelected(name); setOpen(true); }} />
      <VipEnquiryModal isOpen={open} onClose={() => setOpen(false)} preselectedYacht={selected} />
    </>
  );
}
