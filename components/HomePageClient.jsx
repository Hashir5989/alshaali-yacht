"use client";

import { useState } from "react";
import Header from "@/components/Header";
import LaPausaHomeExperience from "@/components/LaPausaHomeExperience";
import Footer from "@/components/Footer";
import VipEnquiryModal from "@/components/VipEnquiryModal";

export default function HomePageClient({
  sections = [],
  articles = null,
  testimonials = null,
  comfortableBoats = null,
  pageTitle = null,
}) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [preselectedYacht, setPreselectedYacht] = useState("");

  const handleOpenEnquiry = (yachtName = "") => {
    setPreselectedYacht(yachtName);
    setEnquiryOpen(true);
  };

  const handleCloseEnquiry = () => {
    setEnquiryOpen(false);
    setPreselectedYacht("");
  };

  return (
    <>
      <Header onOpenEnquiry={handleOpenEnquiry} />

      <main className="flex-grow bg-[#000c18]">
        {pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null}
        <LaPausaHomeExperience
          sections={sections}
          articles={articles}
          testimonials={testimonials}
          comfortableBoats={comfortableBoats}
          onOpenEnquiry={handleOpenEnquiry}
        />
      </main>

      <Footer onOpenEnquiry={handleOpenEnquiry} />

      <VipEnquiryModal
        isOpen={enquiryOpen}
        onClose={handleCloseEnquiry}
        preselectedYacht={preselectedYacht}
      />
    </>
  );
}
