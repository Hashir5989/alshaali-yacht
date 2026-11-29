"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Quote, Sparkles, Award } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

export default function ChairmanSection() {
  const { isAr, t } = useLanguage();

  const leader = {
    name: t("abdullah_name"),
    role: t("abdullah_role"),
    tagline: t("abdullah_tagline"),
    quote: t("abdullah_quote"),
    bio: t("abdullah_bio"),
    image: "/assets/abdullah-al-shaali.webp",
  };

  return (
    <section id="chairman-vision" className="py-24 sm:py-32 bg-[#12352D] border-b border-[#C6A66B]/20 relative overflow-hidden text-[#F5F0E5]">
      {/* Decorative ambient radial glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 w-[650px] h-[650px] bg-[#C6A66B]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-0 w-[550px] h-[550px] bg-[#0A211B]/80 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        
        {/* Section Header with Animated Title & Heritage Emblem */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12 mb-12 border-b border-[#C6A66B]/20">
          <div>
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={t("chairman_tagline")}
              title={t("chairman_title")}
              dark={true}
            />
          </div>

          {/* Founder Heritage Emblem Badge */}
          <div className="flex items-center gap-3 px-5 py-2.5 bg-[#0A211B]/90 backdrop-blur-md border border-[#C6A66B]/30 shadow-inner self-start sm:self-auto">
            <Award className="w-4 h-4 text-[#C6A66B]" />
            <span className="text-xs font-sans tracking-[0.25em] uppercase text-[#C6A66B] font-bold">
              {isAr ? "المؤسس ورئيس مجلس الإدارة" : "Founder & Chairman"}
            </span>
            <span className="text-xs font-mono text-[#F5F0E5]/60 ml-1">· 1979</span>
          </div>
        </div>

        {/* Abdullah Al Shaali Presentation with 3D Tilt Card & Storytelling */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Portrait with 3D Tilt, Architectural Frame & Nameplate */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 relative"
          >
            <InteractiveCard3D className="w-full max-w-md mx-auto">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#C6A66B]/40 bg-[#0A211B] shadow-2xl group">
                <Image
                  src={leader.image}
                  alt={`${leader.name} - ${leader.role}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-106"
                />
                
                {/* Subtle Luxury Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A211B]/95 via-transparent to-transparent pointer-events-none" />

                {/* Inset Name Plate at Bottom of Frame */}
                <div className="absolute bottom-5 left-5 right-5 bg-[#0A211B]/95 backdrop-blur-md border border-[#C6A66B]/40 py-3.5 px-4 flex items-center justify-between shadow-lg group-hover:border-[#C6A66B] transition-colors">
                  <div>
                    <span className="font-sans text-[12px] tracking-[0.25em] uppercase font-bold text-[#F5F0E5] block">
                      {leader.name}
                    </span>
                    <span className="font-sans text-[9px] tracking-[0.32em] uppercase text-[#C6A66B] block mt-0.5 font-semibold">
                      {leader.role}
                    </span>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C6A66B] animate-pulse" />
                </div>
              </div>
            </InteractiveCard3D>

            {/* Offset Gold Accent Frame */}
            <div className={`absolute -bottom-4 ${isAr ? "-right-4" : "-left-4"} w-full max-w-md h-full border border-[#C6A66B]/25 -z-10 pointer-events-none hidden sm:block`} />
          </motion.div>

          {/* Right Column: Inspiring Dialogue & Credentials */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            {/* Header Eyebrow */}
            <div className="inline-flex items-center gap-2.5 mb-6">
              <Sparkles className="w-4 h-4 text-[#C6A66B] animate-pulse" />
              <span className="font-sans text-[11px] tracking-[0.35em] uppercase font-bold text-[#C6A66B]">
                {leader.tagline}
              </span>
            </div>

            {/* Decorative Quote Icon with Subtle Float Motion */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="mb-6"
            >
              <Quote className="w-12 h-12 text-[#C6A66B]/40 rotate-180" />
            </motion.div>

            {/* Leader's Bespoke Quote */}
            <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#F5F0E5] font-light leading-[1.4] tracking-wide mb-8 italic">
              “{leader.quote.replace(/^“|”$/g, "")}”
            </blockquote>

            {/* Credentials & Biography */}
            <div className="pt-6 border-t border-[#C6A66B]/25 flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <span className="font-sans text-sm sm:text-base font-bold tracking-[0.2em] uppercase text-[#C6A66B]">
                  {leader.name}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#C6A66B]/15 text-[#C6A66B] border border-[#C6A66B]/30 uppercase tracking-widest font-semibold">
                  {leader.role}
                </span>
              </div>
              <p className="text-sm text-[#F5F0E5]/80 mt-3 max-w-xl leading-relaxed font-light">
                {leader.bio}
              </p>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
