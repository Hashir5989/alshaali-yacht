"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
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
    <section className="py-20 sm:py-28 bg-[#c2c6c9] border-b border-[#E5E5E5] relative text-[#202020] overflow-hidden">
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
              <InteractiveCard3D className="h-full rounded-none">
                <Link
                  href={brand.href}
                  className="group flex flex-col items-center justify-between text-center cursor-pointer p-8 sm:p-10 h-full bg-white border border-[#AAB1B5]/60 hover:border-[#202020] transition-all duration-400 shadow-sm hover:shadow-xl relative overflow-hidden"
                  aria-label={isAr ? `استكشف ${brand.name}` : `Explore ${brand.name}`}
                >
                  {/* Division Badge */}
                  <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#777777] group-hover:text-[#202020] transition-colors font-mono mb-4 block">
                    {brand.badge}
                  </span>

                  {/* Logo Display with Smooth Scale */}
                  <div className="relative w-full h-28 sm:h-32 md:h-36 flex items-center justify-center my-4">
                    <div className="relative w-full h-full max-w-[220px] sm:max-w-[240px] flex items-center justify-center transition-all duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-2">
                      <Image
                        src={brand.logoUrl || brand.logoSvg || "/assets/brand-asmaraty.png"}
                        alt={`${brand.name} ${brand.division}`}
                        fill
                        sizes="(max-width: 640px) 200px, 240px"
                        className={`object-contain transition-transform duration-500 drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
                          brand.id === "glory" ||
                          String(brand.name || "").toLowerCase().includes("glory") ||
                          String(brand.logoUrl || "").toLowerCase().includes("glory")
                            ? "scale-[1.65]"
                            : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Slogan / Name below logo */}
                  <div className="flex flex-col items-center mt-4">
                    <span className="font-sans text-xs sm:text-[13.5px] tracking-wide text-[#777777] group-hover:text-[#202020] transition-colors duration-300 font-medium">
                      {brand.tagline}
                    </span>

                    {/* Animated Underline Expansion */}
                    <span className="w-6 group-hover:w-16 h-[1.5px] bg-[#202020]/30 group-hover:bg-[#202020] mt-3 transition-all duration-500 ease-out" />
                  </div>
                </Link>
              </InteractiveCard3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
