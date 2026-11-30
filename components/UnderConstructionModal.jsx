"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Compass,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function UnderConstructionModal({
  isOpen,
  onClose,
  sectionName = "This Section",
  onOpenEnquiry,
}) {
  const { isAr, t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto" dir={isAr ? "rtl" : "ltr"}>
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window - Clean White & Charcoal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl bg-white border border-[#E5E5E5] text-[#202020] shadow-2xl p-8 sm:p-10 overflow-hidden z-10"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            className={`absolute top-5 ${isAr ? "left-5" : "right-5"} w-9 h-9 border border-[#E5E5E5] bg-white text-[#777777] hover:text-[#202020] hover:border-[#202020] transition-all flex items-center justify-center`}
          >
            <X className="w-4 h-4" />
          </button>

          {/* Top Badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
            <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#777777] font-semibold">
              {t("modal_badge")}
            </span>
          </div>

          {/* Icon Crest */}
          <div className="w-12 h-12 border border-[#E5E5E5] bg-[#F4F4F2] flex items-center justify-center text-[#202020] mb-5">
            <Compass className="w-6 h-6 text-[#202020]" />
          </div>

          {/* Headline */}
          <h3 className="font-sans text-2xl sm:text-3xl text-[#202020] font-light leading-snug mb-3">
            <span className="font-normal">{sectionName}</span> {t("modal_title_suffix")}
          </h3>

          {/* Description */}
          <p className="text-sm text-[#777777] leading-relaxed font-light mb-7">
            {t("modal_desc_prefix")} <strong className="text-[#202020] font-medium">{sectionName}</strong> {t("modal_desc_suffix")}
          </p>

          {/* Highlights */}
          <div className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] mb-7 space-y-2.5 text-xs text-[#202020]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#202020] flex-shrink-0" />
              <span>{t("modal_check1")}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#202020] flex-shrink-0" />
              <span>{t("modal_check2")}</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => {
                onClose();
                if (onOpenEnquiry) onOpenEnquiry(sectionName);
              }}
              className="w-full sm:w-auto flex-1 bg-[#202020] text-white hover:bg-black py-3.5 px-6 text-xs font-sans tracking-[0.2em] uppercase font-medium transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span>{t("modal_btn_contact")}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${isAr ? "rotate-180" : ""}`} />
            </button>

            <button
              onClick={onClose}
              className="w-full sm:w-auto flex-1 border border-[#E5E5E5] text-[#202020] hover:bg-[#F4F4F2] py-3.5 px-6 text-xs font-sans tracking-[0.2em] uppercase font-medium transition-all text-center"
            >
              {t("modal_btn_explore")}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
