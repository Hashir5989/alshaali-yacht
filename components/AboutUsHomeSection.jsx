"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Anchor, ShieldCheck, ArrowRight } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutUsHomeSection() {
  const { isAr, t } = useLanguage();

  const pillars = [
    {
      icon: Compass,
      title: t("about_pillar1_title"),
      desc: t("about_pillar1_desc"),
    },
    {
      icon: Anchor,
      title: t("about_pillar2_title"),
      desc: t("about_pillar2_desc"),
    },
    {
      icon: ShieldCheck,
      title: t("about_pillar3_title"),
      desc: t("about_pillar3_desc"),
    },
  ];

  return (
    <section id="about-us" className="relative py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020] overflow-hidden">
      
      {/* Delicate Nautical / Topographical Contour Line Watermark (Matches Azimut Reference) */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.45] overflow-hidden">
        <svg
          viewBox="0 0 1440 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover text-[#E5E5E5]"
        >
          <path
            d="M-50,120 C180,80 320,180 560,110 C800,40 1020,160 1280,90 C1400,60 1520,110 1600,100"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M-30,220 C220,160 380,260 620,190 C860,120 1080,240 1340,170 C1460,140 1560,190 1640,180"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M-40,340 C190,290 350,380 590,310 C830,240 1050,350 1310,290 C1440,260 1540,300 1620,290"
            stroke="currentColor"
            strokeWidth="0.8"
            fill="none"
          />
          <path
            d="M-20,440 C240,390 410,480 660,420 C910,360 1120,450 1370,400 C1480,380 1580,410 1650,400"
            stroke="currentColor"
            strokeWidth="0.8"
            fill="none"
          />
          {/* Subtle coastline islands outline */}
          <path
            d="M120,60 C145,55 160,75 150,95 C135,115 105,100 110,80 Z"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M720,45 C750,40 770,60 760,80 C745,100 710,85 715,65 Z"
            stroke="currentColor"
            strokeWidth="0.8"
            fill="none"
          />
          <path
            d="M1120,280 C1145,275 1160,295 1150,315 C1135,335 1105,320 1110,300 Z"
            stroke="currentColor"
            strokeWidth="0.8"
            fill="none"
          />
        </svg>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Editorial Storytelling */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            <div className="mb-6">
              <AnimatedTitle
                key={isAr ? "ar" : "en"}
                tagline={t("about_tagline")}
                title={t("about_title")}
                dark={false}
              />
            </div>

            {/* Paragraph 1 */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-sm sm:text-base text-[#202020] leading-relaxed font-light mb-5"
            >
              {t("about_p1")}
            </motion.p>

            {/* Paragraph 2 */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xs sm:text-sm text-[#777777] leading-relaxed font-normal mb-8"
            >
              {t("about_p2")}
            </motion.p>

            {/* 3 Pillar Value Highlights */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 pt-6 border-t border-[#E5E5E5]"
            >
              {pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3 p-4 bg-[#F4F4F2] border border-[#E5E5E5] transition-all hover:border-[#202020]"
                >
                  <div className="w-7 h-7 bg-white border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 mt-0.5 text-[#202020]">
                    <pillar.icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-sans text-[11px] uppercase tracking-wider text-[#202020] font-semibold">
                      {pillar.title}
                    </h4>
                    <p className="text-[11px] text-[#777777] mt-1 leading-snug">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Contact Button Link */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 bg-[#202020] text-white hover:bg-black px-8 py-4 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-all duration-300 shadow-sm"
              >
                <span>{t("about_cta")}</span>
                <ArrowRight className={`w-4 h-4 transition-transform duration-300 ${isAr ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`} />
              </Link>
            </motion.div>
          </div>

          {/* Right Column: Architectural Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-white group shadow-sm">
              <Image
                src="/media/yachts/about-crafting-mastery.jpg"
                alt={isAr ? "الشعالي مارين - صناعة الريادة البحرية لأربعة عقود" : "Al Shaali Marine - Crafting Arabian Maritime Mastery for Over Four Decades"}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

              {/* Top Milestone Badge */}
              <div className={`absolute top-6 ${isAr ? "right-6" : "left-6"} bg-white/95 backdrop-blur-sm border border-[#E5E5E5] px-4 py-2.5 shadow-sm text-[#202020]`}>
                <span className="font-sans text-2xl font-light block leading-none">{isAr ? "١٩٧٩" : "1979"}</span>
                <span className="font-sans text-[8px] tracking-[0.25em] uppercase text-[#777777] block mt-1 font-medium">
                  {isAr ? "عام التأسيس والريادة" : "Pioneering Est. Date"}
                </span>
              </div>

              {/* Bottom Inscription Box */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm border border-[#E5E5E5] p-5 shadow-sm text-[#202020]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-sans text-base font-medium leading-tight text-[#202020]">
                      {isAr ? "صُنعت يدوياً في عجمان، الإمارات" : "Handcrafted in Ajman, UAE"}
                    </p>
                    <p className="font-sans text-[9px] tracking-[0.22em] uppercase text-[#777777] mt-1 font-normal">
                      {isAr ? "يخوت مطابقة لمعايير لويدز ريجستر" : "Lloyd's Register Compliant Superyachts"}
                    </p>
                  </div>
                  <div className="w-9 h-9 border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 bg-[#F4F4F2]">
                    <span className="text-[#202020] text-xs font-mono font-bold">{isAr ? "٤٥ عاماً" : "45Y"}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
