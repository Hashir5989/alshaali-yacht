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

  // Video shrinks from fullscreen (100% x 100%) to a framed right-side window
  const videoWidth = useTransform(scrollYProgress, [0, 0.75], ["100%", "48%"]);
  const videoHeight = useTransform(scrollYProgress, [0, 0.75], ["100%", "76%"]);
  const videoTop = useTransform(scrollYProgress, [0, 0.75], ["0%", "12%"]);
  const videoRight = useTransform(scrollYProgress, [0, 0.75], ["0%", "4%"]);
  const videoOverlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.45, 0.15]);

  // Left-side content fades and slides in as the video shrinks to the right
  const contentOpacity = useTransform(scrollYProgress, [0.25, 0.7], [0, 1]);
  const contentX = useTransform(scrollYProgress, [0.25, 0.7], [-32, 0]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative h-[200vh] w-full bg-white text-[#202020]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* 1. Shrinking Fullscreen-to-Right-Window Video */}
        <motion.div
          style={{
            width: videoWidth,
            height: videoHeight,
            top: videoTop,
            right: videoRight,
          }}
          className="absolute z-10 overflow-hidden bg-[#141414] shadow-2xl"
        >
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
            className="absolute inset-0 bg-black pointer-events-none"
          />
        </motion.div>

        {/* 2. Left-Side Content (Reveals as Video Shrinks) */}
        <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-12 pointer-events-none">
          <motion.div
            style={{ opacity: contentOpacity, x: contentX }}
            className="max-w-xl lg:w-[44%] pointer-events-auto"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
              <p className="font-sans text-[10.5px] sm:text-xs tracking-[0.3em] uppercase text-[#777777] font-medium">
                {t("hero_eyebrow")}
              </p>
            </div>

            {/* Headline */}
            <h1 className="font-sans text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.08] tracking-tight text-[#202020] mb-6">
              <span>{t("hero_title_line1")}</span>
              <br />
              <span className="font-normal">{t("hero_title_line2")}</span>
            </h1>

            {/* Body Narrative */}
            <p className="font-sans text-sm sm:text-base text-[#777777] leading-relaxed mb-8 font-light text-justify">
              {t("hero_body")}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#brands"
                className="inline-flex items-center gap-2.5 bg-[#202020] text-white hover:bg-black px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 shadow-sm"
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
                className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300"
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
