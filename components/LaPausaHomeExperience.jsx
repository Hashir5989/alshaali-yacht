"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, ArrowUpRight, PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { initLaPausaAnimations } from "@/lib/animations";
import "@/styles/animations.css";

const FALLBACK_BOATS = [
  {
    id: "asmaraty-77",
    slug: "asmaraty-77",
    name: "Asmaraty G 77 Luxury Yacht",
    division: "Asmaraty Yachts",
    lengthLabel: "77 FT",
    badge: "Flybridge",
    description:
      "Spacious interior, generous aft cockpit, and hospitable flybridge built for effortless Arabian Gulf luxury cruising.",
    imageUrl: "/media/yachts/asmaraty-77.jpg",
    href: "/yachts/asmaraty-77",
  },
  {
    id: "as-40-w",
    slug: "as-40-w",
    name: "Dolphin 40 (Center Console)",
    division: "Al Shaali Boats",
    lengthLabel: "40 FT",
    badge: "Offshore",
    description:
      "Deep-V tactical center console engineered for exhilarating offshore speed, tournament angling, and open-water stability.",
    imageUrl: "/media/yachts/dolphin-40-w.jpg",
    href: "/yachts/as-40-w",
  },
  {
    id: "as-47-pessenger",
    slug: "as-47-pessenger",
    name: "AS 47 Passenger Cruiser",
    division: "Commercial Fleet",
    lengthLabel: "47 FT",
    badge: "Passenger",
    description:
      "Reinforced fiberglass passenger vessel crafted in Ajman for hospitality resorts, VIP marine transfers, and excursions.",
    imageUrl: "/media/yachts/as-47-passenger.jpg",
    href: "/yachts/as-47-pessenger",
  },
  {
    id: "glory-series-40",
    slug: "glory-series-40",
    name: "Glory Series 40",
    division: "Glory Power Boats",
    lengthLabel: "40 FT",
    badge: "Cruiser",
    description:
      "Featuring an elegant bow master cabin, living area with openable windows, integrated deck BBQ, and private restroom.",
    imageUrl: "/media/yachts/glory-series-40.jpg",
    href: "/yachts/glory-series-40",
  },
];

export default function LaPausaHomeExperience({
  sections = [],
  comfortableBoats = null,
  onOpenEnquiry,
}) {
  const { isAr, t } = useLanguage();

  const [loaderDone, setLoaderDone] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0, visible: false });

  const [journeyPhase, setJourneyPhase] = useState(0); // 0..2 lines, 3 reel, 4 headline, 5 mosaic
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [reelDir, setReelDir] = useState("down");
  const [activeBoatIdx, setActiveBoatIdx] = useState(0);
  const [prevBoatIdx, setPrevBoatIdx] = useState(0);
  const [mosaicView, setMosaicView] = useState("full"); // "full" | "over"

  const rootRef = useRef(null);
  const heroScrollRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const heroSpecsElRef = useRef(null);
  const heroSpecsValueRef = useRef(null);
  const heroSpecsLabelRef = useRef(null);
  const featureStripRef = useRef(null);

  const journeyScrollRef = useRef(null);
  const journeyStageRef = useRef(null);
  const journeyVideoRef = useRef(null);
  const mosaicGridRef = useRef(null);
  const mosaicCaptionRef = useRef(null);
  const anchorScrollRef = useRef(null);

  // Extract CMS sections
  const getSection = (type) =>
    sections.find((s) => s.sectionType === type)?.publishedData || null;

  const heroData = getSection("HERO");
  const brandsData = getSection("BRAND_DIVISIONS");
  const aboutData = getSection("ABOUT_US");
  const shipyardData = getSection("SHIPYARD_REFIT");
  const chairmanData = getSection("CHAIRMAN");
  const ctaData = getSection("CTA_VIDEO");

  const BRAND_DESCRIPTION_MAP = {
    asmaraty:
      "Flagship luxury superyachts crafted in Ajman from 50 to 130 feet, uniting sweeping flybridge decks, panoramic salons, and bespoke royal interiors.",
    glory:
      "Agile sport cruisers and coastal motor yachts engineered for effortless handling, sunlit social cockpits, and refined Arabian Gulf voyages.",
    warrior:
      "Deep-V tactical center consoles engineered for tournament offshore performance, stability, and confident open-water range.",
    sysc:
      "Full-service shipyard engineering, custom marine architecture, dry-dock modernization, and lifetime fleet support in Ajman, UAE.",
  };

  const DEFAULT_BRANDS = [
    {
      id: "asmaraty",
      name: t("asmaraty_title") || "Asmaraty",
      division: "Superyachts",
      badge: t("asmaraty_badge") || "Superyachts & Custom Builds",
      tagline: t("asmaraty_tagline") || "Life of Superyacht Luxury",
      description: BRAND_DESCRIPTION_MAP.asmaraty,
      logoUrl: "/assets/brand-asmaraty.png",
      href: "/asmaraty",
    },
    {
      id: "glory",
      name: t("glory_title") || "Glory",
      division: "Power Boats",
      badge: t("glory_badge") || "High-Performance Cruisers",
      tagline: t("glory_tagline") || "Power & Offshore Performance",
      description: BRAND_DESCRIPTION_MAP.glory,
      logoUrl: "/assets/brand-glory.png",
      href: "/glory",
    },
    {
      id: "warrior",
      name: t("warrior_title") || "Warrior",
      division: "Center Console",
      badge: t("warrior_badge") || "Tournament Center Consoles",
      tagline: t("warrior_tagline") || "Tactical Center Consoles",
      description: BRAND_DESCRIPTION_MAP.warrior,
      logoUrl: "/assets/brand-warrior.svg",
      href: "/yachts",
    },
  ];

  const BRAND_SHOWCASE_IMAGES = {
    asmaraty: "/media/yachts/calm-sea.png",
    glory: "/media/yachts/calm-sea.png",
    warrior: "/media/yachts/calm-sea.png",
    sysc: "/media/yachts/calm-sea.png",
  };

  const BRAND_SUBLABELS = {
    asmaraty: "YACHTS",
    glory: "POWER BOATS",
    warrior: "CENTER CONSOLE",
    sysc: "SHIPYARD & REFIT",
  };

  const brandItems = (
    Array.isArray(brandsData?.items) && brandsData.items.length > 0
      ? brandsData.items
      : DEFAULT_BRANDS
  ).map((b) => {
    const key = String(b.id || b.name || "").toLowerCase();
    const matchKey = key.includes("glory")
      ? "glory"
      : key.includes("warrior")
      ? "warrior"
      : key.includes("sysc")
      ? "sysc"
      : "asmaraty";
    return {
      ...b,
      sublabel: b.division?.toUpperCase() || BRAND_SUBLABELS[matchKey],
      logoUrl:
        matchKey === "glory"
          ? "/assets/brand-glory.svg"
          : matchKey === "warrior"
          ? "/assets/brand-warrior.svg"
          : matchKey === "sysc"
          ? "/assets/brand-sysc.webp"
          : "/assets/brand-asmaraty.svg",
      showcaseImageUrl:
        b.imageUrl ||
        BRAND_SHOWCASE_IMAGES[matchKey] ||
        "/media/yachts/calm-sea.png",
      description:
        b.description ||
        BRAND_DESCRIPTION_MAP[matchKey] ||
        b.tagline ||
        "Crafted in Ajman since 1965 with precision Arabian maritime engineering.",
      href:
        b.href && b.href !== "/#fleet"
          ? b.href
          : matchKey === "asmaraty"
          ? "/asmaraty"
          : matchKey === "glory"
          ? "/glory"
          : "/yachts",
    };
  });

  const videoUrl = heroData?.videoUrl || "/media/hero-yacht.mp4";
  const posterUrl =
    heroData?.posterUrl ||
    "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg";
  const journeyVideoUrl = "/media/alshaali-showcase/as77-clip-2.mp4";
  const journeyPosterUrl = "/media/alshaali-showcase/as77-clip-2-poster.jpg";
  const heroEyebrow = heroData?.eyebrow || "Al Shaali Marine";
  const heroLocationStamp = heroData?.locationStamp || "EST. 1965 · AJMAN, UAE";
  const heroScrollCue = heroData?.scrollCueLabel || "Scroll For Experience";
  const heroTitle1 = heroData?.titleLine1 || t("hero_title_line1");
  const heroTitle2 = heroData?.titleLine2 || t("hero_title_line2");
  const heroBody = heroData?.body || t("hero_body");
  const heroPrimaryLabel = heroData?.primaryCta?.label || t("hero_btn_fleet");
  const heroPrimaryHref = heroData?.primaryCta?.href || "#anchorages";
  const heroSecondaryLabel = heroData?.secondaryCta?.label || t("hero_btn_inquiry");
  const heroSecondaryPreselected =
    heroData?.secondaryCta?.preselectedYacht || "Flagship Consultation";

  const boats =
    Array.isArray(comfortableBoats?.boats) && comfortableBoats.boats.length > 0
      ? comfortableBoats.boats
      : FALLBACK_BOATS;

  const aboutTagline = aboutData?.tagline || t("about_tagline");
  const aboutTitle = aboutData?.title || t("about_title");
  const aboutParagraphs =
    Array.isArray(aboutData?.paragraphs) && aboutData.paragraphs.length > 0
      ? aboutData.paragraphs
      : [t("about_p1"), t("about_p2")];
  const aboutImage =
    aboutData?.featureImageUrl || "/media/yachts/about-crafting-mastery.jpg";
  const aboutMilestoneVal =
    aboutData?.milestoneBadge?.value || aboutData?.milestoneValue || "1965";
  const aboutMilestoneLbl =
    aboutData?.milestoneBadge?.label ||
    aboutData?.milestoneLabel ||
    t("about_established");
  const aboutInscriptionSub =
    aboutData?.inscriptionBox?.subtitle || "Lloyd's Registered";
  const aboutInscriptionStat =
    aboutData?.inscriptionBox?.statBadge || "Ajman, UAE";
  const aboutCtaLabel = aboutData?.cta?.label || t("about_btn");
  const aboutCtaHref = aboutData?.cta?.href || "/about";

  const shipyardCaps =
    Array.isArray(shipyardData?.capabilities) && shipyardData.capabilities.length > 0
      ? shipyardData.capabilities
      : [
        { title: t("shipyard_cap1_title"), desc: t("shipyard_cap1_desc") },
        { title: t("shipyard_cap2_title"), desc: t("shipyard_cap2_desc") },
        { title: t("shipyard_cap3_title"), desc: t("shipyard_cap3_desc") },
      ];
  const shipyardImgs =
    Array.isArray(shipyardData?.galleryImages) && shipyardData.galleryImages.length >= 2
      ? shipyardData.galleryImages
      : [
        {
          imageUrl: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
          alt: "Shipyard Refit",
        },
        {
          imageUrl: "/media/yachts/5th-element-105-m-superyacht-design.jpg",
          alt: "New Build Superyacht",
        },
      ];
  const shipyardPrimaryLabel =
    shipyardData?.primaryCta?.label || "Explore New Build";
  const shipyardPrimaryHref = shipyardData?.primaryCta?.href || "/new-build";
  const shipyardSecondaryLabel =
    shipyardData?.secondaryCta?.label || "Explore Refit";
  const shipyardSecondaryHref = shipyardData?.secondaryCta?.href || "/refit";

  const chairName = chairmanData?.leader?.name || t("abdullah_name");
  const chairRole = chairmanData?.leader?.role || t("abdullah_role");
  const chairQuote = chairmanData?.leader?.quote || t("abdullah_quote");
  const chairBio = chairmanData?.leader?.bio || t("abdullah_bio");
  const chairImg =
    chairmanData?.leader?.imageUrl || "/assets/abdullah-al-shaali.webp";
  const chairYear = chairmanData?.headerBadge?.year || "1965";
  const chairBadgeLabel =
    chairmanData?.headerBadge?.label || "Founder & Chairman";

  const ctaTagline = ctaData?.tagline || t("cta_tagline");
  const ctaTitle = ctaData?.title || t("cta_title");
  const ctaSubtitle = ctaData?.subtitle || t("cta_subtitle");
  const ctaBtn = ctaData?.primaryCta?.label || t("cta_btn_consult");
  const ctaPreselected =
    ctaData?.primaryCta?.preselectedYacht || "Private Yacht Consultation";
  const ctaPhone = ctaData?.phoneDisplay || "+971 6 742 2222";
  const ctaPhoneHref = ctaData?.phoneHref || "tel:+97167422222";
  const ctaVideo = ctaData?.videoUrl || "/media/hero-yacht.mp4";
  const ctaPoster = ctaData?.posterUrl || "/media/yachts/calm-sea.png";

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 30) setHasScrolled(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Initialize vanilla 60fps requestAnimationFrame scroll choreography + 180-frame canvas scrub
  useEffect(() => {
    const cleanup = initLaPausaAnimations({
      root: rootRef.current,
      heroScrollEl: heroScrollRef.current,
      heroCanvasEl: heroCanvasRef.current,
      heroSpecsEl: heroSpecsElRef.current,
      heroSpecsValueEl: heroSpecsValueRef.current,
      heroSpecsLabelEl: heroSpecsLabelRef.current,
      featureStripEl: featureStripRef.current,
      journeyScrollEl: journeyScrollRef.current,
      journeyStageEl: journeyStageRef.current,
      journeyVideoEl: journeyVideoRef.current,
      mosaicGridEl: mosaicGridRef.current,
      mosaicCaptionEl: mosaicCaptionRef.current,
      anchorScrollEl: anchorScrollRef.current,
      frameCount: 226,
      framePath: (n) => `/assets/frames/frame_${String(n).padStart(4, "0")}.webp`,
      onFramesProgress: (pct) => setLoadPct(pct),
      onFramesReady: () => setLoaderDone(true),
      specs: [
        { value: Number(String(aboutMilestoneVal).replace(/\D/g, "")) || 1965, suffix: "", label: aboutMilestoneLbl },
        { value: 60, suffix: "+", label: "Years Craft" },
        { value: 77, suffix: " FT", label: "Flagship Length" },
        { value: 100, suffix: "%", label: "Bespoke UAE Build" },
      ],
      onJourneyPhaseChange: setJourneyPhase,
      onReelIndexChange: (nextIdx) => {
        setActiveReelIdx((prev) => {
          if (nextIdx !== prev) {
            setReelDir(nextIdx > prev ? "down" : "up");
          }
          return nextIdx;
        });
      },
      onAnchorIndexChange: (nextIdx) => {
        setActiveBoatIdx((prev) => {
          if (prev !== nextIdx) setPrevBoatIdx(prev);
          return nextIdx;
        });
      },
      anchorCount: brandItems.length,
    });
    return cleanup;
  }, [aboutMilestoneVal, aboutMilestoneLbl, brandItems.length]);

  const selectReel = (nextIdx) => {
    if (nextIdx !== activeReelIdx) {
      setReelDir(nextIdx > activeReelIdx ? "down" : "up");
      setActiveReelIdx(nextIdx);
    }
  };

  const selectBoat = (nextIdx) => {
    if (nextIdx !== activeBoatIdx) {
      setPrevBoatIdx(activeBoatIdx);
      setActiveBoatIdx(nextIdx);
    }
  };

  // 5 Interactive Accordion Showcase Items with 2x2 Spec Grid
  const reelItems = [
    {
      title: "Welcome aboard",
      eyebrow: `${aboutMilestoneVal} · ${aboutTagline}`,
      heading: aboutTitle,
      copy: aboutParagraphs[0],
      image: "/media/alshaali-showcase/gallery-05.jpg",
      specs: [
        { label: "Heritage", value: `Since ${aboutMilestoneVal}` },
        { label: "Shipyard", value: aboutInscriptionStat },
        { label: "Flagship", value: boats[0]?.lengthLabel || "77 FT" },
        { label: "Standard", value: aboutInscriptionSub },
      ],
      href: aboutCtaHref,
      cta: aboutCtaLabel,
    },
    {
      title: "Custom New Build",
      eyebrow: shipyardData?.tagline || "Shipyard Engineering",
      heading: shipyardCaps[0]?.title || shipyardData?.title || "Custom New Build",
      copy: shipyardCaps[0]?.desc || shipyardData?.subtitle || t("shipyard_cap1_desc"),
      image: "/media/alshaali-showcase/gallery-03.jpg",
      specs: [
        { label: "Hull", value: "Deep-V GRP" },
        { label: "Build", value: "Custom Superyacht" },
        { label: "Shipyard", value: "Ajman, UAE" },
        { label: "Trials", value: "Arabian Gulf" },
      ],
      href: shipyardPrimaryHref,
      cta: shipyardPrimaryLabel,
    },
    {
      title: "Precision Helm & Refit",
      eyebrow: shipyardData?.featureTitle || "Refit & Restoration",
      heading: shipyardCaps[1]?.title || "Dry Dock Modernization",
      copy:
        shipyardCaps[1]?.desc ||
        shipyardData?.featureDescription ||
        t("shipyard_cap2_desc"),
      image: "/media/alshaali-showcase/gallery-09.jpg",
      specs: [
        { label: "Dry Dock", value: "Full Haul-Out" },
        { label: "Interiors", value: "Tailored Wood" },
        { label: "Systems", value: "2026 Avionics" },
        { label: "Support", value: "24/7 Care" },
      ],
      href: "/refit",
      cta: shipyardSecondaryLabel,
    },
    {
      title: "Offshore & Twilight Cruising",
      eyebrow: boats[1]?.division || "Performance & Stability",
      heading: boats[1]?.name || "Dolphin 40 (Center Console)",
      copy:
        boats[1]?.description ||
        shipyardCaps[2]?.desc ||
        t("shipyard_cap3_desc"),
      image: "/media/alshaali-showcase/gallery-02.jpg",
      specs: [
        { label: "Length", value: boats[1]?.lengthLabel || "40 FT" },
        { label: "Category", value: boats[1]?.badge || "Offshore" },
        { label: "Hull", value: "Deep-V" },
        { label: "Trials", value: "Arabian Gulf" },
      ],
      href: boats[1]?.href || "/yachts",
      cta: "View Vessel",
    },
    {
      title: "Leadership & Vision",
      eyebrow: chairRole,
      heading: chairName,
      copy: `“${chairQuote.replace(/^“|”$/g, "")}” — ${chairBio}`,
      image: chairImg,
      specs: [
        { label: "Role", value: chairBadgeLabel },
        { label: "Founded", value: chairYear },
        { label: "Headquarters", value: "Ajman, UAE" },
        { label: "Legacy", value: "60+ Years" },
      ],
      href: "/about",
      cta: "Read Our Story",
    },
  ];

  const mosaicTiles = [
    "/media/alshaali-showcase/collage-01.webp",
    "/media/alshaali-showcase/collage-02.webp",
    "/media/alshaali-showcase/collage-03.webp",
    "/media/alshaali-showcase/collage-04.webp",
    "/media/alshaali-showcase/collage-05.webp",
    "/media/alshaali-showcase/collage-06.webp",
    "/media/alshaali-showcase/collage-07.webp",
    "/media/alshaali-showcase/collage-08.webp",
  ];

  const activeReel = reelItems[activeReelIdx % reelItems.length];
  const activeBrand = brandItems[activeBoatIdx % brandItems.length] || brandItems[0];

  return (
    <div
      ref={rootRef}
      onMouseMove={(e) => {
        if (!hasScrolled) {
          setPointer({ x: e.clientX, y: e.clientY, visible: true });
        }
      }}
      onMouseLeave={() => setPointer((p) => ({ ...p, visible: false }))}
      className="lp-experience"
    >
      {/* Loading Curtain (#loader) */}
      <div id="loader" className={`lp-loader ${loaderDone ? "is-done" : ""}`} aria-hidden="true">
        <div className="w-full max-w-xs text-center">
          <p className="font-luxurySerif text-2xl sm:text-3xl tracking-[0.14em] uppercase text-white">
            {heroEyebrow}
          </p>
          <p className="font-luxurySans text-[10px] tracking-[0.28em] uppercase text-[#e8af69] mt-1">
            {heroLocationStamp}
          </p>
          <div className="lp-loader__track">
            <span className="lp-loader__fill" style={{ width: `${loadPct}%` }} />
          </div>
          <p className="font-luxurySans text-[11px] tracking-[0.22em] text-white/60">
            {loadPct}%
          </p>
        </div>
      </div>

      {/* Floating Cursor Hint */}
      <p
        aria-hidden="true"
        style={{
          transform: `translate3d(${pointer.x + 16}px, ${pointer.y + 16}px, 0)`,
        }}
        className={`lp-cursor-hint hidden lg:inline-flex ${!hasScrolled && pointer.visible ? "is-visible" : ""
          }`}
      >
        <span className="lp-cursor-hint__dot" />
        <span>{heroScrollCue}</span>
      </p>

      {/* ============ 1. SCROLL-SCRUBBED 400vh HERO (<canvas id="heroCanvas">) ============ */}
      <div ref={heroScrollRef} className="lp-hero-scroll">
        <section className="lp-hero">
          <div className="lp-hero__bg" style={{ backgroundImage: "url('/assets/frames/frame_0001.webp')" }}>
            <canvas id="heroCanvas" ref={heroCanvasRef} className="lp-hero__canvas" />
            <div className="lp-hero__scrim" />
          </div>

          {/* Centered Animated Spec Counter */}
          <div ref={heroSpecsElRef} className="lp-hero__specs">
            <p ref={heroSpecsValueRef} className="lp-hero__specs-value">
              1965
            </p>
            <div className="lp-hero__specs-rule" />
            <p ref={heroSpecsLabelRef} className="lp-hero__specs-label">
              {aboutMilestoneLbl}
            </p>
          </div>

          {/* Bottom 3 Glassmorphic Feature Cards + Editorial Headline */}
          <div className="lp-hero__bottom">
            <div ref={featureStripRef} className="lp-feature-strip">
              {[
                {
                  image: "/media/alshaali-showcase/hero-ain-dubai.jpg",
                  alt: "Panoramic yacht salon view of Ain Dubai at sunset",
                  eyebrow: "Panoramic Interiors",
                  title: "Sunset Salon Views",
                  desc: "Framed ocean horizons from bespoke Al Shaali Marine lounges.",
                },
                {
                  image: "/media/alshaali-showcase/hero-atlantis-royal.jpg",
                  alt: "Luxury yacht cruising past Atlantis The Royal, Dubai",
                  eyebrow: "Dubai & UAE",
                  title: "Arabian Gulf Cruising",
                  desc: "Effortless coastal passages past iconic Dubai landmarks.",
                },
                {
                  image: "/media/alshaali-showcase/gallery-05.jpg",
                  alt: "AS Magellan 40 aerial deck view",
                  eyebrow: "Since 1965 · Ajman",
                  title: "Bespoke UAE Craft",
                  desc: "Handbuilt luxury yachts, offshore consoles, and custom refits.",
                },
              ].map((card, idx) => (
                <div
                  key={idx}
                  className="lp-feature-card cursor-default select-none"
                >
                  <div className="relative w-full h-24 rounded-[14px] overflow-hidden">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      fill
                      sizes="220px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="lp-feature-card__label font-luxurySans text-[10px] uppercase tracking-[0.18em] font-medium">
                      {card.eyebrow}
                    </p>
                    <p className="font-luxurySans text-[13px] font-normal text-white leading-tight mt-0.5">
                      {card.title}
                    </p>
                    <p className="font-luxurySans font-light text-[10.5px] text-white/90 leading-[1.35] mt-1 line-clamp-2">
                      {card.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lp-hero__copy lg:text-right">
              <h1 className="font-luxurySerif italic font-medium text-[28px] sm:text-[34px] xl:text-[40px] leading-[1.15] text-white mb-[18px]">
                <span className="block">{heroTitle1}</span>
                <span className="block">{heroTitle2}</span>
              </h1>
              <p className="font-luxurySans font-normal text-[15px] sm:text-[18px] xl:text-[20px] text-white leading-[1.5] max-w-[490px] lg:ms-auto mb-5">
                {heroBody}
              </p>
              <a
                href={heroPrimaryHref}
                className="inline-flex items-center gap-2 px-[34px] py-[13px] rounded-full bg-white text-[rgba(0,26,47,0.88)] hover:opacity-90 text-[15px] font-medium transition-all"
              >
                <span>{heroPrimaryLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      </div >

      {/* ============ 2, 3, 4. BLURRED QUOTE LINES -> STICKY ACCORDION -> 3x3 MOSAIC ZOOM-OUT ============ */}
      < div ref={journeyScrollRef} className="lp-journey-scroll" >
        <section className="lp-journey">
          {/* Surrounding 3x3 Mosaic Grid */}
          <div ref={mosaicGridRef} className="lp-mosaic-grid">
            {mosaicTiles.slice(0, 4).map((src, i) => (
              <div key={i} className="lp-mosaic-tile">
                <Image src={src} alt="" fill sizes="33vw" className="object-cover" />
              </div>
            ))}
            <div />
            {mosaicTiles.slice(4, 8).map((src, i) => (
              <div key={`b-${i}`} className="lp-mosaic-tile">
                <Image src={src} alt="" fill sizes="33vw" className="object-cover" />
              </div>
            ))}
          </div>

          {/* Scaling Center Stage */}
          <div ref={journeyStageRef} className="lp-journey-stage">
            <div className="lp-journey__video-wrap">
              <video
                ref={journeyVideoRef}
                autoPlay
                muted
                loop
                playsInline
                poster={journeyPosterUrl}
                className="lp-journey__video"
              >
                <source src={journeyVideoUrl} type="video/mp4" />
              </video>
              <div className={`lp-journey__scrim ${journeyPhase === 3 ? "is-glassy" : ""}`} />
            </div>

            {/* Section 2: Sequential Line-by-Line Italic Quote Reveal */}
            {journeyPhase < 3 && (
              <div className="lp-journey__lines w-full h-40">
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)] ${journeyPhase === 0 ? "is-active" : ""}`}>
                  “Crafted in the Arabian Gulf since 1965.”
                </p>
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)] ${journeyPhase === 1 ? "is-active" : ""}`}>
                  “Some voyages are about reaching a harbour.”
                </p>
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)] ${journeyPhase === 2 ? "is-active" : ""}`}>
                  “Others are about commanding the horizon.”
                </p>
              </div>
            )}

            {/* Section 3: Sticky Interactive 5-Item Accordion Showcase */}
            <div className={`lp-reel ${journeyPhase === 3 ? "is-active" : ""}`}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-5 rounded-[18px] bg-white/[0.10] backdrop-blur-[22px] border border-white/[0.24] overflow-hidden shadow-2xl">
                  {reelItems.map((item, idx) => {
                    const isOpen = idx === activeReelIdx;
                    const isLast = idx === reelItems.length - 1;
                    return (
                      <div
                        key={idx}
                        className={!isLast ? "border-b border-white/[0.15]" : ""}
                      >
                        <button
                          type="button"
                          onClick={() => selectReel(idx)}
                          className="w-full py-3.5 px-5 flex items-center justify-between text-left group hover:bg-white/[0.08] transition-colors"
                        >
                          <span className="font-luxurySans font-semibold text-[14px] sm:text-[17px] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                            {item.title}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${isOpen ? "bg-white scale-[1.6]" : "bg-white/50"
                              }`}
                          />
                        </button>
                        <div className={`lp-reel-item__body ${isOpen ? "is-open" : ""}`}>
                          <div className="lp-reel-item__inner">
                            <div className="px-5 pb-4">
                              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/20">
                                <Image
                                  src={item.image}
                                  alt={item.title}
                                  fill
                                  sizes="400px"
                                  className="object-cover"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right Detail Panel with 2x2 Spec Grid */}
                <div className="lg:col-span-7 overflow-hidden rounded-[18px] bg-white/[0.10] backdrop-blur-[22px] border border-white/[0.24] p-7 sm:p-10 shadow-2xl">
                  <div
                    key={`${activeReelIdx}-${reelDir}`}
                    className={
                      reelDir === "up"
                        ? "lp-reel-panel--up"
                        : "lp-reel-panel--down"
                    }
                  >
                    <p className="font-luxurySans text-[11px] font-semibold uppercase tracking-[0.24em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] mb-[14px]">
                      {activeReel.eyebrow}
                    </p>
                    <h2 className="font-luxurySerif italic font-medium text-[26px] sm:text-[34px] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] leading-[1.25] mb-[14px]">
                      {activeReel.heading}
                    </h2>
                    <p className="font-luxurySans font-normal text-[14px] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] leading-[1.7] mb-6 max-w-[46ch]">
                      {activeReel.copy}
                    </p>

                    <div className="grid grid-cols-2 gap-x-9 gap-y-4 border-y border-white/25 py-5 mb-7 max-w-[46ch]">
                      {activeReel.specs.map((sp, i) => (
                        <div key={i}>
                          <span className="font-luxurySans text-[10px] font-medium uppercase tracking-[0.2em] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] block">
                            {sp.label}
                          </span>
                          <span className="font-luxurySans text-[15px] font-semibold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] mt-1 block">
                            {sp.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href={activeReel.href}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-[#000c18] text-[13px] font-semibold hover:bg-[#e8af69] transition-colors shadow-lg"
                    >
                      <span>{activeReel.cta}</span>
                      <ArrowRight className={`w-3.5 h-3.5 ${isAr ? "rotate-180" : ""}`} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 4: Blur-to-Focus Headline + Full view / Overview Toggle */}
            {journeyPhase === 4 && (
              <div className="relative z-20 text-center max-w-3xl mx-auto">
                <p className="font-luxurySerif italic text-3xl sm:text-5xl text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)] mb-6">
                  Every corner of her, considered.
                </p>
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25">
                  <button
                    type="button"
                    onClick={() => setMosaicView("full")}
                    className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors ${mosaicView === "full" ? "bg-white text-[#000c18] font-semibold" : "text-white"
                      }`}
                  >
                    Full view
                  </button>
                  <button
                    type="button"
                    onClick={() => setMosaicView("over")}
                    className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors ${mosaicView === "over" ? "bg-white text-[#000c18] font-semibold" : "text-white"
                      }`}
                  >
                    Overview
                  </button>
                </div>
              </div>
            )}
          </div>

          <div ref={mosaicCaptionRef} className="lp-mosaic-caption px-6">
            <p className="font-luxurySerif italic text-3xl sm:text-5xl text-white drop-shadow-lg">
              A whole horizon, one vessel at a time.
            </p>
          </div>
        </section>
      </div >

      {/* ============ 5. INTERACTIVE BRAND DIVISIONS SPLIT SWITCHER ============ */}
      <div ref={anchorScrollRef} id="anchorages" className="lp-anchor-scroll">
        <section className="lp-anchor">
          <div className="max-w-[1500px] mx-auto w-full flex flex-col lg:flex-row gap-[clamp(12px,1.4vw,22px)] lg:h-[min(80vh,720px)]">
            {/* Left Cream Info Card (#efeae1) */}
            <div className="w-full lg:w-[42%] lg:flex-[0_0_42%] rounded-[22px] bg-[#efeae1] text-[rgba(0,26,47,0.88)] relative flex flex-col justify-between p-7 sm:p-10 min-h-[380px] lg:min-h-0 overflow-hidden">
              {/* Top Centered Eyebrow & Intro */}
              <div className="text-center max-w-[440px] mx-auto pt-1 sm:pt-2">
                <p className="font-luxurySans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-[rgba(0,26,47,0.55)]">
                  {brandsData?.tagline || "Al Shaali Marine Group Divisions"}
                </p>
                <p className="font-luxurySans font-light text-[12px] sm:text-[13.5px] text-[rgba(0,26,47,0.55)] leading-[1.6] mt-3.5">
                  {Array.isArray(brandsData?.subtitleLines) && brandsData.subtitleLines.length > 0
                    ? brandsData.subtitleLines.join(" ")
                    : "Our fleet encompasses specialized, world-class brands engineered for every maritime calling — superyachts, offshore cruisers, and tactical consoles."}
                </p>
              </div>

              {/* Center 3-Row Vertical Wheel */}
              <div className="lp-anchor__wheel my-6 lg:my-0">
                <ul
                  className="lp-anchor__names"
                  style={{
                    transform: `translateY(calc(${1 - (activeBoatIdx % brandItems.length)} * var(--anchor-row)))`,
                  }}
                >
                  {brandItems.map((brand, idx) => {
                    const activeIdx = activeBoatIdx % brandItems.length;
                    const isActive = idx === activeIdx;
                    const isNear = Math.abs(idx - activeIdx) === 1;
                    return (
                      <li
                        key={brand.id || idx}
                        className="lp-anchor__name text-center"
                        style={{
                          opacity: isActive ? 1 : isNear ? 0.22 : 0,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => selectBoat(idx)}
                          className="font-luxurySerif font-medium text-[24px] sm:text-[36px] text-[rgba(0,26,47,0.92)] whitespace-nowrap truncate max-w-full px-2"
                        >
                          {brand.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Bottom Flat Uppercase Tabs */}
              <div className="flex items-center justify-between gap-2 pt-2">
                {brandItems.map((brand, idx) => {
                  const isActive = idx === activeBoatIdx % brandItems.length;
                  return (
                    <button
                      key={brand.id || idx}
                      type="button"
                      onClick={() => selectBoat(idx)}
                      className={`font-luxurySans text-[9px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-opacity duration-300 ${isActive
                        ? "text-[rgba(0,26,47,0.9)] opacity-100"
                        : "text-[rgba(0,26,47,0.88)] opacity-40 hover:opacity-75"
                        }`}
                    >
                      {brand.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Full-Height Black Brand Logo + Luminous Ocean Visual + Glassy Box */}
            <div className="w-full lg:flex-1 h-[440px] lg:h-full">
              <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-[#001a2f]">
                {brandItems.map((brand, idx) => {
                  const isActive = idx === activeBoatIdx % brandItems.length;
                  const isPrev = idx === prevBoatIdx % brandItems.length && !isActive;
                  return (
                    <div
                      key={brand.id || idx}
                      className={`lp-anchor__img-layer flex flex-col items-center justify-center pb-44 sm:pb-52 px-8 ${
                        isActive ? "is-active" : isPrev ? "is-prev" : ""
                      }`}
                    >
                      <Image
                        src={brand.showcaseImageUrl || "/media/yachts/calm-sea.png"}
                        alt={brand.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                      {/* Luminous upper mist for razor-sharp black logos transitioning into deep ocean below */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(248, 246, 242, 0.92) 0%, rgba(242, 238, 231, 0.72) 44%, rgba(0, 26, 47, 0.18) 72%, rgba(0, 12, 24, 0.48) 100%)",
                        }}
                      />

                      {/* Crisp Monochrome Black Brand Emblem + Spaced Subtitle (matching PDF right panel) */}
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="relative w-56 sm:w-80 h-28 sm:h-40">
                          <Image
                            src={brand.logoUrl || "/assets/brand-asmaraty.svg"}
                            alt={brand.logoAlt || `${brand.name} brand logo`}
                            fill
                            sizes="(max-width: 640px) 224px, 320px"
                            className="object-contain brightness-0"
                          />
                        </div>
                        <p className="font-luxurySans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.46em] text-[#111111] mt-3">
                          {brand.sublabel}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {/* Translucent Frosted-Glass Bottom-Right Box (Exact Screenshot Style) */}
                <div className="relative z-10 h-full flex items-end justify-end p-5 sm:p-7 pointer-events-none">
                  <div className="pointer-events-auto w-full max-w-[380px] min-h-[186px] rounded-[18px] bg-white/[0.14] backdrop-blur-2xl border border-white/25 text-white p-5 sm:p-6 flex flex-col justify-between shadow-2xl">
                    <div className="flex items-center justify-between gap-4">
                      <Anchor className="w-5 h-5 text-white/95 flex-shrink-0" />
                      <span className="font-luxurySans text-[10px] uppercase tracking-[0.2em] text-white/85">
                        {activeBrand.badge || activeBrand.division}
                      </span>
                    </div>
                    <div className="mt-5">
                      <p className="font-luxurySans font-light text-[13px] sm:text-[13.5px] text-white/95 leading-[1.55]">
                        {activeBrand.description}
                      </p>
                      <Link
                        href={activeBrand.href || "/yachts"}
                        className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] font-medium text-white hover:text-[#ffc261] mt-3 transition-colors"
                      >
                        <span>Explore {activeBrand.name}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ============ 6. AERIAL CLOSING CTA ============ */}
      < section id="contact" className="relative py-28 lg:py-36 bg-[#000c18] text-white overflow-hidden text-center" >
        <video
          key={ctaVideo}
          autoPlay
          muted
          loop
          playsInline
          poster={ctaPoster}
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        >
          <source src={ctaVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#000c18]/65" />

        <div className="relative z-10 max-w-2xl mx-auto px-6" data-observe>
          <p className="font-luxurySans text-[11px] uppercase tracking-[0.26em] text-[#e8af69] mb-3">
            {ctaTagline}
          </p>
          <h2 className="font-luxurySerif text-4xl sm:text-6xl font-normal mb-5">
            {ctaTitle}
          </h2>
          <p className="font-luxurySans text-sm sm:text-base text-white/80 mb-10">
            {ctaSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenEnquiry && onOpenEnquiry(ctaPreselected)}
              className="px-8 py-4 rounded-full bg-white text-[#001a2f] hover:bg-[#e8af69] hover:text-[#000c18] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              {ctaBtn} →
            </button>
            <a
              href={ctaPhoneHref}
              className="px-8 py-4 rounded-full border border-white/40 hover:border-[#e8af69] text-white text-xs font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span dir="ltr">{ctaPhone}</span>
            </a>
          </div>
        </div>
      </section >
    </div >
  );
}
