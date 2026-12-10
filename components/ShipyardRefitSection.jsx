"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Wrench, ShieldCheck, Anchor, Compass } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

const SHIPYARD_ICONS = {
  Anchor,
  Wrench,
  ShieldCheck,
  Compass,
};

export default function ShipyardRefitSection({ onOpenEnquiry, content = null }) {
  const { isAr, t } = useLanguage();

  const fallbackCapabilities = [
    {
      title: t("shipyard_cap1_title"),
      desc: t("shipyard_cap1_desc"),
      icon: "Anchor",
    },
    {
      title: t("shipyard_cap2_title"),
      desc: t("shipyard_cap2_desc"),
      icon: "Wrench",
    },
    {
      title: t("shipyard_cap3_title"),
      desc: t("shipyard_cap3_desc"),
      icon: "ShieldCheck",
    },
    {
      title: t("shipyard_cap4_title"),
      desc: t("shipyard_cap4_desc"),
      icon: "Compass",
    },
  ];

  const fallbackImages = [
    {
      imageUrl: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
      alt: t("shipyard_badge_1"),
    },
    {
      imageUrl: "/media/yachts/sweet-maryi-52m-refit.jpeg",
      alt: t("shipyard_badge_2"),
    },
  ];

  const tagline = content?.tagline || t("shipyard_tagline");
  const title = content?.title || t("shipyard_title");
  const subtitle = content?.subtitle || t("shipyard_subtitle");
  const galleryImages =
    Array.isArray(content?.galleryImages) && content.galleryImages.length > 0
      ? content.galleryImages
      : fallbackImages;
  const featureTitle = content?.featureTitle || t("shipyard_feature_title");
  const featureDescription =
    content?.featureDescription || t("shipyard_feature_desc");
  const capabilities =
    Array.isArray(content?.capabilities) && content.capabilities.length > 0
      ? content.capabilities
      : fallbackCapabilities;
  const primaryCtaLabel = content?.primaryCta?.label || t("shipyard_cta_explore");
  const primaryCtaHref = content?.primaryCta?.href || "/refit";
  const secondaryCtaLabel =
    content?.secondaryCta?.label || t("shipyard_cta_reserve");
  const secondaryCtaAction = content?.secondaryCta?.action || "ENQUIRY_MODAL";
  const secondaryCtaHref = content?.secondaryCta?.href || "/contact";
  const secondaryPreselected =
    content?.secondaryCta?.preselectedYacht ||
    (isAr ? "حجز موعد بالحوض الجاف" : "Shipyard Refit Slot");

  return (
    <section id="shipyard" className="py-24 sm:py-32 bg-[rgb(244,243,241)] border-b border-[#E5E5E5] text-[#202020]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">

        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={tagline}
              title={title}
              dark={false}
            />
          </div>

          <p className="font-sans text-xs sm:text-sm text-[#777777] max-w-md leading-relaxed font-normal text-justify hyphens-auto">
            {subtitle}
          </p>
        </div>

        {/* Feature Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">

          {/* Images Grid (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {galleryImages.slice(0, 2).map((img, imgIdx) => (
              <motion.div
                key={imgIdx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: imgIdx * 0.15 }}
                className={imgIdx === 1 ? "sm:mt-8" : ""}
              >
                <InteractiveCard3D className="rounded-none">
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-[#F4F4F2] group">
                    <Image
                      src={img.imageUrl || fallbackImages[imgIdx]?.imageUrl}
                      alt={img.alt ?? ""}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  </div>
                </InteractiveCard3D>
              </motion.div>
            ))}
          </div>

          {/* Details & Capabilities (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6 text-[#202020]">
            <h3 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-light text-[#202020] leading-snug">
              {featureTitle}
            </h3>

            <p className="text-sm sm:text-base text-[#777777] leading-relaxed font-normal text-justify">
              {featureDescription}
            </p>

            {/* Staggered Capabilities */}
            <div className="space-y-3 pt-2">
              {capabilities.map((item, idx) => {
                const Icon = SHIPYARD_ICONS[item.icon] || Anchor;
                return (
                  <InteractiveCard3D key={idx} className="rounded-none">
                    <div
                      className="flex gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5] transition-all duration-200 hover:border-[#202020] hover:shadow-md"
                    >
                      <Icon className="w-4 h-4 text-[#202020] flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs uppercase tracking-wider text-[#202020] font-semibold">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#777777] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </InteractiveCard3D>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href={primaryCtaHref}
                className="inline-flex items-center gap-2.5 bg-[#202020] text-white hover:bg-black px-8 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-all duration-300 shadow-sm"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? "rotate-90" : ""}`} />
              </Link>
              {secondaryCtaAction === "LINK" ? (
                <Link
                  href={secondaryCtaHref}
                  className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-7 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-all duration-300"
                >
                  <span>{secondaryCtaLabel}</span>
                </Link>
              ) : (
                <button
                  onClick={() => onOpenEnquiry && onOpenEnquiry(secondaryPreselected)}
                  className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-7 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-all duration-300"
                >
                  <span>{secondaryCtaLabel}</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
