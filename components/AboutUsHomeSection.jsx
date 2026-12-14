"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Anchor, ShieldCheck, ArrowRight } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

const ABOUT_ICONS = {
  Compass,
  Anchor,
  ShieldCheck,
};

export default function AboutUsHomeSection({ content = null }) {
  const { isAr, t } = useLanguage();

  const fallbackPillars = [
    {
      icon: "Compass",
      title: t("about_pillar1_title"),
      desc: t("about_pillar1_desc"),
    },
    {
      icon: "Anchor",
      title: t("about_pillar2_title"),
      desc: t("about_pillar2_desc"),
    },
    {
      icon: "ShieldCheck",
      title: t("about_pillar3_title"),
      desc: t("about_pillar3_desc"),
    },
  ];

  const tagline = content?.tagline || t("about_tagline");
  const title = content?.title || t("about_title");
  const paragraphs =
    Array.isArray(content?.paragraphs) && content.paragraphs.length > 0
      ? content.paragraphs
      : [t("about_p1"), t("about_p2")];
  const pillars =
    Array.isArray(content?.pillars) && content.pillars.length > 0
      ? content.pillars
      : fallbackPillars;
  const ctaLabel = content?.cta?.label || t("about_cta");
  const ctaHref = content?.cta?.href || "/contact";
  const backgroundImageUrl =
    content?.backgroundImageUrl || "/assets/contour-map-bg.webp";
  const featureImageUrl =
    content?.featureImageUrl || "/media/yachts/about-crafting-mastery.jpg";
  const featureImageAlt =
    content?.featureImageAlt ||
    (isAr
      ? "الشعالي مارين - صناعة الريادة البحرية لأربعة عقود"
      : "Al Shaali Marine - Crafting Arabian Maritime Mastery for Over Four Decades");
  const milestoneValue =
    content?.milestoneBadge?.value || (isAr ? "١٩٦٥" : "1965");
  const milestoneLabel =
    content?.milestoneBadge?.label ||
    (isAr ? "عام التأسيس والريادة" : "Pioneering Est. Date");
  const inscriptionTitle =
    content?.inscriptionBox?.title ||
    (isAr ? "صُنعت يدوياً في عجمان، الإمارات" : "Handcrafted in Ajman, UAE");
  const inscriptionSubtitle =
    content?.inscriptionBox?.subtitle ||
    (isAr
      ? "يخوت مطابقة لمعايير لويدز ريجستر"
      : "Lloyd's Register Compliant Superyachts");
  const inscriptionStatBadge =
    content?.inscriptionBox?.statBadge || (isAr ? "٤٥ عاماً" : "45Y");

  return (
    <section
      id="about-us"
      className="relative py-24 sm:py-32 bg-white border-b border-[#BFA06A]/25 text-[#1A1A1A] overflow-hidden"
    >
      {/* Topographical / Nautical Contour Map Background Image */}
      <div className="absolute inset-0 pointer-events-none isolate">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('${backgroundImageUrl}')`,
            filter: "grayscale(1) contrast(1.85)",
          }}
        />
        <div className="absolute inset-0 bg-[#C5A059] mix-blend-screen" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* Left Column: Editorial Storytelling */}
          <div className="lg:col-span-7 flex flex-col justify-center">

            <div className="mb-6">
              <AnimatedTitle
                key={isAr ? "ar" : "en"}
                tagline={tagline}
                title={title}
                dark={false}
              />
            </div>

            {paragraphs.map((paragraph, idx) => (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: 0.1 * (idx + 1) }}
                className={
                  idx === 0
                    ? "font-luxurySans text-sm sm:text-base text-[#1A1A1A] leading-relaxed font-normal mb-5 text-justify"
                    : "font-luxurySans text-xs sm:text-sm text-[#666666] leading-relaxed font-normal mb-8 text-justify"
                }
              >
                {paragraph}
              </motion.p>
            ))}

            {/* 3 Pillar Value Highlights */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 pt-6 border-t border-[#E5E5E5]"
            >
              {pillars.map((pillar) => {
                const PillarIcon = ABOUT_ICONS[pillar.icon] || Compass;
                return (
                  <InteractiveCard3D key={pillar.title} className="h-full rounded-xl">
                    <div
                      className="flex items-start gap-3 p-4 h-full bg-[#F6F1E7] rounded-xl border border-[#E5E5E5] transition-all duration-300 ease-out hover:border-[#BFA06A] hover:shadow-[0_12px_28px_rgba(31,42,54,0.06)] hover:-translate-y-1"
                    >
                      <div className="w-7 h-7 rounded-lg bg-white border border-[#BFA06A]/30 flex items-center justify-center flex-shrink-0 mt-0.5 text-[#BFA06A]">
                        <PillarIcon className="w-3.5 h-3.5 stroke-[1.5]" />
                      </div>
                      <div>
                        <h4 className="font-luxurySans text-[11px] uppercase tracking-wider text-[#1A1A1A] font-semibold">
                          {pillar.title}
                        </h4>
                        <p className="text-[11px] text-[#666666] mt-1 leading-snug">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  </InteractiveCard3D>
                );
              })}
            </motion.div>

            {/* Contact Button Link */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-3 bg-[#BFA06A] text-white hover:bg-[#A48650] hover:-translate-y-0.5 px-8 py-4 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-all duration-300 ease-out shadow-sm hover:shadow-md rounded-md"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${isAr ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`} />
              </Link>
            </motion.div>
          </div>

          {/* Right Column: Architectural Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-white group shadow-sm">
              <Image
                src={featureImageUrl}
                alt={featureImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

              {/* Top Milestone Badge */}
              <div className={`absolute top-6 ${isAr ? "right-6" : "left-6"} bg-white/95 backdrop-blur-sm border border-[#E5E5E5] px-4 py-2.5 shadow-sm text-[#202020]`}>
                <span className="font-sans text-2xl font-light block leading-none">{milestoneValue}</span>
                <span className="font-sans text-[8px] tracking-[0.25em] uppercase text-[#777777] block mt-1 font-medium">
                  {milestoneLabel}
                </span>
              </div>

              {/* Bottom Inscription Box */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm border border-[#E5E5E5] p-5 shadow-sm text-[#202020]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-sans text-base font-medium leading-tight text-[#202020]">
                      {inscriptionTitle}
                    </p>
                    <p className="font-sans text-[9px] tracking-[0.22em] uppercase text-[#777777] mt-1 font-normal">
                      {inscriptionSubtitle}
                    </p>
                  </div>
                  <div className="w-9 h-9 border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 bg-[#F4F4F2]">
                    <span className="text-[#202020] text-xs font-mono font-bold">{inscriptionStatBadge}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
