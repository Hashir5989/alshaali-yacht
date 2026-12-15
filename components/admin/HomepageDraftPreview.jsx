"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Compass,
  Anchor,
  ShieldCheck,
  Wrench,
  Quote,
  Sparkles,
  Calendar,
  Clock,
  ChevronRight,
  ChevronLeft,
  Star,
  Award,
  PhoneCall,
  ArrowLeft,
} from "lucide-react";
import AnimatedTitle from "@/components/AnimatedTitle";
import InteractiveCard3D from "@/components/InteractiveCard3D";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VipEnquiryModal from "@/components/VipEnquiryModal";
import AboutEditorialSection from "@/components/cms/AboutEditorialSection";
import LaPausaHomeExperience from "@/components/LaPausaHomeExperience";

const ICON_MAP = {
  Compass,
  Anchor,
  ShieldCheck,
  Wrench,
  Award,
};

function PreviewHero({ data, onOpenEnquiry }) {
  return (
    <section className="relative h-screen w-full bg-[#061826] text-white overflow-hidden flex items-center">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={data.posterUrl}
          className="w-full h-full object-cover object-center"
        >
          <source src={data.videoUrl} type="video/mp4" />
        </video>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,24,38,0.96) 0%, rgba(6,24,38,0.88) 32%, rgba(6,24,38,0.45) 55%, rgba(6,24,38,0) 78%)",
          }}
        />
      </div>

      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
            <p className="font-sans text-[11px] sm:text-xs tracking-[0.34em] uppercase text-white/90 font-medium">
              {data.eyebrow}
            </p>
          </div>
          <h1 className="font-sans text-4xl sm:text-6xl md:text-7xl lg:text-[78px] xl:text-[84px] font-light leading-[1.06] tracking-tight text-white mb-6">
            <span className="inline-block lg:whitespace-nowrap">{data.titleLine1}</span>
            <br />
            <span className="inline-block lg:whitespace-nowrap">
              {data.titleLine2}
            </span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mb-9 font-light text-justify">
            {data.body}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={data.primaryCta?.href || "#brands"}
              className="inline-flex items-center gap-2.5 bg-white text-[#202020] hover:bg-[#F4F4F2] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 shadow-md"
            >
              <span>{data.primaryCta?.label}</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() =>
                onOpenEnquiry(
                  data.secondaryCta?.preselectedYacht || "Flagship Consultation"
                )
              }
              className="inline-flex items-center gap-2 border border-white/80 text-white hover:bg-white hover:text-[#202020] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-300 backdrop-blur-sm"
            >
              <span>{data.secondaryCta?.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 z-20 max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between text-white/80 text-[10px] uppercase font-mono tracking-widest pointer-events-none">
        <span>{data.locationStamp}</span>
        <div className="flex items-center gap-2">
          <span className="tracking-[0.25em]">{data.scrollCueLabel}</span>
          <div className="w-8 h-[1px] bg-white/70" />
        </div>
      </div>
    </section>
  );
}

function PreviewBrandDivisions({ data }) {
  return (
    <section className="py-20 sm:py-28 bg-[#c2c6c9] border-b border-[#E5E5E5] relative text-[#202020] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center max-w-5xl mx-auto mb-16 sm:mb-20">
          <AnimatedTitle
            tagline={data.tagline}
            title={data.title}
            subtitle={
              <>
                {(data.subtitleLines || []).map((line, i) => (
                  <span key={i} className="lg:block lg:whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </>
            }
            align="center"
            dark={false}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-12 max-w-5xl mx-auto items-stretch justify-center pt-2">
          {(data.items || []).map((brand) => (
            <div key={brand.id} className="h-full">
              <InteractiveCard3D className="h-full rounded-none">
                <Link
                  href={brand.href || "/"}
                  className="group flex flex-col items-center justify-between text-center cursor-pointer p-8 sm:p-10 h-full bg-white border border-[#AAB1B5]/60 hover:border-[#202020] transition-all duration-400 shadow-sm hover:shadow-xl relative overflow-hidden"
                >
                  <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#777777] group-hover:text-[#202020] transition-colors font-mono mb-4 block">
                    {brand.badge}
                  </span>
                  <div className="relative w-full h-28 sm:h-32 md:h-36 flex items-center justify-center my-4">
                    <div className="relative w-full h-full max-w-[220px] sm:max-w-[240px] flex items-center justify-center transition-all duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-2">
                      <Image
                        src={brand.logoUrl}
                        alt={`${brand.name} ${brand.division}`}
                        fill
                        sizes="(max-width: 640px) 200px, 240px"
                        className={`object-contain ${
                          brand.id === "glory" ||
                          String(brand.name || "").toLowerCase().includes("glory") ||
                          String(brand.logoUrl || "").toLowerCase().includes("glory")
                            ? "scale-[1.65]"
                            : ""
                        }`}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center mt-4">
                    <span className="font-sans text-xs sm:text-[13.5px] tracking-wide text-[#777777] group-hover:text-[#202020] font-medium">
                      {brand.tagline}
                    </span>
                    <span className="w-6 group-hover:w-16 h-[1.5px] bg-[#202020]/30 group-hover:bg-[#202020] mt-3 transition-all duration-500 ease-out" />
                  </div>
                </Link>
              </InteractiveCard3D>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PreviewAboutUs({ data }) {
  return (
    <section
      id="about-us"
      className="relative py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020] overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${data.backgroundImageUrl}')` }}
      />
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="mb-6">
              <AnimatedTitle tagline={data.tagline} title={data.title} dark={false} />
            </div>
            {(data.paragraphs || []).map((p, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? "text-sm sm:text-base text-[#202020] leading-relaxed font-light mb-5 text-justify"
                    : "text-xs sm:text-sm text-[#777777] leading-relaxed font-normal mb-8 text-justify"
                }
              >
                {p}
              </p>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 pt-6 border-t border-[#E5E5E5]">
              {(data.pillars || []).map((pillar, idx) => {
                const Icon = ICON_MAP[pillar.icon] || Compass;
                return (
                  <InteractiveCard3D key={idx} className="h-full rounded-none">
                    <div className="flex items-start gap-3 p-4 h-full bg-[#F4F4F2] border border-[#E5E5E5]">
                      <div className="w-7 h-7 bg-white border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 mt-0.5 text-[#202020]">
                        <Icon className="w-3.5 h-3.5" />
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
                  </InteractiveCard3D>
                );
              })}
            </div>
            <div>
              <Link
                href={data.cta?.href || "/contact"}
                className="inline-flex items-center gap-3 bg-[#202020] text-white hover:bg-black px-8 py-4 font-sans text-xs tracking-[0.22em] uppercase font-medium"
              >
                <span>{data.cta?.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-white shadow-sm">
              <Image
                src={data.featureImageUrl}
                alt={data.featureImageAlt || "Al Shaali Marine"}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />
              <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm border border-[#E5E5E5] px-4 py-2.5 shadow-sm text-[#202020]">
                <span className="font-sans text-2xl font-light block leading-none">
                  {data.milestoneBadge?.value}
                </span>
                <span className="font-sans text-[8px] tracking-[0.25em] uppercase text-[#777777] block mt-1 font-medium">
                  {data.milestoneBadge?.label}
                </span>
              </div>
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm border border-[#E5E5E5] p-5 shadow-sm text-[#202020]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-sans text-base font-medium leading-tight text-[#202020]">
                      {data.inscriptionBox?.title}
                    </p>
                    <p className="font-sans text-[9px] tracking-[0.22em] uppercase text-[#777777] mt-1 font-normal">
                      {data.inscriptionBox?.subtitle}
                    </p>
                  </div>
                  <div className="w-9 h-9 border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 bg-[#F4F4F2]">
                    <span className="text-[#202020] text-xs font-mono font-bold">
                      {data.inscriptionBox?.statBadge}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewShipyardRefit({ data, onOpenEnquiry }) {
  return (
    <section
      id="shipyard"
      className="py-24 sm:py-32 bg-[rgb(244,243,241)] border-b border-[#E5E5E5] text-[#202020]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle tagline={data.tagline} title={data.title} dark={false} />
          </div>
          <p className="font-sans text-xs sm:text-sm text-[#777777] max-w-md leading-relaxed font-normal text-justify hyphens-auto">
            {data.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {(data.galleryImages || []).map((img, idx) => (
              <div key={idx} className={idx === 1 ? "sm:mt-8" : ""}>
                <InteractiveCard3D className="rounded-none">
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-[#F4F4F2]">
                    <Image
                      src={img.imageUrl}
                      alt={img.alt || ""}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  </div>
                </InteractiveCard3D>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6 text-[#202020]">
            <h3 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-light text-[#202020] leading-snug">
              {data.featureTitle}
            </h3>
            <p className="text-sm sm:text-base text-[#777777] leading-relaxed font-normal text-justify">
              {data.featureDescription}
            </p>
            <div className="space-y-3 pt-2">
              {(data.capabilities || []).map((item, idx) => {
                const Icon = ICON_MAP[item.icon] || Anchor;
                return (
                  <div
                    key={idx}
                    className="flex gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5]"
                  >
                    <Icon className="w-4 h-4 text-[#202020] flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-[#202020] font-semibold">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#777777] mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href={data.primaryCta?.href || "/refit"}
                className="inline-flex items-center gap-2.5 bg-[#202020] text-white hover:bg-black px-8 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium"
              >
                <span>{data.primaryCta?.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry(
                    data.secondaryCta?.preselectedYacht || "Shipyard Refit Slot"
                  )
                }
                className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-7 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium"
              >
                <span>{data.secondaryCta?.label}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewChairman({ data }) {
  const leader = data.leader || {};
  return (
    <section
      id="chairman-vision"
      className="py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12 mb-12 border-b border-[#E5E5E5]">
          <AnimatedTitle tagline={data.tagline} title={data.title} dark={false} />
          <div className="flex items-center gap-3 px-4 py-2 bg-white border border-[#E5E5E5] text-[#202020] self-start sm:self-auto">
            <span className="text-[10px] font-sans tracking-[0.25em] uppercase font-semibold">
              {data.headerBadge?.label}
            </span>
            <span className="text-[10px] font-mono text-[#777777]">
              {data.headerBadge?.year}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 relative">
            <InteractiveCard3D className="max-w-md mx-auto rounded-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-white shadow-sm">
                <Image
                  src={leader.imageUrl}
                  alt={leader.imageAlt || leader.name || "Chairman"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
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
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#202020]" />
              <span className="font-sans text-[10.5px] tracking-[0.32em] uppercase font-semibold text-[#777777]">
                {leader.tagline}
              </span>
            </div>
            <div className="mb-4">
              <Quote className="w-9 h-9 text-[#CCCCCC] rotate-180" />
            </div>
            <blockquote className="font-sans text-xl sm:text-2xl md:text-3xl text-[#202020] font-light leading-[1.4] tracking-tight mb-8 text-justify">
              “{(leader.quote || "").replace(/^“|”$/g, "")}”
            </blockquote>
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
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewJournal({ data, articles }) {
  const shown = (articles || []).slice(0, data.maxArticles || 3);
  return (
    <section
      id="latest-news"
      className="py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              tagline={data.tagline}
              title={data.title}
              subtitle={data.subtitle}
              dark={false}
            />
          </div>
          <Link
            href={data.viewAllHref || "/news"}
            className="text-[11px] tracking-[0.24em] uppercase text-[#202020] inline-flex items-center gap-2 font-semibold pb-1.5 border-b border-[#202020]"
          >
            <span>{data.viewAllLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 xl:gap-10 items-stretch">
          {shown.map((article) => (
            <article
              key={article.id}
              className="bg-[#F4F4F2] border border-[#E5E5E5] flex flex-col justify-between h-full shadow-sm"
            >
              <div>
                <Link
                  href={`/news/${article.slug}`}
                  className="relative aspect-[16/10] w-full block overflow-hidden bg-black/5"
                >
                  {article.featuredImage?.url && (
                    <Image
                      src={article.featuredImage.url}
                      alt={article.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute top-4 left-4 text-[9px] tracking-[0.22em] uppercase font-sans px-3 py-1 bg-white text-[#202020] font-medium border border-[#E5E5E5]">
                    {article.category}
                  </span>
                </Link>
                <div className="p-7">
                  <div className="flex items-center gap-3 text-[10.5px] text-[#777777] uppercase tracking-wider mb-3 font-sans">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-[#202020]" />
                      {article.dateLabel}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="font-sans text-lg sm:text-xl text-[#202020] font-medium leading-snug mb-3 line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#777777] leading-relaxed line-clamp-3 font-light text-justify hyphens-auto">
                    {article.excerpt}
                  </p>
                </div>
              </div>
              <div className="p-7 pt-0 border-t border-[#E5E5E5] mt-4 flex items-center justify-between">
                <span className="text-[10.5px] tracking-[0.22em] uppercase text-[#202020] inline-flex items-center gap-2 font-semibold">
                  <span>{data.readArticleLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <ChevronRight className="w-4 h-4 text-[#CCCCCC]" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PreviewTestimonials({ data, items }) {
  const [idx, setIdx] = useState(0);
  const list = items || [];
  const next = useCallback(() => {
    if (list.length > 0) setIdx((p) => (p + 1) % list.length);
  }, [list.length]);
  const prev = useCallback(() => {
    if (list.length > 0) setIdx((p) => (p - 1 + list.length) % list.length);
  }, [list.length]);

  useEffect(() => {
    const ms = data.autoplayDurationMs || 5000;
    const t = setInterval(next, ms);
    return () => clearInterval(t);
  }, [next, data.autoplayDurationMs]);

  if (list.length === 0) return null;
  const current = list[idx] || list[0];
  const Icon = ICON_MAP[current.iconName] || Anchor;

  return (
    <section
      id="testimonials"
      className="py-24 sm:py-32 bg-[rgb(194,198,201)] border-b border-[#E5E5E5] text-[#202020]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              tagline={data.tagline}
              title={data.title}
              subtitle={data.subtitle}
              dark={false}
            />
          </div>
          <div className="flex items-center gap-3 self-start md:self-end">
            <div className="flex items-center gap-2 mr-3 px-3 py-1.5 bg-white border border-[#E5E5E5] text-[10px] font-mono tracking-widest text-[#202020]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
              <span className="text-[#777777]">
                0{idx + 1} / 0{list.length}
              </span>
            </div>
            <button
              type="button"
              onClick={prev}
              className="w-10 h-10 border border-[#E5E5E5] bg-white text-[#202020] hover:bg-[#202020] hover:text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="w-10 h-10 border border-[#E5E5E5] bg-white text-[#202020] hover:bg-[#202020] hover:text-white flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[360px] bg-white border border-[#E5E5E5] p-8 sm:p-12 lg:p-16 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-1">
              {[...Array(current.rating || 5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-[#202020] text-[#202020]" />
              ))}
              <span className="mx-2 text-[10px] font-mono tracking-widest text-[#777777] font-medium">
                {data.verifiedBadgeLabel}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#F4F4F2] border border-[#E5E5E5] text-xs text-[#202020]">
              <Anchor className="w-3 h-3 text-[#202020]" />
              <span className="font-medium text-[11px]">{current.vessel}</span>
            </div>
          </div>
          <blockquote className="font-sans text-lg sm:text-xl lg:text-2xl text-[#202020] font-light leading-relaxed tracking-tight mb-10 text-justify">
            “{current.message}”
          </blockquote>
          <div className="pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 border border-[#E5E5E5] bg-[#F4F4F2] flex items-center justify-center text-[#202020]">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-sans text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#202020] block">
                  {current.clientType}
                </span>
                <span className="text-xs text-[#777777]">
                  {current.vessel} · {current.location}
                </span>
              </div>
            </div>
            <div className="hidden lg:block text-right">
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#777777] block font-mono">
                {data.milestoneLabel}
              </span>
              <span className="text-xs font-sans text-[#202020] font-medium">
                {current.highlight}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewCtaVideo({ data, onOpenEnquiry }) {
  return (
    <section
      id="contact"
      className="relative py-28 sm:py-36 bg-[hsla(206,6%,77%,0.3)] overflow-hidden flex items-center justify-center text-white"
    >
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={data.posterUrl}
          className="w-full h-full object-cover"
        >
          <source src={data.videoUrl} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/65" />
      </div>
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="font-sans text-[10.5px] tracking-[0.32em] uppercase text-white/80 mb-3.5 font-medium">
            {data.tagline}
          </p>
          <h2 className="font-sans text-3xl sm:text-5xl md:text-6xl text-white font-light tracking-tight mb-5">
            {data.title}
          </h2>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-10 max-w-xl mx-auto font-light">
            {data.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="bg-white text-[#202020] hover:bg-[#F4F4F2] transition-all font-sans font-medium uppercase tracking-[0.22em] py-4 px-8 text-xs shadow-md rounded-none w-full sm:w-auto"
            >
              {data.primaryCta?.label}
            </button>
            <a
              href={data.phoneHref || "tel:+97167422222"}
              className="border border-white/80 text-white hover:bg-white hover:text-[#202020] transition-all font-sans font-medium uppercase tracking-[0.22em] py-3.5 px-8 text-xs flex items-center justify-center gap-2 rounded-none w-full sm:w-auto"
            >
              <PhoneCall className="w-4 h-4 opacity-80" />
              <span dir="ltr">{data.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomepageDraftPreview({
  sections = [],
  articles = [],
  testimonials = [],
  comfortableBoats = null,
  isHomepagePreview = false,
  pageTitle = null,
  pageSlug = null,
  backHref = "/admin/homepage",
  backLabel = "Back to Homepage Editor",
}) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [preselectedYacht, setPreselectedYacht] = useState("");

  const handleOpenEnquiry = (yachtName = "") => {
    setPreselectedYacht(yachtName);
    setEnquiryOpen(true);
  };

  return (
    <>
      {/* Admin Draft Preview Bar */}
      <div className="sticky top-0 z-[100] bg-[#141414] text-white border-b border-white/15 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-white text-[#141414] font-mono text-[10px] uppercase tracking-widest font-semibold">
            Draft Preview
          </span>
          <span className="text-white/80">
            {pageTitle
              ? `Previewing "${pageTitle}" (/${pageSlug || ""}) — ${sections.length} enabled draft section(s). Live public site is unaffected.`
              : `Showing saved draft sections (${sections.length} enabled). Live public homepage is unaffected.`}
          </span>
        </div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 border border-white/40 hover:bg-white hover:text-[#141414] px-3 py-1 text-[11px] uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>{backLabel}</span>
        </Link>
      </div>

      <div className="relative">
        <Header onOpenEnquiry={handleOpenEnquiry} />
        <main className={isHomepagePreview ? "flex-grow bg-[#000c18]" : "flex-grow"}>
          {isHomepagePreview ? (
            <LaPausaHomeExperience
              sections={sections.map((s) => ({
                ...s,
                publishedData: s.draftData || s.publishedData || null,
              }))}
              comfortableBoats={comfortableBoats}
              onOpenEnquiry={handleOpenEnquiry}
            />
          ) : (
            <>
              {pageTitle ? (
                <section className="pt-36 pb-24 bg-white text-[#202020]">
                  <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
                    <p className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#777777] mb-3 font-medium">
                      Al Shaali Marine · Draft Preview
                    </p>
                    <h1 className="font-sans text-4xl sm:text-5xl font-light text-[#202020] tracking-tight">
                      {pageTitle}
                    </h1>
                  </div>
                </section>
              ) : null}
              {sections.map((section) => {
                const data = section.draftData || {};
                switch (section.sectionType) {
                  case "ABOUT_EDITORIAL":
                    return (
                      <AboutEditorialSection
                        key={section.id}
                        sectionKey={section.sectionKey}
                        content={data}
                      />
                    );
                  case "HERO":
                    return (
                      <PreviewHero
                        key={section.id}
                        data={data}
                        onOpenEnquiry={handleOpenEnquiry}
                      />
                    );
                  case "BRAND_DIVISIONS":
                    return <PreviewBrandDivisions key={section.id} data={data} />;
                  case "ABOUT_US":
                    return <PreviewAboutUs key={section.id} data={data} />;
                  case "SHIPYARD_REFIT":
                    return (
                      <PreviewShipyardRefit
                        key={section.id}
                        data={data}
                        onOpenEnquiry={handleOpenEnquiry}
                      />
                    );
                  case "CHAIRMAN":
                    return <PreviewChairman key={section.id} data={data} />;
                  case "JOURNAL_HIGHLIGHTS":
                    return (
                      <PreviewJournal
                        key={section.id}
                        data={data}
                        articles={articles}
                      />
                    );
                  case "TESTIMONIALS":
                    return (
                      <PreviewTestimonials
                        key={section.id}
                        data={data}
                        items={testimonials}
                      />
                    );
                  case "CTA_VIDEO":
                    return (
                      <PreviewCtaVideo
                        key={section.id}
                        data={data}
                        onOpenEnquiry={handleOpenEnquiry}
                      />
                    );
                  default:
                    return null;
                }
              })}
            </>
          )}
        </main>
        <Footer onOpenEnquiry={handleOpenEnquiry} />
        <VipEnquiryModal
          isOpen={enquiryOpen}
          onClose={() => {
            setEnquiryOpen(false);
            setPreselectedYacht("");
          }}
          preselectedYacht={preselectedYacht}
        />
      </div>
    </>
  );
}
