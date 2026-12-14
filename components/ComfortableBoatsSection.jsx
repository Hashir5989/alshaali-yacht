"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

const FALLBACK_BOATS = [
  {
    id: "asmaraty-77",
    slug: "asmaraty-77",
    name: "Asmaraty G 77 Luxury Yacht",
    division: "Asmaraty Yachts",
    badge: "Flybridge",
    lengthLabel: "77 FT",
    description:
      "Spacious interior, generous aft cockpit, and hospitable flybridge built for effortless Arabian Gulf luxury cruising.",
    imageUrl: "/media/yachts/asmaraty-77.jpg",
    imageAlt: "Asmaraty G 77 Luxury Yacht",
    href: "/yachts/asmaraty-77",
  },
  {
    id: "as-40-w",
    slug: "as-40-w",
    name: "Dolphin 40 (Center Console)",
    division: "Al Shaali Boats",
    badge: "Offshore",
    lengthLabel: "40 FT",
    description:
      "Deep-V tactical center console engineered for exhilarating offshore speed, tournament angling, and open-water stability.",
    imageUrl: "/media/yachts/dolphin-40-w.jpg",
    imageAlt: "Dolphin 40 Center Console Yacht",
    href: "/yachts/as-40-w",
  },
  {
    id: "as-47-pessenger",
    slug: "as-47-pessenger",
    name: "AS 47 Passenger Cruiser",
    division: "Commercial Fleet",
    badge: "Passenger",
    lengthLabel: "47 FT",
    description:
      "Reinforced fiberglass passenger vessel crafted in Ajman for hospitality resorts, VIP marine transfers, and excursions.",
    imageUrl: "/media/yachts/as-47-passenger.jpg",
    imageAlt: "AS 47 Passenger Cruiser",
    href: "/yachts/as-47-pessenger",
  },
  {
    id: "glory-series-40",
    slug: "glory-series-40",
    name: "Glory Series 40",
    division: "Glory Power Boats",
    badge: "Cruiser",
    lengthLabel: "40 FT",
    description:
      "Featuring an elegant bow master cabin, living area with openable windows, integrated deck BBQ, and private restroom.",
    imageUrl: "/media/yachts/glory-series-40.jpg",
    imageAlt: "Glory Series 40 Luxury Yacht",
    href: "/yachts/glory-series-40",
  },
];

export default function ComfortableBoatsSection({ content = null }) {
  const { isAr } = useLanguage();

  if (content?.isEnabled === false) {
    return null;
  }

  const tagline = content?.tagline || "Signature Fleet Selection";
  const title = content?.title || "The Most Comfortable Boats.";
  const subtitle =
    content?.subtitle ||
    "Handcrafted in Ajman across luxury flybridge yachts, tactical center consoles, and passenger cruisers — select any vessel to explore full naval specifications.";
  const viewAllLabel = content?.viewAllLabel || "Explore Full Fleet";
  const viewAllHref = content?.viewAllHref || "/yachts";
  const boats =
    Array.isArray(content?.boats) && content.boats.length > 0
      ? content.boats
      : FALLBACK_BOATS;

  return (
    <section
      id="comfortable-boats"
      className="py-24 sm:py-32 bg-[#F6F1E7] border-b border-[#BFA06A]/25 text-[#1A1A1A]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        {/* Section Header matching Journal & Brand Divisions styling */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={tagline}
              title={title}
              subtitle={subtitle}
              dark={false}
            />
          </div>

          <Link
            href={viewAllHref}
            className="luxury-link text-[11px] tracking-[0.24em] uppercase text-[#1A1A1A] hover:text-[#BFA06A] inline-flex items-center gap-2 transition-colors duration-300 self-start md:self-end font-semibold group pb-1.5 border-b border-[#BFA06A]/50"
          >
            <span>{viewAllLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>

        {/* 4-Column Responsive Boat Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8 items-stretch">
          {boats.map((boat, idx) => (
            <motion.div
              key={boat.id || boat.slug || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: idx * 0.09 }}
              className="h-full"
            >
              <InteractiveCard3D className="h-full rounded-xl">
                <article className="bg-white rounded-xl overflow-hidden border border-[#E5E5E5] hover:border-[#BFA06A] flex flex-col justify-between h-full group transition-all duration-300 ease-out shadow-[0_8px_28px_rgba(31,42,54,0.05)] hover:shadow-[0_18px_40px_rgba(31,42,54,0.1)] hover:-translate-y-1.5">
                  <div>
                    <Link
                      href={boat.href || `/yachts/${boat.slug}`}
                      className="relative aspect-[16/10] w-full block overflow-hidden bg-black/5"
                    >
                      <Image
                        src={boat.imageUrl || "/media/yachts/asmaraty-77.jpg"}
                        alt={boat.imageAlt || boat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60" />

                      {boat.badge && (
                        <span className="absolute top-3.5 left-3.5 text-[9px] tracking-[0.22em] uppercase font-sans px-2.5 py-1 bg-white/95 rounded-md text-[#1A1A1A] font-medium border border-[#BFA06A]/40">
                          {boat.badge}
                        </span>
                      )}
                    </Link>

                    <div className="p-6 flex-grow flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-widest uppercase text-[#666666] mb-2.5">
                        <span>{boat.division}</span>
                        {boat.lengthLabel && (
                          <span className="text-[#BFA06A] font-semibold">
                            {boat.lengthLabel}
                          </span>
                        )}
                      </div>

                      <Link href={boat.href || `/yachts/${boat.slug}`}>
                        <h3 className="font-luxurySerif text-xl sm:text-[23px] text-[#1A1A1A] font-normal group-hover:text-[#BFA06A] transition-colors duration-300 leading-snug mb-2.5 sm:min-h-[3.5rem]">
                          {boat.name}
                        </h3>
                      </Link>

                      <p className="font-luxurySans text-xs text-[#666666] leading-relaxed font-light line-clamp-3 sm:min-h-[3.75rem] text-justify hyphens-auto [text-align-last:left]">
                        {boat.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-5 pt-3 border-t border-[#E5E5E5]">
                    <Link
                      href={boat.href || `/yachts/${boat.slug}`}
                      className="luxury-link inline-flex items-center justify-between w-full text-[10.5px] uppercase tracking-[0.22em] text-[#1F1A1A] hover:text-[#BFA06A] font-semibold group/btn"
                    >
                      <span>View Yacht Details</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </InteractiveCard3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
