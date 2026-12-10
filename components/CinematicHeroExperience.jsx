"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CinematicHeroExperience({ onOpenEnquiry, content = null }) {
  const { isAr, t } = useLanguage();
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // AstraNord cine-layer.js exact hero scroll animation:
  // 1. Media shifts slightly right (0% -> 8%) and scales down (1.06 -> 1)
  const mediaLeft = useTransform(scrollYProgress, [0.02, 0.52], ["0%", "8%"]);
  const videoScale = useTransform(scrollYProgress, [0, 0.6], [1.06, 1]);
  // 2. Navy blue left-to-right gradient sweeps in
  const gradientOpacity = useTransform(scrollYProgress, [0.02, 0.52], [0, 1]);
  const gradientX = useTransform(scrollYProgress, [0.02, 0.52], ["-35%", "0%"]);

  // Line-by-line staggered scroll reveal for left-side content
  const eyebrowOpacity = useTransform(scrollYProgress, [0.1, 0.3], [0, 1]);
  const eyebrowY = useTransform(scrollYProgress, [0.1, 0.3], [16, 0]);

  const title1Opacity = useTransform(scrollYProgress, [0.2, 0.42], [0, 1]);
  const title1Y = useTransform(scrollYProgress, [0.2, 0.42], [22, 0]);

  const title2Opacity = useTransform(scrollYProgress, [0.32, 0.54], [0, 1]);
  const title2Y = useTransform(scrollYProgress, [0.32, 0.54], [22, 0]);

  const bodyOpacity = useTransform(scrollYProgress, [0.45, 0.68], [0, 1]);
  const bodyY = useTransform(scrollYProgress, [0.45, 0.68], [18, 0]);

  const ctaOpacity = useTransform(scrollYProgress, [0.58, 0.8], [0, 1]);
  const ctaY = useTransform(scrollYProgress, [0.58, 0.8], [16, 0]);

  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);

  const videoUrl = content?.videoUrl || "/media/hero-yacht.mp4";
  const posterUrl =
    content?.posterUrl ||
    "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg";
  const eyebrow = content?.eyebrow || t("hero_eyebrow");
  const titleLine1 = content?.titleLine1 || t("hero_title_line1");
  const titleLine2 = content?.titleLine2 || t("hero_title_line2");
  const body = content?.body || t("hero_body");
  const primaryCtaLabel = content?.primaryCta?.label || t("hero_btn_fleet");
  const primaryCtaHref = content?.primaryCta?.href || "#brands";
  const secondaryCtaLabel = content?.secondaryCta?.label || t("hero_btn_inquiry");
  const secondaryCtaAction = content?.secondaryCta?.action || "ENQUIRY_MODAL";
  const secondaryCtaHref = content?.secondaryCta?.href || "#contact";
  const secondaryPreselected =
    content?.secondaryCta?.preselectedYacht ||
    (isAr ? "استشارة اليخوت الرائدة" : "Flagship Consultation");
  const locationStamp = content?.locationStamp || "EST. 1979 · AJMAN, UAE";
  const scrollCueLabel = content?.scrollCueLabel || t("hero_scroll_cue");

  return (
    <section
      ref={containerRef}
      className="relative h-[175vh] w-full bg-[#061826] text-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* 1. Fullscreen Background Video (shifts right & scales 1.06 -> 1 on scroll) */}
        <motion.div
          style={{ left: mediaLeft }}
          className="absolute inset-0 z-0 overflow-hidden"
        >
          <motion.video
            key={videoUrl}
            style={{ scale: videoScale }}
            autoPlay
            muted
            loop
            playsInline
            poster={posterUrl}
            className="w-full h-full object-cover object-center"
          >
            <source src={videoUrl} type="video/mp4" />
          </motion.video>

          {/* Left-to-right Navy Blue Gradient Shade (0 on load, sweeps in from left on scroll) */}
          <motion.div
            style={{ opacity: gradientOpacity, x: gradientX }}
            className="absolute inset-0 pointer-events-none"
          >
            <div
              className="w-full h-full"
              style={{
                background:
                  "linear-gradient(90deg, rgba(6,24,38,0.96) 0%, rgba(6,24,38,0.88) 32%, rgba(6,24,38,0.45) 55%, rgba(6,24,38,0) 78%)",
              }}
            />
          </motion.div>
        </motion.div>

        {/* 2. Left-Side Content (Line-by-Line Reveal on Scroll) */}
        <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="max-w-4xl">
            {/* Eyebrow */}
            <motion.div
              style={{ opacity: eyebrowOpacity, y: eyebrowY }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
              <p className="font-sans text-[11px] sm:text-xs tracking-[0.34em] uppercase text-white/90 font-medium">
                {eyebrow}
              </p>
            </motion.div>

            {/* Headline */}
            <h1 className="font-sans text-4xl sm:text-6xl md:text-7xl lg:text-[78px] xl:text-[84px] font-light leading-[1.06] tracking-tight text-white mb-6">
              <motion.span
                style={{ opacity: title1Opacity, y: title1Y }}
                className="inline-block lg:whitespace-nowrap"
              >
                {titleLine1}
              </motion.span>
              <br />
              <motion.span
                style={{ opacity: title2Opacity, y: title2Y }}
                className="inline-block font-normal lg:whitespace-nowrap"
              >
                {titleLine2}
              </motion.span>
            </h1>

            {/* Body Narrative */}
            <motion.p
              style={{ opacity: bodyOpacity, y: bodyY }}
              className="font-sans text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mb-9 font-light text-justify"
            >
              {body}
            </motion.p>

            {/* CTAs */}
            <motion.div
              style={{ opacity: ctaOpacity, y: ctaY }}
              className="flex flex-wrap items-center gap-4"
            >
              <a
                href={primaryCtaHref}
                className="inline-flex items-center gap-2.5 bg-white text-[#202020] hover:bg-[#F4F4F2] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 shadow-md"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>

              {secondaryCtaAction === "LINK" ? (
                <a
                  href={secondaryCtaHref}
                  className="inline-flex items-center gap-2 border border-white/80 text-white hover:bg-white hover:text-[#202020] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm"
                >
                  <span>{secondaryCtaLabel}</span>
                  <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? "rotate-90" : ""}`} />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onOpenEnquiry && onOpenEnquiry(secondaryPreselected)
                  }
                  className="inline-flex items-center gap-2 border border-white/80 text-white hover:bg-white hover:text-[#202020] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm"
                >
                  <span>{secondaryCtaLabel}</span>
                  <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? "rotate-90" : ""}`} />
                </button>
              )}
            </motion.div>
          </div>
        </div>

        {/* 3. Initial Scroll Cue on Fullscreen Video */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className="absolute bottom-8 left-0 right-0 z-20 max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between text-white/80 text-[10px] uppercase font-mono tracking-widest pointer-events-none"
        >
          <span>{locationStamp}</span>
          <div className="flex items-center gap-2">
            <span className="tracking-[0.25em]">{scrollCueLabel}</span>
            <div className="w-8 h-[1px] bg-white/70" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
