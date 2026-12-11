"use client";

import CinematicHeroExperience from "@/components/CinematicHeroExperience";
import BrandDivisionsSection from "@/components/BrandDivisionsSection";
import AboutUsHomeSection from "@/components/AboutUsHomeSection";
import ShipyardRefitSection from "@/components/ShipyardRefitSection";
import ChairmanSection from "@/components/ChairmanSection";
import JournalHomeSection from "@/components/JournalHomeSection";
import TestimonialCarouselSection from "@/components/TestimonialCarouselSection";
import CtaVideoSection from "@/components/CtaVideoSection";
import AboutEditorialSection from "./AboutEditorialSection";
import {
  isSectionCompatibleWithTemplate,
  validateRegisteredSectionData,
} from "@/lib/cms/sectionRegistry";

export default function CmsSectionRenderer({
  sections = [],
  template = "STANDARD",
  articles = null,
  testimonials = null,
  onOpenEnquiry,
}) {
  return (
    <>
      {sections.map((section) => {
        if (
          !isSectionCompatibleWithTemplate(
            section.sectionType,
            template,
            false
          )
        ) {
          return null;
        }

        const content = section.publishedData || null;
        if (
          content &&
          !validateRegisteredSectionData(section.sectionType, content).success
        ) {
          return null;
        }

        switch (section.sectionType) {
          case "ABOUT_EDITORIAL":
            return (
              <AboutEditorialSection
                key={section.id}
                sectionKey={section.sectionKey}
                content={content}
              />
            );
          case "HERO":
            return (
              <CinematicHeroExperience
                key={section.id}
                content={content}
                onOpenEnquiry={onOpenEnquiry}
              />
            );
          case "BRAND_DIVISIONS":
            return (
              <BrandDivisionsSection
                key={section.id}
                content={content}
              />
            );
          case "ABOUT_US":
            return (
              <AboutUsHomeSection key={section.id} content={content} />
            );
          case "SHIPYARD_REFIT":
            return (
              <ShipyardRefitSection
                key={section.id}
                content={content}
                onOpenEnquiry={onOpenEnquiry}
              />
            );
          case "CHAIRMAN":
            return (
              <ChairmanSection key={section.id} content={content} />
            );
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
                onOpenEnquiry={onOpenEnquiry}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}
