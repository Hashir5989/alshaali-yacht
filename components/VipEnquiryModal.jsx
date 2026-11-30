"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, FileDown, Shield, Send } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function VipEnquiryModal({ isOpen, onClose, preselectedYacht = "" }) {
  const { isAr, t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    yachtInterest: preselectedYacht || "AS 130 Superyacht",
    enquiryType: "New Build Commission",
    deliveryTimeline: "2026/2027 Season",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 900);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99990] flex items-center justify-center p-4 sm:p-6 overflow-y-auto" dir={isAr ? "rtl" : "ltr"}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Card - Minimalist White & Charcoal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl bg-white border border-[#E5E5E5] p-6 sm:p-10 shadow-2xl text-[#202020] my-8"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className={`absolute top-6 ${isAr ? "left-6" : "right-6"} text-[#777777] hover:text-[#202020] transition-colors p-1.5`}
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {submitted ? (
              <div className="text-center py-10 px-4">
                <div className="w-14 h-14 rounded-full border border-[#202020] flex items-center justify-center mx-auto mb-6 text-[#202020]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <p className="font-sans text-[10.5px] tracking-[0.3em] uppercase text-[#777777] mb-2 font-medium">
                  {t("enquiry_badge")}
                </p>
                <h3 className="font-sans text-2xl sm:text-3xl text-[#202020] font-light mb-3">
                  {isAr ? "شكراً لكم، ضيفنا الكريم" : (formData.name ? `Thank You, ${formData.name}` : "Thank You, Esteemed Guest")}
                </h3>
                <p className="text-[#777777] max-w-md mx-auto text-sm leading-relaxed mb-8">
                  {t("enquiry_success_desc")}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href="#brochure"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(isAr ? "جارٍ تحميل كتالوج أسطول الشعالي مارين 2026 (PDF)..." : "Downloading Al Shaali Marine 2026 Fleet Compendium (PDF)...");
                    }}
                    className="bg-[#202020] text-white hover:bg-black px-7 py-3.5 uppercase text-xs tracking-wider font-medium transition-all w-full sm:w-auto flex items-center justify-center gap-2"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>{t("enquiry_btn_brochure")}</span>
                  </a>
                  <button onClick={handleReset} className="border border-[#E5E5E5] text-[#202020] hover:bg-[#F4F4F2] px-7 py-3.5 uppercase text-xs tracking-wider font-medium transition-all w-full sm:w-auto">
                    {t("enquiry_btn_close")}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
                    <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-[#777777] font-medium">
                      {t("enquiry_badge")}
                    </p>
                  </div>
                  <h3 className="font-sans text-2xl sm:text-3xl font-light text-[#202020]">
                    {t("enquiry_title")}
                  </h3>
                  <p className="text-[#777777] text-xs sm:text-sm mt-1.5">
                    {t("enquiry_subtitle")}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-1.5 font-medium">
                        {t("enquiry_name_label")} *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={t("enquiry_name_placeholder")}
                        className="w-full bg-[#F4F4F2] border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] placeholder:text-[#777777]/50 focus:border-[#202020] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-1.5 font-medium">
                        {t("enquiry_email_label")} *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={t("enquiry_email_placeholder")}
                        className="w-full bg-[#F4F4F2] border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] placeholder:text-[#777777]/50 focus:border-[#202020] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-1.5 font-medium">
                        {t("enquiry_phone_label")} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder={t("enquiry_phone_placeholder")}
                        className="w-full bg-[#F4F4F2] border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] placeholder:text-[#777777]/50 focus:border-[#202020] focus:outline-none transition-colors"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-1.5 font-medium">
                        {t("enquiry_interest_label")}
                      </label>
                      <select
                        value={formData.yachtInterest}
                        onChange={(e) => setFormData({ ...formData, yachtInterest: e.target.value })}
                        className="w-full bg-[#F4F4F2] border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] focus:border-[#202020] focus:outline-none transition-colors"
                      >
                        <option value="AS 130 Superyacht">{isAr ? "يخت سوبر يخت AS 130 ثلاثي الطوابق (40 متراً)" : "AS 130 Tri-Deck Superyacht (40m / 130ft)"}</option>
                        <option value="AS 100 Superyacht">{isAr ? "يخت ميجا يخت AS 100 فخم (30 متراً)" : "AS 100 Mega Yacht (30m / 100ft)"}</option>
                        <option value="AS 88 Flybridge">{isAr ? "يخت AS 88 فلاي بريدج (27 متراً)" : "AS 88 Flybridge Cruiser (27m / 88ft)"}</option>
                        <option value="AS 68 Flybridge">{isAr ? "يخت AS 68 لرحلات البحر المتوسط (21 متراً)" : "AS 68 Mediterranean Cruiser (21m / 68ft)"}</option>
                        <option value="Warrior 43">{isAr ? "قارب واريور 43 عالي الأداء والسرعة" : "Warrior 43 High Performance Cruiser"}</option>
                        <option value="Shark 36">{isAr ? "قارب شارك 36 لبطولات صيد الأعماق" : "Shark 36 Offshore Tournament Sportfish"}</option>
                        <option value="Dolphin 33">{isAr ? "قارب دولفين 33 كونسول أوسط للرحلات اليومية" : "Dolphin 33 Centre Console Dayboat"}</option>
                        <option value="Shipyard Refit">{isAr ? "صيانة وتجديد مخصص في حوض عجمان الجاف" : "Ajman Drydock Custom Refit / Overhaul"}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-1.5 font-medium">
                      {t("enquiry_message_label")}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={t("enquiry_message_placeholder")}
                      className="w-full bg-[#F4F4F2] border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] placeholder:text-[#777777]/50 focus:border-[#202020] focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-[10px] text-[#777777]">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{isAr ? "اتفاقيات السرية وعدم الإفصاح مضمونة ومحترمة تماماً" : "NDAs & Non-Disclosure Strictly Respected"}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-[#202020] text-white hover:bg-black px-8 py-3.5 uppercase text-xs tracking-wider font-medium transition-all w-full sm:w-auto flex items-center justify-center gap-2 shadow-sm"
                    >
                      {loading ? (
                        <span>{t("enquiry_submitting")}</span>
                      ) : (
                        <>
                          <Send className={`w-3.5 h-3.5 ${isAr ? "rotate-180" : ""}`} />
                          <span>{t("enquiry_submit_btn")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
