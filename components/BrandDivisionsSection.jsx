"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import { useLanguage } from "@/context/LanguageContext";

export default function BrandDivisionsSection() {
  const { isAr, t } = useLanguage();

  const brandDivisions = [
    {
      id: "asmaraty",
      name: t("asmaraty_title"),
      division: isAr ? "يخوت سوبر يخت" : "Superyacht Series",
      tagline: t("asmaraty_tagline"),
      logoSvg: "/assets/brand-asmaraty.svg",
      image: "/media/news/news-burj-al-arab.jpg",
      href: "/#fleet",
      badge: t("asmaraty_badge"),
      specs: isAr ? "من 30 إلى 45 متراً" : "30m to 45m · Tri-Deck & Pilothouse",
    },
    {
      id: "glory",
      name: t("glory_title"),
      division: isAr ? "قوارب سريعة فاخرة" : "Flybridge & Power Cruisers",
      tagline: t("glory_tagline"),
      logoSvg: "/assets/brand-glory.svg",
      image: "/media/news/news-cruiser-yacht.jpg",
      href: "/new-build",
      badge: t("glory_badge"),
      specs: isAr ? "من 40 إلى 88 قدماً" : "40ft to 88ft · High-Speed Luxury",
    },
    {
      id: "warrior",
      name: t("warrior_title"),
      division: isAr ? "زوارق كونسول أوسط" : "Center Console Offshore",
      tagline: t("warrior_tagline"),
      logoSvg: "/assets/brand-warrior.svg",
      image: "/media/news/news-asmaraty-speed.jpg",
      href: "/projects",
      badge: t("warrior_badge"),
      specs: isAr ? "من 33 إلى 43 قدماً" : "33ft to 43ft · Tournament Sportfish",
    },
  ];

  return (
    <section id="brands" className="py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Section Heading - Minimalist Italian Design */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={t("brands_tagline")}
              title={t("brands_title")}
              dark={false}
            />
          </div>

          <p className="font-sans text-xs sm:text-sm text-[#777777] max-w-md leading-relaxed font-normal">
            {t("brands_subtitle")}
          </p>
        </div>

        {/* 3 Spacious Collection Showcase Cards (Azimut Style) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-10 items-stretch">
          {brandDivisions.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <Link
                href={brand.href}
                className="group flex flex-col justify-between h-full bg-[#F4F4F2] border border-[#E5E5E5] hover:border-[#202020] transition-all duration-400 overflow-hidden"
              >
                {/* Large Cinematic Yacht Photography */}
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-black/5">
                  <Image
                    src={brand.image}
                    alt={`${brand.name} - ${brand.division}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                  {/* Badge */}
                  <span className={`absolute top-4 ${isAr ? "right-4" : "left-4"} text-[9px] tracking-[0.22em] uppercase font-sans font-medium px-3 py-1 bg-white text-[#202020] border border-[#E5E5E5]`}>
                    {brand.badge}
                  </span>
                </div>

                {/* Card Content & Minimal Typography */}
                <div className="p-7 sm:p-8 flex flex-col justify-between flex-grow">
                  <div>
                    {/* Brand Division Logo or Monogram */}
                    <div className="relative w-36 h-10 mb-5">
                      <Image
                        src={brand.logoSvg}
                        alt={brand.name}
                        fill
                        sizes="144px"
                        className="object-contain object-left"
                      />
                    </div>

                    <h3 className="font-sans text-xl sm:text-2xl font-normal text-[#202020] mb-2">
                      {brand.division}
                    </h3>

                    <p className="font-sans text-xs text-[#777777] leading-relaxed mb-4">
                      {brand.tagline}
                    </p>

                    <p className="font-mono text-[10.5px] uppercase tracking-wider text-[#777777]">
                      {brand.specs}
                    </p>
                  </div>

                  {/* Clean Minimal Link */}
                  <div className="pt-6 mt-6 border-t border-[#E5E5E5] flex items-center justify-between">
                    <span className="font-sans text-[11px] tracking-[0.22em] uppercase font-medium text-[#202020] group-hover:text-black">
                      {isAr ? "استكشف المجموعة" : "Discover Collection"}
                    </span>
                    <ArrowUpRight className={`w-4 h-4 text-[#202020] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${isAr ? "rotate-90" : ""}`} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
