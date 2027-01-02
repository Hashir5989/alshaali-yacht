"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { initLaPausaAnimations } from "@/lib/animations";
import LatestEventsSection from "@/components/LatestEventsSection";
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
  const { t } = useLanguage();

  const [loaderDone, setLoaderDone] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0, visible: false });

  const journeyControls = useRef(null);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [detailIdx, setDetailIdx] = useState(0);
  useEffect(() => {
    if (detailIdx === activeReelIdx) return;
    const timer = setTimeout(() => setDetailIdx(activeReelIdx), 300);
    return () => clearTimeout(timer);
  }, [activeReelIdx, detailIdx]);
  const [activeBoatIdx, setActiveBoatIdx] = useState(0);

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
      logoUrl: "/assets/brand-warrior.png",
      href: "/yachts",
    },
  ];

  const BRAND_SHOWCASE_IMAGES = {
    asmaraty: "/media/alshaali-showcase/asmaraty-arabian-sea.webp",
    glory: "/media/alshaali-showcase/hero-ain-dubai.jpg",
    warrior: "/media/yachts/calm-sea.png",
    sysc: "/media/yachts/calm-sea.png",
  };

  const BRAND_TITLES = {
    asmaraty: "Yacht Series",
    glory: "Luxury Power Boats",
    warrior: "Center Console",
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
      brandKey: matchKey,
      sublabel: b.division?.toUpperCase() || BRAND_SUBLABELS[matchKey],
      logoUrl:
        matchKey === "glory"
          ? "/assets/glory-gold-showcase.png"
          : matchKey === "warrior"
          ? "/assets/brand-warrior.png"
          : matchKey === "sysc"
          ? "/assets/brand-sysc.webp"
          : "/assets/asmaraty-showcase.png",
      showcaseImageUrl:
        matchKey === "asmaraty"
          ? BRAND_SHOWCASE_IMAGES.asmaraty
          : b.imageUrl || BRAND_SHOWCASE_IMAGES[matchKey] || "/media/yachts/calm-sea.png",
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
  const journeyVideoUrl = "/media/alshaali-showcase/second-section-yacht.mp4";
  const journeyPosterUrl = "/media/alshaali-showcase/deck-boat-rocking-poster.webp";
  const heroLocationStamp = heroData?.locationStamp || "EST. 1965 · AJMAN, UAE";
  const heroScrollCue = heroData?.scrollCueLabel || "Scroll For Experience";
  const heroTitle1 = heroData?.titleLine1 || t("hero_title_line1");
  const heroTitle2 = heroData?.titleLine2 || t("hero_title_line2");
  // Use the shorter introduction for existing installs with the original seed copy.
  const originalIntro = "A luxury yacht is thousands of decisions, sculpted over years by master shipwrights who have to trust one another. Here in UAE, every hull answers to five decades of continuous Emirati composite shipbuilding mastery.";
  const heroBody = heroData?.body?.trim() === originalIntro ? t("hero_body") : heroData?.body || t("hero_body");
  const heroBodyLines = heroBody === t("hero_body")
    ? [
      "Step aboard an Al Shaali yacht, handcrafted in Ajman",
      "for long sunny days on the Arabian Gulf and quiet",
      "evenings at anchor.",
    ]
    : [heroBody];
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

  // Initialize vanilla 60fps requestAnimationFrame scroll choreography + 360-frame canvas scrub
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
      frameCount: 360,
      detailFramePath: (n) => `/assets/frames/4k/frame_${String(n).padStart(4, "0")}.webp`,
      onFramesReady: () => setLoaderDone(true),
      specs: [
        { value: Number(String(aboutMilestoneVal).replace(/\D/g, "")) || 1965, suffix: "", label: aboutMilestoneLbl },
        { value: 60, suffix: "+", label: "Years Craft" },
        { value: 77, suffix: " FT", label: "Flagship Length" },
        { value: brandItems.length, suffix: "", label: "Marine Brands" },
        { value: 100, suffix: "%", label: "Bespoke UAE Build" },
      ],
      journeyControls,
      onReelIndexChange: setActiveReelIdx,
      onAnchorIndexChange: setActiveBoatIdx,
      anchorCount: brandItems.length,
    });
    return cleanup;
  }, [aboutMilestoneVal, aboutMilestoneLbl, brandItems.length]);

  const selectReel = (nextIdx) => {
    journeyControls.current?.select(nextIdx);
    if (nextIdx !== activeReelIdx) {
      setActiveReelIdx(nextIdx);
    }
  };

  const selectBoat = (nextIdx) => {
    journeyControls.current?.brand(nextIdx);
    if (nextIdx !== activeBoatIdx) {
      setActiveBoatIdx(nextIdx);
    }
  };

  const loopPath = (name) => "/media/alshaali-showcase/loops/" + name + ".mp4";

  // 5 Interactive Accordion Showcase Items with 2x2 Spec Grid
  const reelItems = [
    {
      title: "Welcome aboard",
      photo: {
        src: "/media/alshaali-showcase/salon-open-sea.webp",
        alt: "Yacht salon overlooking the open sea",
        width: 1536,
        height: 1024,
      },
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
      clip: loopPath("bow-navy"),
      poster: "/media/alshaali-showcase/collage-bow-navy.webp",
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
      clip: loopPath("helm"),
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
      clip: loopPath("cruise-navy"),
      eyebrow: boats[1]?.division || "Performance & Stability",
      heading: boats[1]?.name || "Dolphin 40 (Center Console)",
      copy:
        boats[1]?.description ||
        shipyardCaps[2]?.desc ||
        t("shipyard_cap3_desc"),
      image: "/media/alshaali-showcase/gallery-02.jpg",
      poster: "/media/alshaali-showcase/cruise-navy.webp",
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
    { x: -100, y: -100, video: loopPath("glory-d47-night"), poster: "glory-d47-night" },
    { x: 50, y: -100, video: loopPath("salon"), poster: "02" },
    { x: -100, y: 0, image: "/media/alshaali-showcase/salon-open-sea.webp", alt: "Yacht salon overlooking the open sea" },
    { x: 100, y: 0, video: loopPath("bow-navy"), poster: "bow-navy" },
    { x: -100, y: 100, image: "/media/alshaali-showcase/collage-cabin.webp", alt: "Yacht cabin with a double bed and a sea view" },
    { x: 50, y: 100, video: loopPath("glory-d47"), poster: "glory-d47" },
  ];

  const activeReel = reelItems[detailIdx % reelItems.length];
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
        <div className="lp-loader__inner whitespace-nowrap font-luxurySerif font-medium text-[min(8vw,62px)] leading-none tracking-[0.1em] uppercase text-white">
          Al Shaali Marine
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

      {/* ============ 1. SCROLL-SCRUBBED HERO (<canvas id="heroCanvas">) ============ */}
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
                  title: "Sunset Salon Views",
                },
                {
                  image: "/media/alshaali-showcase/hero-atlantis-royal.jpg",
                  alt: "Luxury yacht cruising past Atlantis The Royal, Dubai",
                  title: "Dubai Cruising",
                },
                {
                  image: "/media/alshaali-showcase/gallery-05.jpg",
                  alt: "AS Magellan 40 aerial deck view",
                  title: "Bespoke UAE Craft",
                  href: heroPrimaryHref,
                },
              ].map((card, idx) => (
                <div
                  key={idx}
                  className="lp-feature-card"
                >
                  <div className="relative w-full flex-1 min-h-0 rounded-[14px] overflow-hidden">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      fill
                      sizes="220px"
                      className="object-cover"
                    />
                  </div>
                  {card.href ? (
                    <a href={card.href} title={heroPrimaryLabel}>{card.title}</a>
                  ) : <p>{card.title}</p>}
                </div>
              ))}
            </div>

            <div className="lp-hero__copy">
              <h1 className="font-luxurySerif italic font-normal text-[clamp(26px,3vw,36px)] leading-[1.15] text-white mb-[18px]">
                <a href={heroPrimaryHref} title={heroPrimaryLabel}>
                  <span className="block">{heroTitle1}</span>
                  <span className="block">{heroTitle2}</span>
                </a>
              </h1>
              <p className="font-luxurySans font-light text-[clamp(14px,1.32vw,16px)] text-white leading-[1.4] text-balance max-w-[410px] ms-auto">
                {heroBodyLines.map((line, index) => (
                  <span
                    key={`${line}-${index}`}
                    className={`block lg:whitespace-nowrap ${heroBodyLines.length === 3 && index < 2
                      ? "lp-hero__body-line--justified"
                      : "text-right"
                      }`}
                  >
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>
      </div >

      {/* ============ 2, 3, 4. BLURRED QUOTE LINES -> STICKY ACCORDION -> STAGGERED MOSAIC ZOOM-OUT ============ */}
      < div ref={journeyScrollRef} className="lp-journey-scroll" >
        <section className="lp-journey">
          {/* Six tiles around the playing center video */}
          <div ref={mosaicGridRef} className="lp-mosaic-grid">
            {mosaicTiles.map(({ x, y, video, poster, image, alt }) => (
              <div key={image || video} className={y > 0 ? "lp-mosaic-tile lp-mosaic-tile--bottom" : "lp-mosaic-tile"}
                style={{ left: x + "%", top: y + "%", width: y === 0 ? "100%" : "150%" }}>
                {image ? (
                  <div className="relative h-full w-full">
                    <Image
                      src={image}
                      alt={alt}
                      fill
                      sizes={y > 0 ? "50vw" : "max(40vw, 50vh)"}
                      quality={90}
                      className={y > 0 ? "object-contain" : "object-cover"}
                    />
                  </div>
                ) : (
                  <video muted loop playsInline preload="none" src={video}
                    poster={"/media/alshaali-showcase/collage-" + poster + ".webp"} />
                )}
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
              <div className="lp-journey__scrim" />
            </div>

            {/* Section 2: Sequential Line-by-Line Italic Quote Reveal */}
            <div className="lp-journey__lines" aria-live="off">
              <p className="lp-journey__line">
                “Crafted in the Arabian Gulf since 1965.”
              </p>
              <p className="lp-journey__line">
                “Some voyages are about reaching a harbour.”
              </p>
              <p className="lp-journey__line">
                “Others are about commanding the horizon.”
              </p>
              <p className="lp-journey__line">Welcome aboard.</p>
              <p className="lp-journey__line lp-journey__brand">
                Al Shaali Marine
                <span>{heroLocationStamp}</span>
              </p>
            </div>

            {/* Section 3: Sticky Interactive 5-Item Accordion Showcase */}
            <div className="lp-reel">
              <div className="lp-reel__backdrops" aria-hidden="true">
                {reelItems.map((item, idx) => (
                  <Image key={item.title} src={item.image} alt="" fill sizes="100vw" className={idx === activeReelIdx ? "is-active" : ""} />
                ))}
              </div>
              <div className="lp-reel__content">
                <div className="lp-reel__list">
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
                          aria-expanded={isOpen}
                          onClick={() => selectReel(isOpen ? (idx + 1) % reelItems.length : idx)}
                          className="w-full py-3.5 px-5 flex items-center justify-between text-left group hover:bg-white/[0.08] transition-colors"
                        >
                          <span className="font-luxurySans font-semibold text-[clamp(14px,1.25vw,17px)] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                            {item.title}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${isOpen ? "bg-[#ffc261] scale-[1.6]" : "bg-white/[.35]"
                              }`}
                          />
                        </button>
                        <div className={`lp-reel-item__body ${isOpen ? "is-open" : ""}`}>
                          <div className="lp-reel-item__inner">
                            <div className="px-5 pb-4">
                              {item.clip ? (
                                <video muted loop playsInline preload="none" poster={item.poster || item.image} src={item.clip} />
                              ) : (
                                <Image
                                  src={item.photo?.src || item.image}
                                  alt={item.photo?.alt || item.title}
                                  width={item.photo?.width || 854}
                                  height={item.photo?.height || 480}
                                  sizes="(max-width: 900px) 90vw, 50vw"
                                  quality={item.photo ? 90 : undefined}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right Detail Panel with 2x2 Spec Grid */}
                <div className="lp-reel__detail" data-changing={activeReelIdx !== detailIdx}>
                  <div>
                    <p className="font-luxurySans text-[11px] uppercase tracking-[0.24em] text-[#ffc261] mb-[14px]">
                      {activeReel.eyebrow}
                    </p>
                    <h2 className="font-luxurySerif italic font-medium text-[clamp(20px,1.9vw,32px)] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] leading-[1.25] mb-[14px]">
                      <Link href={activeReel.href} title={activeReel.cta} className="hover:underline">{activeReel.heading}</Link>
                    </h2>
                    <p className="font-luxurySans font-normal text-[14px] text-white/[0.82] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] leading-[1.7] mb-6 max-w-[46ch]">
                      {activeReel.copy}
                    </p>

                    <div className="lp-reel__meta grid grid-cols-2 gap-x-9 gap-y-4 max-w-[46ch]">
                      {activeReel.specs.map((sp, i) => (
                        <div key={i}>
                          <span className="font-luxurySans text-[10px] font-medium uppercase tracking-[0.2em] text-white/55 block">
                            {sp.label}
                          </span>
                          <span className="font-luxurySans text-[15px] font-normal text-white mt-1 block">
                            {sp.value}
                          </span>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              </div>
            </div>

          </div>

          <div ref={mosaicCaptionRef} className="lp-mosaic-caption">
            {["A whole horizon, one vessel at a time.", "Every corner of her, considered."].map((title) => (
              <p key={title}>
                {title.split(" ").map((word, index, words) => (
                  <span key={index}>{word}{index < words.length - 1 ? " " : ""}</span>
                ))}
              </p>
            ))}
          </div>

          <div className="lp-mosaic-controls">
            <button type="button" onClick={() => journeyControls.current?.view(false)}>Full view</button>
            <button type="button" onClick={() => journeyControls.current?.view(true)}>Overview</button>
          </div>

        </section>
      </div >

      {/* ============ 5. INTERACTIVE BRAND DIVISIONS SPLIT SWITCHER ============ */}
      <div ref={anchorScrollRef} id="anchorages" className="lp-anchor-scroll">
        <section className="lp-anchor">
          <div className="lp-anchor__stage max-w-[1500px] mx-auto w-full flex flex-col lg:flex-row gap-[clamp(12px,1.4vw,22px)] lg:h-[min(80vh,720px)]">
            {/* Left Cream Info Card (#efeae1) */}
            <div className="w-full lg:w-[42%] lg:flex-[0_0_42%] rounded-[22px] bg-[#efeae1] text-[rgba(0,26,47,0.88)] relative flex flex-col justify-between p-7 sm:p-10 min-h-[380px] lg:min-h-0 overflow-hidden">
              {/* Top Centered Eyebrow & Intro */}
              <div className="text-center max-w-[440px] mx-auto pt-1 sm:pt-2">
                <p className="font-luxurySans text-[clamp(9.5px,0.7vw,12px)] font-medium uppercase tracking-[0.22em] text-[rgba(0,26,47,0.55)]">
                  {brandsData?.tagline || "Al Shaali Marine Group Divisions"}
                </p>
                <p className="font-luxurySans font-light text-[clamp(11.5px,0.85vw,14px)] text-[rgba(0,26,47,0.5)] leading-[1.6] mt-3.5">
                  {Array.isArray(brandsData?.subtitleLines) && brandsData.subtitleLines.length > 0
                    ? brandsData.subtitleLines.join(" ")
                    : "Our fleet encompasses specialized, world-class brands engineered for every maritime calling — superyachts, offshore cruisers, and tactical consoles."}
                </p>
              </div>

              {/* Center 3-Row Vertical Wheel */}
              <div className="lp-anchor__wheel">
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
                          className="font-luxurySerif font-medium uppercase text-[min(24px,5.4vw)] lg:text-[clamp(24px,2.5vw,40px)] text-[rgba(0,26,47,0.92)] whitespace-nowrap truncate max-w-full px-2"
                        >
                          {BRAND_TITLES[brand.brandKey] || brand.name}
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
                  const shown = idx <= activeBoatIdx % brandItems.length;
                  return (
                    <div
                      key={brand.id || idx}
                      data-brand={brand.brandKey}
                      className={`lp-anchor__img-layer flex flex-col items-center justify-center px-8 ${
                        shown ? "is-active" : ""
                      }`}
                    >
                      <Image
                        src={brand.showcaseImageUrl || "/media/yachts/calm-sea.png"}
                        alt={brand.name}
                        loading={brand.brandKey === "asmaraty" ? "eager" : "lazy"}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                      <div className="lp-anchor__logo-backdrop" data-brand={brand.brandKey} aria-hidden="true" />
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="relative lp-anchor__mark" data-brand={brand.brandKey}>
                          <Image
                            src={brand.logoUrl}
                            alt={brand.logoAlt || `${brand.name} brand logo`}
                            fill
                            sizes="(max-width: 1023px) min(200px, 20vh, 55vw), min(320px, 40vh)"
                            className="lp-anchor__logo object-contain"
                          />
                        </div>
                        {brand.brandKey === "sysc" && (
                          <p className="absolute top-[85%] mt-1 whitespace-nowrap font-luxurySans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.46em] text-[#082B49]">
                            {brand.sublabel}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                <div className="relative z-10 h-full flex items-end justify-end p-[clamp(16px,1.7vw,32px)] pointer-events-none">
                  {activeBrand.brandKey === "asmaraty" ? (
                    <a
                      href="https://asmaraty.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lp-anchor__info group pointer-events-auto w-[220px] min-h-[64px] rounded-[18px] bg-white/[0.14] backdrop-blur-2xl border border-white/25 text-white px-5 py-3 flex items-center justify-center shadow-2xl"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] font-medium group-hover:text-[#ffc261] transition-colors">
                        Explore {activeBrand.name}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </a>
                  ) : (
                 <div key={activeBrand.id || activeBoatIdx} className="lp-anchor__info pointer-events-auto w-[220px] min-h-[64px] rounded-[18px] bg-white/[0.14] backdrop-blur-2xl border border-white/25 text-white px-5 py-3 flex items-center justify-center shadow-2xl">
                   <Link
                     href={activeBrand.href || "/yachts"}
                     className="group inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] font-medium text-white hover:text-[#ffc261] transition-colors"
                   >
                     Explore {activeBrand.name}
                     <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                   </Link>
                  </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <LatestEventsSection />
          <section className="lp-closing bg-[#000c18] text-white overflow-hidden text-center">
            <video
              key={ctaVideo}
              autoPlay
              muted
              loop
              playsInline
              poster={ctaPoster}
              className="absolute inset-0 w-full h-full object-cover"
            >
              <source src={ctaVideo} type="video/mp4" />
            </video>
            <div className="lp-closing__scrim" />

            <div className="lp-closing__copy relative z-10">
              <p className="lp-closing__eyebrow">
                {ctaTagline}
              </p>
              <h2 className="font-luxurySerif font-medium text-[clamp(32px,4.6vw,68px)] leading-[1.1] mt-[clamp(18px,2.4vh,30px)]">
                {ctaTitle}
              </h2>
              <p className="lp-closing__text">
                {ctaSubtitle}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 mt-[clamp(24px,3.4vh,42px)]">
                <button
                  type="button"
                  onClick={() => onOpenEnquiry && onOpenEnquiry(ctaPreselected)}
                  className="lp-closing__action"
                >
                  {ctaBtn} →
                </button>
                <a
                  href={ctaPhoneHref}
                  className="lp-closing__action inline-flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span dir="ltr">{ctaPhone}</span>
                </a>
              </div>
            </div>
          </section>
        </section>
        <div id="contact" className="absolute bottom-0 h-screen pointer-events-none" />
      </div>
    </div >
  );
}
