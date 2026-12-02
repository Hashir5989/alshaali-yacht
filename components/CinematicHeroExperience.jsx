"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CinematicHeroExperience({ onOpenEnquiry }) {
  const { isAr, t } = useLanguage();
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Video stays fullscreen; navy blue shade is 0 on load and fades in only when scrolling down
  const videoOverlayOpacity = useTransform(scrollYProgress, [0.05, 0.55], [0, 0.85]);

  // Left-side white content fades and slides in over the fullscreen video as you scroll
  const contentOpacity = useTransform(scrollYProgress, [0.15, 0.65], [0, 1]);
  const contentX = useTransform(scrollYProgress, [0.15, 0.65], [-36, 0]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative h-[200vh] w-full bg-[#141414] text-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* 1. Fullscreen Background Video */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#141414]">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg"
            className="w-full h-full object-cover object-center"
          >
            <source src="/media/hero-yacht.mp4" type="video/mp4" />
          </video>
          <motion.div
            style={{ opacity: videoOverlayOpacity }}
            className="absolute inset-0 bg-gradient-to-r from-[#061826]/95 via-[#082032]/75 to-[#061826]/35 pointer-events-none"
          />
        </div>

        {/* 2. Left-Side Content (Reveals Over Video on Scroll) */}
        <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-12 pointer-events-none">
          <motion.div
            style={{ opacity: contentOpacity, x: contentX }}
            className="max-w-2xl pointer-events-auto"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
              <p className="font-sans text-[11px] sm:text-xs tracking-[0.34em] uppercase text-white/90 font-medium">
                {t("hero_eyebrow")}
              </p>
            </div>

            {/* Headline */}
            <h1 className="font-sans text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-light leading-[1.05] tracking-tight text-white mb-6">
              <span>{t("hero_title_line1")}</span>
              <br />
              <span className="font-normal">{t("hero_title_line2")}</span>
            </h1>

            {/* Body Narrative */}
            <p className="font-sans text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mb-9 font-light text-justify">
              {t("hero_body")}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#brands"
                className="inline-flex items-center gap-2.5 bg-white text-[#202020] hover:bg-[#F4F4F2] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 shadow-md"
              >
                <span>{t("hero_btn_fleet")}</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry &&
                  onOpenEnquiry(isAr ? "استشارة اليخوت الرائدة" : "Flagship Consultation")
                }
                className="inline-flex items-center gap-2 border border-white/80 text-white hover:bg-white hover:text-[#202020] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm"
              >
                <span>{t("hero_btn_inquiry")}</span>
                <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? "rotate-90" : ""}`} />
              </button>
            </div>
          </motion.div>
        </div>

        {/* 3. Initial Scroll Cue on Fullscreen Video */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className="absolute bottom-8 left-0 right-0 z-20 max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between text-white/80 text-[10px] uppercase font-mono tracking-widest pointer-events-none"
        >
          <span>EST. 1979 · AJMAN, UAE</span>
          <div className="flex items-center gap-2">
            <span className="tracking-[0.25em]">{t("hero_scroll_cue")}</span>
            <div className="w-8 h-[1px] bg-white/70" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
