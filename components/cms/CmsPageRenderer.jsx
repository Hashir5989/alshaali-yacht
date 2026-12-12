"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VipEnquiryModal from "@/components/VipEnquiryModal";
import CmsSectionRenderer from "@/components/cms/CmsSectionRenderer";

export default function CmsPageRenderer({
  sections = [],
  template = "STANDARD",
  articles = null,
  testimonials = null,
  pageTitle = "",
  sectionMode = "standard",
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
      <main className="flex-grow">
        {sections.length > 0 ? (
          <CmsSectionRenderer
            sections={sections}
            template={template}
            articles={articles}
            testimonials={testimonials}
            onOpenEnquiry={handleOpenEnquiry}
            sectionMode={sectionMode}
          />
        ) : (
          <section className="pt-36 pb-24 bg-white text-[#202020]">
            <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
              <p className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#777777] mb-3 font-medium">
                Al Shaali Marine
              </p>
              <h1 className="font-sans text-4xl sm:text-5xl font-light text-[#202020] tracking-tight">
                {pageTitle}
              </h1>
            </div>
          </section>
        )}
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
