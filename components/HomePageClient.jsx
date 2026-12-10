"use client";

import { useState } from "react";
import Header from "@/components/Header";
import CinematicHeroExperience from "@/components/CinematicHeroExperience";
import BrandDivisionsSection from "@/components/BrandDivisionsSection";
import AboutUsHomeSection from "@/components/AboutUsHomeSection";
import ShipyardRefitSection from "@/components/ShipyardRefitSection";
import ChairmanSection from "@/components/ChairmanSection";
import JournalHomeSection from "@/components/JournalHomeSection";
import TestimonialCarouselSection from "@/components/TestimonialCarouselSection";
import CtaVideoSection from "@/components/CtaVideoSection";
import ComfortableBoatsSection from "@/components/ComfortableBoatsSection";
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

  const renderSection = (section) => {
    const content = section.publishedData || null;
    switch (section.sectionType) {
      case "HERO":
        return (
          <CinematicHeroExperience
            key={section.id}
            content={content}
            onOpenEnquiry={handleOpenEnquiry}
          />
        );
      case "BRAND_DIVISIONS":
        return (
          <div key={section.id}>
            <BrandDivisionsSection content={content} />
            {comfortableBoats && (
              <ComfortableBoatsSection content={comfortableBoats} />
            )}
          </div>
        );
      case "ABOUT_US":
        return <AboutUsHomeSection key={section.id} content={content} />;
      case "SHIPYARD_REFIT":
        return (
          <ShipyardRefitSection
            key={section.id}
            content={content}
            onOpenEnquiry={handleOpenEnquiry}
          />
        );
      case "CHAIRMAN":
        return <ChairmanSection key={section.id} content={content} />;
      case "JOURNAL_HIGHLIGHTS":
        return (
          <JournalHomeSection
            key={section.id}
            content={content}
            articles={articles}
          />
        );
      case "TESTIMONIALS":
        return (
          <TestimonialCarouselSection
            key={section.id}
            content={content}
            items={testimonials}
          />
        );
      case "CTA_VIDEO":
        return (
          <CtaVideoSection
            key={section.id}
            content={content}
            onOpenEnquiry={handleOpenEnquiry}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Header onOpenEnquiry={handleOpenEnquiry} />

      <main className="flex-grow">
        {sections.length > 0 ? (
          sections.map(renderSection)
        ) : pageTitle ? (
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
        ) : null}
      </main>

      <Footer onOpenEnquiry={handleOpenEnquiry} />

      {/* Interactive VIP Consultation Drawer */}
      <VipEnquiryModal
        isOpen={enquiryOpen}
        onClose={handleCloseEnquiry}
        preselectedYacht={preselectedYacht}
      />
    </>
  );
}
