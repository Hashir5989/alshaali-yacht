"use client";

import { motion } from "framer-motion";
import { PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CtaVideoSection({ onOpenEnquiry }) {
  const { isAr, t } = useLanguage();

  return (
    <section id="contact" className="relative py-28 sm:py-36 bg-[hsla(206,6%,77%,0.3)] overflow-hidden flex items-center justify-center text-white">
      {/* Background Video with Clean Monochrome Film Scrim */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/media/yachts/calm-sea.png"
          className="w-full h-full object-cover"
        >
          <source src="/media/hero-yacht.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/65" />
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
          <p className="font-sans text-[10.5px] tracking-[0.32em] uppercase text-white/80 mb-3.5 font-medium">
            {t("cta_tagline")}
          </p>

          <h2 className="font-sans text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight mb-5">
            {t("cta_title")}
          </h2>

          <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-10 max-w-xl mx-auto font-light">
            {t("cta_subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onOpenEnquiry && onOpenEnquiry()}
              className="bg-white text-[#202020] hover:bg-[#F4F4F2] transition-all font-sans font-medium uppercase tracking-[0.22em] py-4 px-8 text-xs shadow-md rounded-none w-full sm:w-auto"
            >
              {t("cta_btn_consult")}
            </button>
            <a
              href="tel:+97167422222"
              className="border border-white/80 text-white hover:bg-white hover:text-[#202020] transition-all font-sans font-medium uppercase tracking-[0.22em] py-3.5 px-8 text-xs flex items-center justify-center gap-2 rounded-none w-full sm:w-auto"
            >
              <PhoneCall className="w-4 h-4 opacity-80" />
              <span dir="ltr">+971 6 742 2222</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
