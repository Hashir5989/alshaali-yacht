"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Quote, Sparkles } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

export default function ChairmanSection({ content = null }) {
  const { isAr, t } = useLanguage();

  const tagline = content?.tagline || t("chairman_tagline");
  const title = content?.title || t("chairman_title");
  const headerBadgeLabel =
    content?.headerBadge?.label ||
    (isAr ? "المؤسس ورئيس مجلس الإدارة" : "Founder & Chairman");
  const headerBadgeYear = content?.headerBadge?.year || "· 1979";

  const leader = {
    name: content?.leader?.name || t("abdullah_name"),
    role: content?.leader?.role || t("abdullah_role"),
    tagline: content?.leader?.tagline || t("abdullah_tagline"),
    quote: content?.leader?.quote || t("abdullah_quote"),
    bio: content?.leader?.bio || t("abdullah_bio"),
    image: content?.leader?.imageUrl || "/assets/abdullah-al-shaali.webp",
    imageAlt:
      content?.leader?.imageAlt ||
      `${content?.leader?.name || t("abdullah_name")} - ${
        content?.leader?.role || t("abdullah_role")
      }`,
  };

  return (
    <section id="chairman-vision" className="py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Section Header with Animated Title & Heritage Emblem */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12 mb-12 border-b border-[#E5E5E5]">
          <div>
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={tagline}
              title={title}
              dark={false}
            />
          </div>

          <div className="flex items-center gap-3 px-4 py-2 bg-white border border-[#E5E5E5] text-[#202020] self-start sm:self-auto">
            <span className="text-[10px] font-sans tracking-[0.25em] uppercase font-semibold">
              {headerBadgeLabel}
            </span>
            <span className="text-[10px] font-mono text-[#777777]">{headerBadgeYear}</span>
          </div>
        </div>

        {/* Abdullah Al Shaali Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 relative"
          >
            <InteractiveCard3D className="max-w-md mx-auto rounded-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-white group shadow-sm">
                <Image
                  src={leader.image}
                  alt={leader.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

                {/* Inset Name Plate */}
                <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md border border-[#E5E5E5] py-3.5 px-4 flex items-center justify-between text-[#202020] shadow-sm">
                  <div>
                    <span className="font-sans text-[11px] tracking-[0.24em] uppercase font-bold text-[#202020] block">
                      {leader.name}
                    </span>
                    <span className="font-sans text-[8.5px] tracking-[0.3em] uppercase text-[#777777] block mt-0.5 font-medium">
                      {leader.role}
                    </span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-[#202020]" />
                </div>
              </div>
            </InteractiveCard3D>
          </motion.div>

          {/* Right Column: Inspiring Dialogue & Credentials */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            {/* Header Eyebrow */}
            <div className="inline-flex items-center gap-2 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#202020]" />
              <span className="font-sans text-[10.5px] tracking-[0.32em] uppercase font-semibold text-[#777777]">
                {leader.tagline}
              </span>
            </div>

            {/* Decorative Quote Icon */}
            <div className="mb-4">
              <Quote className="w-9 h-9 text-[#CCCCCC] rotate-180" />
            </div>

            {/* Leader's Bespoke Quote */}
            <blockquote className="font-sans text-xl sm:text-2xl md:text-3xl text-[#202020] font-light leading-[1.4] tracking-tight mb-8 text-justify">
              “{leader.quote.replace(/^“|”$/g, "")}”
            </blockquote>

            {/* Credentials & Biography */}
            <div className="pt-6 border-t border-[#E5E5E5] flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <span className="font-sans text-sm font-semibold tracking-[0.2em] uppercase text-[#202020]">
                  {leader.name}
                </span>
                <span className="text-[10px] px-2.5 py-0.5 bg-white border border-[#E5E5E5] text-[#777777] uppercase tracking-wider font-medium">
                  {leader.role}
                </span>
              </div>
              <p className="text-sm text-[#777777] mt-2.5 max-w-xl leading-relaxed font-light text-justify">
                {leader.bio}
              </p>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
