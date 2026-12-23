"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import Reveal from "./Reveal";
import { useLanguage } from "@/context/LanguageContext";

export default function BrandDivisionsSection({ content = null }) {
  const { isAr, t } = useLanguage();

  const fallbackBrands = [
    {
      id: "asmaraty",
      name: t("asmaraty_title"),
      division: isAr ? "يخوت سوبر يخت" : "Yachts",
      tagline: t("asmaraty_tagline"),
      logoUrl: "/assets/brand-asmaraty.png",
      href: "/#fleet",
      badge: t("asmaraty_badge"),
    },
    {
      id: "glory",
      name: t("glory_title"),
      division: isAr ? "قوارب سريعة" : "Power Boats",
      tagline: t("glory_tagline"),
      logoUrl: "/assets/brand-glory.png",
      href: "/new-build",
      badge: t("glory_badge"),
    },
    {
      id: "warrior",
      name: t("warrior_title"),
      division: isAr ? "كونسول أوسط" : "Center Console",
      tagline: t("warrior_tagline"),
      logoUrl: "/assets/brand-warrior.svg",
      href: "/projects",
      badge: t("warrior_badge"),
    },
  ];

  const tagline = content?.tagline || t("brands_tagline");
  const title = content?.title || t("brands_title");
  const subtitleLines =
    Array.isArray(content?.subtitleLines) && content.subtitleLines.length > 0
      ? content.subtitleLines
      : [
          "Our fleet encompasses three specialized, world-class brands engineered for every maritime calling delivering bespoke luxury superyachts, ",
          "dynamic offshore powerboats, and tactical tournament center consoles.",
        ];
  const brandDivisions =
    Array.isArray(content?.items) && content.items.length > 0
      ? content.items
      : fallbackBrands;

  return (
    <section className="py-24 sm:py-32 bg-white border-b border-[#BFA06A]/25 relative text-[#1A1A1A] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">

        {/* Section Heading with Animated Word Reveal */}
        <div className="text-center max-w-5xl mx-auto mb-16 sm:mb-20">
          <AnimatedTitle
            key={isAr ? "ar" : "en"}
            tagline={tagline}
            title={title}
            subtitle={
              <>
                {subtitleLines.map((line, i) => (
                  <span key={i} className="lg:block lg:whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </>
            }
            align="center"
            dark={false}
          />
        </div>

        {/* 3-Brand Cards Row with 3D Tilt, Logos & Dynamic Hover Lift */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-12 max-w-5xl mx-auto items-stretch justify-center pt-2">
          {brandDivisions.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.7, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <Link
                href={brand.href}
                className="group flex flex-col items-center justify-between text-center cursor-pointer px-4 py-6 h-full transition-all duration-500 ease-out relative"
                aria-label={isAr ? `استكشف ${brand.name}` : `Explore ${brand.name}`}
              >
                {/* Division Badge */}
                <span className="text-[9.5px] uppercase tracking-[0.26em] text-[#666666] group-hover:text-[#BFA06A] transition-colors duration-300 font-mono mb-4 block">
                  {brand.badge}
                </span>

                {/* Borderless Logo Display with Smooth Lift & Warm Copper Aura */}
                <div className="relative w-full h-20 sm:h-24 md:h-28 flex items-center justify-center my-3">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle,rgba(191,160,106,0.14)_0%,transparent_70%)]"
                  />
                  <div className="relative w-full h-full max-w-[170px] sm:max-w-[190px] flex items-center justify-center transition-all duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-2">
                    <Image
                      src={brand.logoUrl || brand.logoSvg || "/assets/brand-asmaraty.png"}
                      alt={`${brand.name} ${brand.division}`}
                      fill
                      sizes="(max-width: 640px) 170px, 190px"
                      className={`object-contain transition-all duration-500 drop-shadow-[0_2px_8px_rgba(0,0,0,0.05)] group-hover:drop-shadow-[0_14px_26px_rgba(191,160,106,0.22)] ${
                        brand.id === "glory" ||
                        String(brand.name || "").toLowerCase().includes("glory") ||
                        String(brand.logoUrl || "").toLowerCase().includes("glory")
                          ? "scale-[1.5]"
                          : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Slogan / Name below logo */}
                <div className="flex flex-col items-center mt-4">
                  <span className="font-luxurySans text-xs sm:text-[13.5px] tracking-wide text-[#666666] group-hover:text-[#1F1A1A] transition-colors duration-300 font-medium">
                    {isAr ? `استكشف ${brand.name}` : `Explore ${brand.name}`}
                  </span>

                  {/* Animated Burnished Copper Underline Expansion */}
                  <span className="w-8 group-hover:w-20 h-[1.5px] bg-[#BFA06A]/35 group-hover:bg-[#BFA06A] mt-3.5 transition-all duration-500 ease-out" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
