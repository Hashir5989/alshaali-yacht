"use client";

import { useState } from "react";
import Header from "@/components/Header";
import CinematicHeroExperience from "@/components/CinematicHeroExperience";
import BrandDivisionsSection from "@/components/BrandDivisionsSection";
import YachtModelSliderSection from "@/components/YachtModelSliderSection";
import AboutUsHomeSection from "@/components/AboutUsHomeSection";
import ShipyardRefitSection from "@/components/ShipyardRefitSection";
import ChairmanSection from "@/components/ChairmanSection";
import JournalHomeSection from "@/components/JournalHomeSection";
import TestimonialCarouselSection from "@/components/TestimonialCarouselSection";
import CtaVideoSection from "@/components/CtaVideoSection";
import Footer from "@/components/Footer";
import VipEnquiryModal from "@/components/VipEnquiryModal";

export default function HomePage() {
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
        {/* 1. Immersive Fullscreen Hero Experience */}
        <CinematicHeroExperience onOpenEnquiry={handleOpenEnquiry} />

        {/* 2. Brand Divisions (Asmaraty, Glory, Warrior - Preserved as Original 3-Card Layout) */}
        <BrandDivisionsSection />

        {/* 3. Azimut Reference Yacht Model Slider on Cool Grey (#BFC5C8) with Pill Buttons & Floating Arrow Controls */}
        <YachtModelSliderSection />

        {/* 4. About Us & Four Decades of Arabian Shipbuilding Mastery (Pure White with Nautical Contour Map) */}
        <AboutUsHomeSection />

        {/* 5. Ajman Shipyard & Drydock Atelier Facilities */}
        <ShipyardRefitSection onOpenEnquiry={handleOpenEnquiry} />

        {/* 6. Chairman's Vision & Leadership Message */}
        <ChairmanSection />

        {/* 7. Latest News & Shipyard Dispatches */}
        <JournalHomeSection />

        {/* 8. Words from Our Owners & Captains Testimonial Carousel */}
        <TestimonialCarouselSection />

        {/* 9. Private Commission & Drydock Inquiries (Ajman & Dubai Consultation) */}
        <CtaVideoSection onOpenEnquiry={handleOpenEnquiry} />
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
