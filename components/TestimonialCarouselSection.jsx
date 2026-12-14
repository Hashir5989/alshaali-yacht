"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Quote,
  Star,
  ChevronLeft,
  ChevronRight,
  Anchor,
  ShieldCheck,
  Compass,
  Award,
} from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import { useLanguage } from "@/context/LanguageContext";

const TESTIMONIALS_EN = [
  {
    id: 1,
    clientType: "Private Owner Commission",
    vessel: "AS 130 Tri-Deck Superyacht",
    location: "Dubai & Mediterranean",
    rating: 5,
    icon: Anchor,
    message:
      "Taking delivery of our custom AS 130 was an unforgettable milestone. The naval architecture, acoustic insulation at cruising speeds, and the level of bespoke wood joinery executed at the Ajman atelier rival the most prestigious European yards. Al Shaali Marine has truly redefined Arabian luxury on the world stage.",
    highlight: "Unrivaled Acoustic Comfort & Joinery",
  },
  {
    id: 2,
    clientType: "Master Mariner & Fleet Captain",
    vessel: "AS 100 Raised Pilothouse",
    location: "Monaco & French Riviera",
    rating: 5,
    icon: Compass,
    message:
      "Having skippered superyachts across the Atlantic and Aegean for over 25 years, the seaworthiness and structural rigidity of the Al Shaali hull in rough seas is simply exceptional. Fuel efficiency at 18 knots and intuitive helm ergonomics make her an absolute pleasure to command.",
    highlight: "Exceptional Seakeeping in Heavy Seas",
  },
  {
    id: 3,
    clientType: "Offshore Angler & Owner",
    vessel: "Warrior 43 High-Performance",
    location: "Red Sea & Arabian Gulf",
    rating: 5,
    icon: Award,
    message:
      "The Warrior series gives me the thrill of race-honed performance without sacrificing an ounce of luxury craftsmanship. Whether sprinting out for offshore sportfishing at 50 knots or entertaining family on weekend island crossings, she performs flawlessly every single voyage.",
    highlight: "Pure Adrenaline with Superyacht Finish",
  },
  {
    id: 4,
    clientType: "Luxury Charter Fleet Management",
    vessel: "Glory 85 Motor Yacht Fleet",
    location: "Athens & Porto Cervo",
    rating: 5,
    icon: ShieldCheck,
    message:
      "Our ultra-high-net-worth charter guests consistently request Al Shaali yachts for their peerless panoramic beach clubs and whisper-quiet stability at anchor. From bespoke styling to factory shipyard support, their excellence is remarkable.",
    highlight: "Most Requested Charter Vessels in the Med",
  },
  {
    id: 5,
    clientType: "Private Family Commission",
    vessel: "Glory 75 Flybridge",
    location: "Abu Dhabi & Arabian Gulf",
    rating: 5,
    icon: Anchor,
    message:
      "What impressed me most was the personalized atelier experience. The engineering team and master craftsmen accommodated every bespoke interior request, delivering a handcrafted masterpiece that our family cherishes on every sunset voyage.",
    highlight: "True Bespoke Tailoring & Family Heritage",
  },
];

const TESTIMONIALS_AR = [
  {
    id: 1,
    clientType: "تكليف خاص من مالك يخت",
    vessel: "يخت سوبر يخت AS 130 ثلاثي الطوابق",
    location: "دبي والبحر الأبيض المتوسط",
    rating: 5,
    icon: Anchor,
    message:
      "كان استلام يختنا المخصص AS 130 محطة لا تُنسى في حياتنا. إن الهندسة المعمارية البحرية، والعزل الصوتي الفائق عند سرعات الإبحار، ومستوى المشغولات الخشبية المصنوعة يدوياً في محترفات عجمان يضاهي أرقى أحواض بناء السفن الأوروبية. لقد أعادت الشعالي مارين تعريف الفخامة البحرية العربية على الساحة العالمية بحق.",
    highlight: "راحة صوتية لا تضاهى وحرفية خشبية متقنة",
  },
  {
    id: 2,
    clientType: "ربان أعالي البحار وقائد أسطول",
    vessel: "يخت AS 100 بكابينة قيادة مرتفعة",
    location: "موناكو والريفييرا الفرنسية",
    rating: 5,
    icon: Compass,
    message:
      "بعد قيادتي لليخوت الفاخرة عبر المحيط الأطلسي وبحر إيجه لأكثر من 25 عاماً، أستطيع القول إن الثبات الهيكلي وقدرة هيكل الشعالي على مواجهة الأمواج العاتية استثنائية للغاية. كفاءة استهلاك الوقود عند 18 عقدة وتصميم غرفة القيادة المريح يجعلان الإبحار به متعة خالصة.",
    highlight: "ثبات هائل وقوة استثنائية في أصعب الظروف البحرية",
  },
  {
    id: 3,
    clientType: "متسابق وبطل صيد في المياه المفتوحة",
    vessel: "قارب واريور 43 فائق الأداء",
    location: "البحر الأحمر والخليج العربي",
    rating: 5,
    icon: Award,
    message:
      "سلسلة واريور تمنحني إثارة الأداء المستمد من عالم سباقات الزوارق دون التنازل عن ذرة واحدة من الحرفية والفخامة. سواء عند الانطلاق بسرعة 50 عقدة لصيد الأسماك في المياه العميقة أو الترفيه مع العائلة في رحلات الجزر الأسبوعية، فإنه يبحر بأداء لا تشوبه شائبة في كل رحلة.",
    highlight: "قمة الأدرينالين بلمسات تشطيبات اليخوت الفارهة",
  },
  {
    id: 4,
    clientType: "إدارة أساطيل التأجير الفاخرة",
    vessel: "أسطول يخوت جلوري 85 موتور يخت",
    location: "أثينا وبورتو سيرفو",
    rating: 5,
    icon: ShieldCheck,
    message:
      "يطلب ضيوفنا من كبار الشخصيات يخوت الشعالي باستمرار بفضل نوادي الشاطئ البانورامية الرائعة والثبات الصامت التام عند الرسو. من التصميم المصمم حسب الطلب إلى دعم الحوض الجاف المباشر، فإن تميزهم استثنائي.",
    highlight: "اليخوت الأكثر طلباً للاستئجار في البحر المتوسط",
  },
  {
    id: 5,
    clientType: "تكليف عائلي خاص",
    vessel: "يخت جلوري 75 فلاي بريدج",
    location: "أبوظبي والخليج العربي",
    rating: 5,
    icon: Anchor,
    message:
      "أكثر ما أثار إعجابي هو التجربة الشخصية الراقية في حوض السفن. لقد لبى الفريق الهندسي وكبار الحرفيين كل تفصيلة طلبناها في التصميم الداخلي، ليقدموا لنا تحفة فنية مصنوعة يدوياً تعتز بها عائلتنا في كل رحلة بحرية عند غروب الشمس.",
    highlight: "تفصيل ملكي أصيل يخلد إرث العائلة",
  },
];

const AUTOPLAY_DURATION_MS = 5000;

const TESTIMONIAL_ICONS = {
  Anchor,
  Compass,
  Award,
  ShieldCheck,
};

export default function TestimonialCarouselSection({ content = null, items: dbItems = null }) {
  const { isAr, t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const fallbackTestimonials = isAr ? TESTIMONIALS_AR : TESTIMONIALS_EN;
  const testimonials = Array.isArray(dbItems) ? dbItems : fallbackTestimonials;

  const tagline = content?.tagline || t("testimonials_tagline");
  const title = content?.title || t("testimonials_title");
  const subtitle = content?.subtitle || t("testimonials_subtitle");
  const verifiedBadgeLabel =
    content?.verifiedBadgeLabel || t("testimonials_verified");
  const milestoneLabel =
    content?.milestoneLabel ||
    (isAr ? "المحطة المميزة لليخت" : "Vessel Milestone");
  const autoplayMs =
    typeof content?.autoplayDurationMs === "number" &&
    content.autoplayDurationMs >= 1500
      ? content.autoplayDurationMs
      : AUTOPLAY_DURATION_MS;

  const nextSlide = useCallback(() => {
    if (testimonials.length === 0) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const prevSlide = useCallback(() => {
    if (testimonials.length === 0) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (testimonials.length === 0) return undefined;
    const timer = setInterval(() => {
      nextSlide();
    }, autoplayMs);
    return () => clearInterval(timer);
  }, [nextSlide, currentIndex, autoplayMs, testimonials.length]);

  if (testimonials.length === 0) {
    return null;
  }

  const safeIndex = currentIndex % testimonials.length;
  const current = testimonials[safeIndex] || testimonials[0];
  const IconComponent =
    typeof current.icon === "function"
      ? current.icon
      : TESTIMONIAL_ICONS[current.iconName] || Anchor;

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 30 : -30,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir) => ({
      x: dir > 0 ? -30 : 30,
      opacity: 0,
    }),
  };

  return (
    <section id="testimonials" className="py-24 sm:py-32 bg-[#F2F2F0] border-b border-[#BFA06A]/25 text-[#1A1A1A]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={tagline}
              title={title}
              subtitle={subtitle}
              dark={false}
            />
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3 self-start md:self-end">
            <div className="flex items-center gap-2 mr-3 px-3 py-1.5 bg-white rounded-lg border border-[#BFA06A]/30 text-[10px] font-mono tracking-widest text-[#1A1A1A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#BFA06A]" />
              <span className="text-[#666666]">0{safeIndex + 1} / 0{testimonials.length}</span>
            </div>

            <button
              onClick={prevSlide}
              aria-label="Previous Testimonial"
              className="w-10 h-10 rounded-lg border border-[#E5E5E5] bg-white text-[#1A1A1A] hover:border-[#BFA06A] hover:bg-[#BFA06A] hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm"
            >
              <ChevronLeft className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next Testimonial"
              className="w-10 h-10 rounded-lg border border-[#E5E5E5] bg-white text-[#1A1A1A] hover:border-[#BFA06A] hover:bg-[#BFA06A] hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm"
            >
              <ChevronRight className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>

        {/* Carousel Card Presentation */}
        <div className="relative min-h-[360px] bg-white rounded-xl border border-[#E5E5E5] p-8 sm:p-12 lg:p-16 shadow-[0_12px_36px_rgba(31,42,54,0.06)] overflow-hidden">
          
          {/* Progress Bar at Top */}
          <motion.div
            key={safeIndex}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: autoplayMs / 1000, ease: "linear" }}
            className={`absolute top-0 ${isAr ? "right-0 origin-right" : "left-0 origin-left"} w-full h-[2px] bg-[#BFA06A] z-20`}
          />

          {/* Quote Icon Backdrop */}
          <div className={`absolute top-8 ${isAr ? "left-8" : "right-8"} opacity-15 pointer-events-none`}>
            <Quote className="w-24 h-24 text-[#BFA06A]" />
          </div>

          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={`${current.id}-${isAr ? 'ar' : 'en'}`}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="flex flex-col justify-between h-full relative z-10"
            >
              <div>
                {/* Top Row: Stars & Vessel Highlight */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                  <div className="flex items-center gap-1">
                    {[...Array(current.rating || 5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-[#BFA06A] text-[#BFA06A]"
                      />
                    ))}
                    <span className="mx-2 text-[10px] font-mono tracking-widest text-[#666666] font-medium">
                      {verifiedBadgeLabel}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#F6F1E7] rounded-md border border-[#BFA06A]/30 text-xs text-[#1A1A1A] font-sans">
                    <Anchor className="w-3 h-3 text-[#BFA06A]" />
                    <span className="font-medium text-[11px]">{current.vessel}</span>
                  </div>
                </div>

                {/* Testimonial Quote Message */}
                <blockquote className="font-luxurySerif text-xl sm:text-2xl lg:text-[26px] text-[#1A1A1A] font-normal leading-relaxed tracking-tight mb-10 text-justify">
                  “{current.message}”
                </blockquote>
              </div>

              {/* Bottom Row: Attribution & Milestone */}
              <div className="pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg border border-[#BFA06A]/30 bg-[#F6F1E7] flex items-center justify-center text-[#BFA06A] flex-shrink-0">
                    <IconComponent className="w-4 h-4 stroke-[1.5]" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#1A1A1A]">
                        {current.clientType}
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#BFA06A]" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666] font-sans mt-0.5">
                      <span className="font-medium text-[#1A1A1A]">{current.vessel}</span>
                      <span>·</span>
                      <span>{current.location}</span>
                    </div>
                  </div>
                </div>

                {/* Milestone */}
                <div className={`hidden lg:block ${isAr ? "text-left" : "text-right"}`}>
                  <span className="text-[9px] uppercase tracking-[0.22em] text-[#666666] block font-mono">
                    {milestoneLabel}
                  </span>
                  <span className="text-xs font-sans text-[#1A1A1A] font-medium">
                    {current.highlight}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {testimonials.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setDirection(idx > safeIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
              aria-label={`Go to slide ${idx + 1}`}
              className={`rounded-full transition-all duration-300 ${
                idx === safeIndex
                  ? "w-7 h-1.5 bg-[#BFA06A]"
                  : "w-2 h-1.5 bg-[#CCCCCC] hover:bg-[#BFA06A]/60"
              }`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
