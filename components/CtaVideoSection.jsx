"use client";

import { motion } from "framer-motion";
import { PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CtaVideoSection({ onOpenEnquiry, content = null }) {
  const { isAr, t } = useLanguage();

  const videoUrl = content?.videoUrl || "/media/hero-yacht.mp4";
  const posterUrl = content?.posterUrl || "/media/yachts/calm-sea.png";
  const tagline = content?.tagline || t("cta_tagline");
  const title = content?.title || t("cta_title");
  const subtitle = content?.subtitle || t("cta_subtitle");
  const primaryCtaLabel = content?.primaryCta?.label || t("cta_btn_consult");
  const primaryCtaAction = content?.primaryCta?.action || "ENQUIRY_MODAL";
  const primaryCtaHref = content?.primaryCta?.href || "/contact";
  const phoneDisplay = content?.phoneDisplay || "+971 6 742 2222";
  const phoneHref = content?.phoneHref || "tel:+97167422222";

  return (
    <section id="contact" className="relative py-28 sm:py-36 bg-[#1F2A36] overflow-hidden flex items-center justify-center text-white">
      {/* Background Video with Smoky Sienna Scrim */}
      <div className="absolute inset-0 z-0">
        <video
          key={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          poster={posterUrl}
          className="w-full h-full object-cover"
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#1F2A36]/75 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A36]/95 via-transparent to-[#1F2A36]/65" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 text-center">
        <motion.div
          key={isAr ? "ar" : "en"}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl mx-auto"
        >
          <p className="font-luxurySans text-[10.5px] tracking-[0.34em] uppercase text-[#BFA06A] mb-3.5 font-medium">
            {tagline}
          </p>

          <h2 className="font-luxurySerif text-3xl sm:text-5xl md:text-6xl text-white font-normal tracking-tight mb-5">
            {title}
          </h2>

          <p className="font-luxurySans text-sm sm:text-base text-white/85 leading-relaxed mb-10 max-w-xl mx-auto font-light">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {primaryCtaAction === "LINK" ? (
              <a
                href={primaryCtaHref}
                className="bg-[#BFA06A] text-white hover:bg-[#A48650] hover:-translate-y-0.5 transition-all duration-300 ease-out font-sans font-medium uppercase tracking-[0.22em] py-4 px-8 text-xs shadow-md rounded-md w-full sm:w-auto"
              >
                {primaryCtaLabel}
              </a>
            ) : (
              <button
                onClick={() => onOpenEnquiry && onOpenEnquiry()}
                className="bg-[#BFA06A] text-white hover:bg-[#A48650] hover:-translate-y-0.5 transition-all duration-300 ease-out font-sans font-medium uppercase tracking-[0.22em] py-4 px-8 text-xs shadow-md rounded-md w-full sm:w-auto"
              >
                {primaryCtaLabel}
              </button>
            )}
            <a
              href={phoneHref}
              className="border border-white/75 text-white hover:border-[#BFA06A] hover:bg-[#BFA06A] hover:text-white hover:-translate-y-0.5 transition-all duration-300 ease-out font-sans font-medium uppercase tracking-[0.22em] py-3.5 px-8 text-xs flex items-center justify-center gap-2 rounded-md w-full sm:w-auto"
            >
              <PhoneCall className="w-4 h-4 opacity-80" />
              <span dir="ltr">{phoneDisplay}</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
