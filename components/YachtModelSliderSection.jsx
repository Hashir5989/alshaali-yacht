"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function YachtModelSliderSection() {
  const { isAr } = useLanguage();
  const sliderRef = useRef(null);

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: isAr ? 480 : -480, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: isAr ? -480 : 480, behavior: "smooth" });
    }
  };

  const yachtShowcase = [
    {
      id: "as-130",
      headline: isAr ? "يخت AS 130 ثلاثي الطوابق" : "SEADECK 9",
      pillLabel: isAr ? "اكتشف المزيد" : "Discover more",
      image: "/media/news/news-burj-al-arab.jpg",
      href: "/#fleet",
    },
    {
      id: "as-100",
      headline: isAr ? "يخت AS 100 المرتفع" : "THE VOYAGER",
      pillLabel: isAr ? "ماجلانو 27M" : "Magellano 27M",
      image: "/media/news/news-cruiser-yacht.jpg",
      href: "/yachts/as-100",
    },
    {
      id: "glory-85",
      headline: isAr ? "فن العيش في الهواء الطلق" : "THE ART OF OPEN-AIR LIVING",
      pillLabel: isAr ? "فلاي 82" : "Fly 82",
      image: "/media/news/news-asmaraty-speed.jpg",
      href: "/new-build",
    },
    {
      id: "warrior-43",
      headline: isAr ? "روحان في قلب واحد" : "TWO SOULS. ONE HEART",
      pillLabel: isAr ? "جراند 26M" : "Grande 26M",
      image: "/media/yachts/an-owner-at-ease-on-the-aft-deck-mediterranean-coast-behind.png",
      href: "/projects",
    },
    {
      id: "shark-36",
      headline: isAr ? "أداء الصيد الرياضي بالأعماق" : "OFFSHORE TOURNAMENT",
      headlineModel: isAr ? "شارك 36" : "Shark 36",
      pillLabel: isAr ? "شارك 36" : "Shark 36",
      image: "/media/yachts/ciappaira-65-m-superyacht-aft-deck-and-pool.jpg",
      href: "/projects",
    },
    {
      id: "sweet-maryi",
      headline: isAr ? "صيانة وتجديد اليخوت الكبرى" : "MASTER ATELIER REFIT",
      headlineModel: isAr ? "الحوض الجاف" : "Refit 52M",
      pillLabel: isAr ? "الحوض الجاف" : "Refit 52M",
      image: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
      href: "/refit",
    },
  ];

  return (
    <section className="relative py-20 sm:py-28 bg-[#BFC5C8] text-[#202020] overflow-hidden select-none">
      <div className="max-w-[1520px] mx-auto px-6 sm:px-10 lg:px-14 relative">
        
        {/* Horizontal Slider Track */}
        <div
          ref={sliderRef}
          className="flex gap-7 sm:gap-9 overflow-x-auto scroll-smooth no-scrollbar pb-6 pt-2"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {yachtShowcase.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-[300px] sm:w-[410px] md:w-[460px] flex flex-col group"
            >
              {/* Sharp Rectangular Yacht Photography (Matches Azimut Reference) */}
              <Link href={item.href} className="relative aspect-[16/10.5] w-full overflow-hidden bg-black/10 block">
                <Image
                  src={item.image}
                  alt={item.headline}
                  fill
                  sizes="(max-width: 640px) 300px, 460px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </Link>

              {/* Title & Pill Button directly on cool grey background */}
              <div className="pt-6 sm:pt-7 flex flex-col items-start gap-4">
                <Link href={item.href}>
                  <h3 className="font-sans text-xl sm:text-2xl md:text-[25px] font-normal tracking-tight text-[#202020] uppercase leading-snug group-hover:text-black transition-colors line-clamp-1">
                    {item.headline}
                  </h3>
                </Link>

                {/* Pill-shaped Outline Button with Arrow (Matches Azimut Reference) */}
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#202020]/70 hover:border-[#202020] hover:bg-[#202020] hover:text-white px-5 py-2 text-xs font-sans text-[#202020] transition-all duration-300"
                >
                  <span className="font-normal">{item.pillLabel}</span>
                  <ArrowRight className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 ${isAr ? "rotate-180" : ""}`} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Floating Circular Arrow Controls on the Right (Matches Azimut Reference) */}
        <div
          className={`absolute ${isAr ? "left-6 sm:left-10" : "right-6 sm:right-10"} top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20 pointer-events-auto`}
        >
          <button
            onClick={scrollRight}
            aria-label="Next yachts"
            className="w-12 h-12 rounded-full bg-white/75 hover:bg-white text-[#202020] shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <ArrowRight className={`w-5 h-5 ${isAr ? "rotate-180" : ""}`} />
          </button>
          <button
            onClick={scrollLeft}
            aria-label="Previous yachts"
            className="w-12 h-12 rounded-full bg-white/75 hover:bg-white text-[#202020] shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <ArrowLeft className={`w-5 h-5 ${isAr ? "rotate-180" : ""}`} />
          </button>
        </div>

      </div>
    </section>
  );
}
