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
  const aboutData = getSection("ABOUT_US");
  const shipyardData = getSection("SHIPYARD_REFIT");
  const chairmanData = getSection("CHAIRMAN");
  const ctaData = getSection("CTA_VIDEO");

  const videoUrl = heroData?.videoUrl || "/media/hero-yacht.mp4";
  const posterUrl =
    heroData?.posterUrl ||
    "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg";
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
      frameCount: 180,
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
      anchorCount: boats.length,
    });
    return cleanup;
  }, [aboutMilestoneVal, aboutMilestoneLbl, boats.length]);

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
      image: aboutImage,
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
      image:
        shipyardImgs[1]?.imageUrl ||
        shipyardImgs[0]?.imageUrl ||
        "/media/yachts/5th-element-105-m-superyacht-design.jpg",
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
      title: "Shipyard Refit & Dry Dock",
      eyebrow: shipyardData?.featureTitle || "Refit & Restoration",
      heading: shipyardCaps[1]?.title || "Dry Dock Modernization",
      copy:
        shipyardCaps[1]?.desc ||
        shipyardData?.featureDescription ||
        t("shipyard_cap2_desc"),
      image:
        shipyardImgs[0]?.imageUrl ||
        "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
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
      title: "Offshore & Tactical Craft",
      eyebrow: boats[1]?.division || "Performance & Stability",
      heading: boats[1]?.name || "Dolphin 40 (Center Console)",
      copy:
        boats[1]?.description ||
        shipyardCaps[2]?.desc ||
        t("shipyard_cap3_desc"),
      image: boats[1]?.imageUrl || "/media/yachts/dolphin-40-w.jpg",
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
    boats[0]?.imageUrl || "/media/yachts/asmaraty-77.jpg",
    shipyardImgs[0]?.imageUrl || "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
    boats[1]?.imageUrl || "/media/yachts/dolphin-40-w.jpg",
    shipyardImgs[1]?.imageUrl || "/media/yachts/5th-element-105-m-superyacht-design.jpg",
    boats[2]?.imageUrl || "/media/yachts/as-47-passenger.jpg",
    boats[3]?.imageUrl || "/media/yachts/glory-series-40.jpg",
    aboutImage,
    chairImg,
  ];

  const activeReel = reelItems[activeReelIdx % reelItems.length];
  const activeBoat = boats[activeBoatIdx % boats.length];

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
        className={`lp-cursor-hint hidden lg:inline-flex ${
          !hasScrolled && pointer.visible ? "is-visible" : ""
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
              {boats.slice(0, 2).map((boat, idx) => (
                <Link
                  key={boat.id || idx}
                  href={boat.href || `/yachts/${boat.slug}`}
                  className="lp-feature-card"
                >
                  <div className="relative w-full h-24 rounded-lg overflow-hidden">
                    <Image
                      src={boat.imageUrl || "/media/yachts/asmaraty-77.jpg"}
                      alt={boat.name}
                      fill
                      sizes="220px"
                      className="object-cover"
                    />
                  </div>
                  <p className="font-luxurySans text-xs text-white/90 line-clamp-2 leading-snug">
                    {boat.name} · {boat.lengthLabel}
                  </p>
                </Link>
              ))}

              <button
                type="button"
                onClick={() => onOpenEnquiry && onOpenEnquiry(heroSecondaryPreselected)}
                className="lp-feature-card text-left"
              >
                <div className="relative w-full h-24 rounded-lg overflow-hidden">
                  <Image
                    src={
                      shipyardImgs[1]?.imageUrl ||
                      shipyardImgs[0]?.imageUrl ||
                      "/media/yachts/5th-element-105-m-superyacht-design.jpg"
                    }
                    alt="Custom New Build & Commissions"
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#e8af69] font-semibold">
                    {heroSecondaryLabel}
                  </p>
                  <p className="font-luxurySerif text-base text-white leading-tight mt-0.5">
                    Commission Your Yacht
                  </p>
                </div>
              </button>
            </div>

            <div className="lg:text-right">
              <h1 className="font-luxurySerif text-4xl sm:text-5xl xl:text-[58px] font-normal leading-[1.06] text-white mb-4">
                <span className="block">{heroTitle1}</span>
                <span className="block italic text-[#e8af69]">{heroTitle2}</span>
              </h1>
              <p className="font-luxurySans text-xs sm:text-sm text-white/80 leading-relaxed max-w-md lg:ms-auto mb-5">
                {heroBody}
              </p>
              <a
                href={heroPrimaryHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#001a2f] hover:bg-[#e8af69] hover:text-[#000c18] text-xs font-medium tracking-[0.16em] uppercase transition-colors"
              >
                <span>{heroPrimaryLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* ============ 2, 3, 4. BLURRED QUOTE LINES -> STICKY ACCORDION -> 3x3 MOSAIC ZOOM-OUT ============ */}
      <div ref={journeyScrollRef} className="lp-journey-scroll">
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
                poster={posterUrl}
                className="lp-journey__video"
              >
                <source src={videoUrl} type="video/mp4" />
              </video>
              <div className="lp-journey__scrim" />
            </div>

            {/* Section 2: Sequential Line-by-Line Italic Quote Reveal */}
            {journeyPhase < 3 && (
              <div className="lp-journey__lines w-full h-40">
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-white ${journeyPhase === 0 ? "is-active" : ""}`}>
                  “Crafted in the Arabian Gulf since 1965.”
                </p>
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-white ${journeyPhase === 1 ? "is-active" : ""}`}>
                  “Some voyages are about reaching a harbour.”
                </p>
                <p className={`lp-journey__line font-luxurySerif italic text-3xl sm:text-5xl text-[#e8af69] ${journeyPhase === 2 ? "is-active" : ""}`}>
                  “Others are about commanding the horizon.”
                </p>
              </div>
            )}

            {/* Section 3: Sticky Interactive 5-Item Accordion Showcase */}
            <div className={`lp-reel ${journeyPhase === 3 ? "is-active" : ""}`}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-5 rounded-2xl bg-white/[0.08] backdrop-blur-2xl border border-white/15 px-6 py-2 shadow-2xl">
                  {reelItems.map((item, idx) => {
                    const isOpen = idx === activeReelIdx;
                    const isLast = idx === reelItems.length - 1;
                    return (
                      <div
                        key={idx}
                        className={`${
                          !isLast ? "border-b border-white/15" : ""
                        } transition-colors ${isOpen ? "border-[#e8af69]/60" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={() => selectReel(idx)}
                          className="w-full py-3.5 flex items-center justify-between text-left group"
                        >
                          <span
                            className={`font-luxurySans text-base sm:text-lg font-medium transition-colors ${
                              isOpen ? "text-white" : "text-white/75 group-hover:text-white"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full transition-colors ${
                              isOpen ? "bg-[#e8af69]" : "bg-white/30"
                            }`}
                          />
                        </button>
                        <div className={`lp-reel-item__body ${isOpen ? "is-open" : ""}`}>
                          <div className="lp-reel-item__inner">
                            <div className="pb-4">
                              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/15">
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
                <div className="lg:col-span-7 lg:pl-6 overflow-hidden">
                  <div
                    key={`${activeReelIdx}-${reelDir}`}
                    className={
                      reelDir === "up"
                        ? "lp-reel-panel--up"
                        : "lp-reel-panel--down"
                    }
                  >
                    <p className="font-luxurySans text-[10.5px] uppercase tracking-[0.26em] text-[#e8af69] mb-2">
                      {activeReel.eyebrow}
                    </p>
                    <h2 className="font-luxurySerif italic text-3xl sm:text-5xl text-white leading-tight mb-4">
                      {activeReel.heading}
                    </h2>
                    <p className="font-luxurySans text-sm sm:text-base text-white/85 leading-relaxed mb-7 max-w-xl">
                      {activeReel.copy}
                    </p>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-5 border-y border-white/15 py-5 mb-7 max-w-lg">
                      {activeReel.specs.map((sp, i) => (
                        <div key={i}>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-white/60 block">
                            {sp.label}
                          </span>
                          <span className="font-luxurySerif text-xl text-white mt-0.5 block">
                            {sp.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href={activeReel.href}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#e8af69] text-[#000c18] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#ffc261] transition-colors"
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
                <p className="font-luxurySerif italic text-3xl sm:text-5xl text-white mb-6">
                  Every corner of her, considered.
                </p>
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
                  <button
                    type="button"
                    onClick={() => setMosaicView("full")}
                    className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      mosaicView === "full" ? "bg-white text-[#000c18] font-semibold" : "text-white/80"
                    }`}
                  >
                    Full view
                  </button>
                  <button
                    type="button"
                    onClick={() => setMosaicView("over")}
                    className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      mosaicView === "over" ? "bg-white text-[#000c18] font-semibold" : "text-white/80"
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
      </div>

      {/* ============ 5. INTERACTIVE DESTINATION / FLEET SPLIT SWITCHER ============ */}
      <div ref={anchorScrollRef} id="anchorages" className="lp-anchor-scroll">
        <section className="lp-anchor">
          <div className="max-w-[1500px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="font-luxurySans text-[11px] uppercase tracking-[0.24em] text-[#001a2f]/60 mb-2">
                  {comfortableBoats?.tagline || "Signature Fleet Selection"}
                </p>
                <h2 className="font-luxurySerif text-3xl sm:text-4xl text-[#001a2f] leading-tight mb-3">
                  {comfortableBoats?.title || "The Most Comfortable Boats."}
                </h2>
                <p className="font-luxurySans text-sm text-[#001a2f]/80 leading-relaxed max-w-md">
                  {comfortableBoats?.subtitle ||
                    "Handcrafted in Ajman across luxury flybridge yachts, tactical center consoles, and passenger cruisers."}
                </p>
              </div>

              <ul className="space-y-3 border-l-2 border-[#001a2f]/15 pl-6">
                {boats.map((boat, idx) => {
                  const isActive = idx === activeBoatIdx % boats.length;
                  return (
                    <li key={boat.id || idx}>
                      <button
                        type="button"
                        onClick={() => selectBoat(idx)}
                        className={`text-left font-luxurySerif text-2xl sm:text-3xl transition-all duration-300 ${
                          isActive
                            ? "text-[#001a2f] font-medium scale-[1.03] origin-left"
                            : "text-[#001a2f]/30 hover:text-[#001a2f]/65"
                        }`}
                      >
                        {boat.name}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                {boats.map((boat, idx) => (
                  <button
                    key={boat.id || idx}
                    type="button"
                    onClick={() => selectBoat(idx)}
                    className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      idx === activeBoatIdx % boats.length
                        ? "bg-[#001a2f] text-white"
                        : "bg-white/75 text-[#001a2f]/75 hover:bg-white"
                    }`}
                  >
                    {boat.lengthLabel || boat.badge}
                  </button>
                ))}
                {comfortableBoats?.viewAllHref && (
                  <Link
                    href={comfortableBoats.viewAllHref}
                    className="ml-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#001a2f] hover:text-[#e8af69] transition-colors"
                  >
                    <span>{comfortableBoats?.viewAllLabel || "Explore Full Fleet"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden shadow-2xl bg-[#001a2f]">
                {boats.map((boat, idx) => {
                  const isActive = idx === activeBoatIdx % boats.length;
                  const isPrev = idx === prevBoatIdx % boats.length && !isActive;
                  return (
                    <div
                      key={boat.id || idx}
                      className={`lp-anchor__img-layer ${
                        isActive ? "is-active" : isPrev ? "is-prev" : ""
                      }`}
                    >
                      <Image
                        src={boat.imageUrl || "/media/yachts/asmaraty-77.jpg"}
                        alt={boat.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#000c18]/80 via-transparent to-transparent" />
                    </div>
                  );
                })}

                <div className="relative z-10 h-full flex items-end justify-end p-5 sm:p-8 pointer-events-none">
                  <div className="pointer-events-auto max-w-md bg-white/90 backdrop-blur-md text-[#001a2f] p-5 rounded-xl shadow-lg flex items-start gap-4">
                    <Anchor className="w-5 h-5 text-[#e8af69] flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#001a2f]/60 block">
                        {activeBoat.division} · {activeBoat.lengthLabel}
                      </span>
                      <p className="font-luxurySans text-xs text-[#001a2f]/85 mt-1 leading-relaxed">
                        {activeBoat.description}
                      </p>
                      <Link
                        href={activeBoat.href || `/yachts/${activeBoat.slug}`}
                        className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.2em] font-semibold text-[#001a2f] hover:text-[#e8af69] mt-3"
                      >
                        <span>Explore Yacht</span>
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
      <section id="contact" className="relative py-28 lg:py-36 bg-[#000c18] text-white overflow-hidden text-center">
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
      </section>
    </div>
  );
}
