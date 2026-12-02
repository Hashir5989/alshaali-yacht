"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CinematicHeroExperience({ onOpenEnquiry }) {
  const { isAr, t } = useLanguage();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#141414] text-white flex flex-col justify-between">
      {/* 1. Full-Bleed Cinematic Background Video */}
      <div className="absolute inset-0 z-0">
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

        {/* Minimalist Azimut Cinematic Vignette & Gradient */}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
      </div>

      {/* 2. Top Spacer for Fixed Header */}
      <div className="pt-24 sm:pt-28" />

      {/* 3. Hero Storytelling Typography */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-12 my-auto">
        <div
          className={`max-w-3xl ${hasScrolled ? "pointer-events-auto" : "pointer-events-none"}`}
        >
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={hasScrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.9, delay: hasScrolled ? 0.1 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3 mb-4"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
            <p className="font-sans text-[11px] sm:text-xs tracking-[0.34em] uppercase text-white/90 font-medium">
              {t("hero_eyebrow")}
            </p>
          </motion.div>

          {/* Headline - Modern Sans Minimalist Italian Luxury */}
          <h1 className="font-sans text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-light leading-[1.05] tracking-tight text-white mb-6">
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 24 }}
              animate={hasScrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.9, delay: hasScrolled ? 0.3 : 0, ease: [0.16, 1, 0.3, 1] }}
            >
              {t("hero_title_line1")}
            </motion.span>
            <br />
            <motion.span
              className="inline-block font-normal"
              initial={{ opacity: 0, y: 24 }}
              animate={hasScrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.9, delay: hasScrolled ? 0.5 : 0, ease: [0.16, 1, 0.3, 1] }}
            >
              {t("hero_title_line2")}
            </motion.span>
          </h1>

          {/* Body Narrative */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={hasScrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.9, delay: hasScrolled ? 0.75 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mb-9 font-light text-justify"
          >
            {t("hero_body")}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={hasScrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.9, delay: hasScrolled ? 1.0 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4"
          >
            <a
              href="#brands"
              className="inline-flex items-center gap-2.5 bg-white text-[#202020] hover:bg-[#F4F4F2] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 shadow-md"
            >
              <span>{t("hero_btn_fleet")}</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => onOpenEnquiry && onOpenEnquiry(isAr ? "استشارة اليخوت الرائدة" : "Flagship Consultation")}
              className="inline-flex items-center gap-2 border border-white/80 text-white hover:bg-white hover:text-[#202020] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm"
            >
              <span>{t("hero_btn_inquiry")}</span>
              <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? "rotate-90" : ""}`} />
            </button>
          </motion.div>
        </div>
      </div>

      {/* 4. Minimal Scroll Indicator */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-12 pb-8 flex items-center justify-between text-white/60 text-[10px] uppercase font-mono tracking-widest">
        <span>EST. 1979 · AJMAN, UAE</span>
        <div className="flex items-center gap-2 text-white/80">
          <span className="tracking-[0.25em]">{t("hero_scroll_cue")}</span>
          <div className="w-8 h-[1px] bg-white/60" />
        </div>
      </div>
    </section>
  );
}
