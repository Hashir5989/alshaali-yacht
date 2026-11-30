"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  Newspaper,
  Calendar,
  Phone,
  ArrowRight,
  Globe,
} from "lucide-react";
import SoundAmbience from "./SoundAmbience";
import UnderConstructionModal from "./UnderConstructionModal";
import { useLanguage } from "@/context/LanguageContext";

export default function Header({ onOpenEnquiry }) {
  const { lang, toggleLang, isAr, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [brandsDropdownOpen, setBrandsDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileBrandsExpanded, setMobileBrandsExpanded] = useState(false);
  const [mobileMoreExpanded, setMobileMoreExpanded] = useState(false);
  const [underConstructionTarget, setUnderConstructionTarget] = useState(null);

  const pathname = usePathname();
  const brandsTimeoutRef = useRef(null);
  const moreTimeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setBrandsDropdownOpen(false);
    setMoreDropdownOpen(false);
  }, [pathname]);

  const handleBrandsEnter = () => {
    if (brandsTimeoutRef.current) clearTimeout(brandsTimeoutRef.current);
    setMoreDropdownOpen(false);
    setBrandsDropdownOpen(true);
  };

  const handleBrandsLeave = () => {
    brandsTimeoutRef.current = setTimeout(() => {
      setBrandsDropdownOpen(false);
    }, 180);
  };

  const handleMoreEnter = () => {
    if (moreTimeoutRef.current) clearTimeout(moreTimeoutRef.current);
    setBrandsDropdownOpen(false);
    setMoreDropdownOpen(true);
  };

  const handleMoreLeave = () => {
    moreTimeoutRef.current = setTimeout(() => {
      setMoreDropdownOpen(false);
    }, 180);
  };

  const triggerUnderConstruction = (name) => {
    setBrandsDropdownOpen(false);
    setMoreDropdownOpen(false);
    setMobileMenuOpen(false);
    setUnderConstructionTarget(name);
  };

  const brandItems = [
    {
      name: isAr ? "أسمراتي" : "Asmaraty",
      division: isAr ? "يخوت سوبر يخت" : "Yachts",
      desc: isAr ? "يخوت سوبر يخت وتفصيل ملكي خاص" : "Superyachts & Custom Royal Commissions",
      badge: isAr ? "الرئيسية" : "Flagship",
    },
    {
      name: isAr ? "جلوري" : "Glory",
      division: isAr ? "قوارب سريعة" : "Power Boats",
      desc: isAr ? "قوارب سريعة وعالية الأداء في عرض البحر" : "High-Performance Cruisers & Motor Yachts",
      badge: isAr ? "أداء عالي" : "Performance",
    },
    {
      name: isAr ? "واريور" : "Warrior",
      division: isAr ? "كونسول أوسط" : "Center Console",
      desc: isAr ? "زوارق تكتيكية للرحلات وصيد البطولات" : "Tactical Tournament Offshore Craft",
      badge: isAr ? "تكتيكي" : "Tactical",
    },
  ];

  const moreSubmenuItems = [
    {
      name: t("nav_news"),
      category: isAr ? "إطلاق وبيانات صحفية" : "Press & Launches",
      desc: t("nav_news_desc"),
      icon: Newspaper,
      badge: isAr ? "الأحدث" : "Latest",
    },
    {
      name: t("nav_events"),
      category: isAr ? "معارض وعروض خاصة" : "Boat Shows & Debuts",
      desc: t("nav_events_desc"),
      icon: Calendar,
      badge: isAr ? "قريباً" : "Upcoming",
    },
    {
      name: t("nav_contact"),
      category: isAr ? "الاستشارات وحوض عجمان" : "Atelier & Consultation",
      desc: t("nav_contact_desc"),
      icon: Phone,
      badge: isAr ? "مباشر" : "Direct",
    },
  ];

  const isLightHeader = scrolled || pathname !== "/";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
          isLightHeader
            ? "bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] py-3.5 shadow-sm text-[#202020]"
            : "bg-gradient-to-b from-black/60 via-black/20 to-transparent py-5 text-white"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center group py-0.5" aria-label="Al Shaali Marine Home">
            <div className="relative h-9 sm:h-10 md:h-11 w-44 sm:w-52 md:w-56 transition-transform duration-300">
              <Image
                src={isLightHeader ? "/assets/al-shaali-logo-dark.png" : "/assets/al-shaali-logo.png"}
                alt="Al Shaali Marine"
                fill
                priority
                sizes="(max-width: 640px) 176px, 224px"
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links - Minimalist Azimut Style */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
            
            {/* 1. Home */}
            <Link
              href="/"
              className={`font-sans text-[11px] tracking-[0.24em] uppercase py-2 relative transition-colors ${
                pathname === "/" && !brandsDropdownOpen && !moreDropdownOpen
                  ? isLightHeader ? "text-[#202020] font-semibold" : "text-white font-semibold"
                  : isLightHeader
                  ? "text-[#202020]/75 hover:text-black"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {t("nav_home")}
            </Link>

            {/* 2. About Us */}
            <button
              onClick={() => triggerUnderConstruction(t("nav_about"))}
              className={`font-sans text-[11px] tracking-[0.24em] uppercase py-2 relative transition-colors ${
                isLightHeader
                  ? "text-[#202020]/75 hover:text-black"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {t("nav_about")}
            </button>

            {/* 3. Shipyard */}
            <button
              onClick={() => triggerUnderConstruction(t("nav_shipyard"))}
              className={`font-sans text-[11px] tracking-[0.24em] uppercase py-2 relative transition-colors ${
                isLightHeader
                  ? "text-[#202020]/75 hover:text-black"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {t("nav_shipyard")}
            </button>

            {/* 4. Brands Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={handleBrandsEnter}
              onMouseLeave={handleBrandsLeave}
            >
              <button
                type="button"
                onClick={() => setBrandsDropdownOpen((prev) => !prev)}
                className={`font-sans text-[11px] tracking-[0.24em] uppercase flex items-center gap-1.5 transition-colors ${
                  brandsDropdownOpen
                    ? isLightHeader ? "text-[#202020] font-semibold" : "text-white font-semibold"
                    : isLightHeader
                    ? "text-[#202020]/75 hover:text-black"
                    : "text-white/80 hover:text-white"
                }`}
              >
                <span>{t("nav_brands")}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    brandsDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Brands Dropdown Menu */}
              <AnimatePresence>
                {brandsDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.99 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-80 bg-white border border-[#E5E5E5] shadow-xl p-3 z-50 text-[#202020]"
                  >
                    <div className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold text-[#777777] px-3 py-2 border-b border-[#E5E5E5] flex items-center justify-between">
                      <span>{t("nav_brands_title")}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
                    </div>

                    <div className="py-1">
                      {brandItems.map((brand) => (
                        <button
                          key={brand.name}
                          type="button"
                          onClick={() => triggerUnderConstruction(`${brand.name} (${brand.division})`)}
                          className={`w-full ${isAr ? "text-right" : "text-left"} group/item flex items-start gap-3 p-3 hover:bg-[#F4F4F2] transition-colors`}
                        >
                          <div className="w-7 h-7 rounded-none bg-[#202020] text-white flex items-center justify-center flex-shrink-0 text-xs font-sans font-medium">
                            {brand.name[0]}
                          </div>
                          <div className="flex-grow">
                            <div className="flex items-center justify-between">
                              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[#202020] group-hover/item:text-black">
                                {brand.name}
                              </span>
                              <span className="text-[8.5px] uppercase tracking-wider px-2 py-0.5 bg-[#F4F4F2] text-[#777777] border border-[#E5E5E5] font-sans font-medium">
                                {brand.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#777777] leading-snug mt-0.5">
                              {brand.desc}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#E5E5E5] px-3 pb-1">
                      <button
                        type="button"
                        onClick={() => triggerUnderConstruction(t("nav_view_all_brands"))}
                        className="w-full text-[10px] uppercase tracking-wider text-[#202020] font-semibold flex items-center justify-between hover:underline pt-1"
                      >
                        <span>{t("nav_view_all_brands")}</span>
                        <ArrowRight className={`w-3.5 h-3.5 ${isAr ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 5. Career */}
            <button
              onClick={() => triggerUnderConstruction(t("nav_career"))}
              className={`font-sans text-[11px] tracking-[0.24em] uppercase py-2 relative transition-colors ${
                isLightHeader
                  ? "text-[#202020]/75 hover:text-black"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {t("nav_career")}
            </button>

            {/* 6. More Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={handleMoreEnter}
              onMouseLeave={handleMoreLeave}
            >
              <button
                type="button"
                onClick={() => setMoreDropdownOpen((prev) => !prev)}
                className={`font-sans text-[11px] tracking-[0.24em] uppercase flex items-center gap-1.5 transition-colors ${
                  moreDropdownOpen
                    ? isLightHeader ? "text-[#202020] font-semibold" : "text-white font-semibold"
                    : isLightHeader
                    ? "text-[#202020]/75 hover:text-black"
                    : "text-white/80 hover:text-white"
                }`}
              >
                <span>{t("nav_more")}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    moreDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {moreDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.99 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className={`absolute top-full ${isAr ? "left-0" : "right-0"} mt-1 w-84 bg-white border border-[#E5E5E5] shadow-xl p-3 z-50 text-[#202020]`}
                  >
                    <div className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold text-[#777777] px-3 py-2 border-b border-[#E5E5E5] flex items-center justify-between">
                      <span>{t("nav_more_title")}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
                    </div>

                    <div className="py-1">
                      {moreSubmenuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => triggerUnderConstruction(`${item.name} (${item.category})`)}
                            className={`w-full ${isAr ? "text-right" : "text-left"} group/more flex items-start gap-3.5 p-3 hover:bg-[#F4F4F2] transition-colors`}
                          >
                            <div className="w-7 h-7 rounded-none bg-[#F4F4F2] text-[#202020] border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 group-hover/more:bg-[#202020] group-hover/more:text-white transition-colors">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-grow">
                              <div className="flex items-center justify-between">
                                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[#202020] block">
                                  {item.name}
                                </span>
                                <span className="text-[8.5px] uppercase tracking-wider px-2 py-0.5 bg-[#F4F4F2] text-[#777777] border border-[#E5E5E5] font-sans font-medium">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#777777] leading-snug mt-1 font-light">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </nav>

          {/* Right Action: Language Switcher */}
          <div className="hidden sm:flex items-center gap-3">
            <SoundAmbience />

            <button
              onClick={toggleLang}
              className={`px-4 py-2 text-[10.5px] tracking-[0.2em] uppercase font-medium transition-all rounded-none flex items-center gap-2 group ${
                isLightHeader
                  ? "bg-[#202020] text-white hover:bg-black"
                  : "bg-white text-[#202020] hover:bg-[#F4F4F2]"
              }`}
              title={isAr ? "التبديل إلى اللغة الإنجليزية" : "Switch to Arabic"}
            >
              <Globe className="w-3.5 h-3.5 opacity-80 group-hover:rotate-45 transition-transform" />
              <span>{isAr ? "English" : "العربية"}</span>
            </button>
          </div>

          {/* Mobile Menu Button & Mobile Language Toggle */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <button
              onClick={toggleLang}
              className={`px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase border ${
                isLightHeader
                  ? "border-[#E5E5E5] text-[#202020] bg-white"
                  : "border-white/40 text-white bg-black/40"
              }`}
            >
              {isAr ? "EN" : "عربي"}
            </button>

            <SoundAmbience />

            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`p-1.5 transition-colors ${
                isLightHeader ? "text-[#202020]" : "text-white"
              }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={`fixed top-[60px] left-0 right-0 z-40 bg-white border-b border-[#E5E5E5] text-[#202020] shadow-xl lg:hidden overflow-y-auto max-h-[calc(100vh-65px)] ${isAr ? "text-right" : "text-left"}`}
          >
            <div className="px-6 py-6 flex flex-col gap-3">
              
              {/* Home */}
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] font-semibold text-[#202020]"
              >
                {t("nav_home")}
              </Link>

              {/* About Us */}
              <button
                type="button"
                onClick={() => triggerUnderConstruction(t("nav_about"))}
                className={`${isAr ? "text-right" : "text-left"} font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]`}
              >
                {t("nav_about")}
              </button>

              {/* Shipyard */}
              <button
                type="button"
                onClick={() => triggerUnderConstruction(t("nav_shipyard"))}
                className={`${isAr ? "text-right" : "text-left"} font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]`}
              >
                {t("nav_shipyard")}
              </button>

              {/* Brands Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileBrandsExpanded((prev) => !prev)}
                  className={`w-full flex items-center justify-between font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]`}
                >
                  <span>{t("nav_brands")}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileBrandsExpanded ? "rotate-180" : ""}`} />
                </button>

                {mobileBrandsExpanded && (
                  <div className="py-2 pl-4 flex flex-col gap-2">
                    {brandItems.map((brand) => (
                      <button
                        key={brand.name}
                        type="button"
                        onClick={() => triggerUnderConstruction(`${brand.name} (${brand.division})`)}
                        className={`text-xs py-1.5 text-[#777777] hover:text-[#202020] ${isAr ? "text-right" : "text-left"}`}
                      >
                        {brand.name} — {brand.division}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Career */}
              <button
                type="button"
                onClick={() => triggerUnderConstruction(t("nav_career"))}
                className={`${isAr ? "text-right" : "text-left"} font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]`}
              >
                {t("nav_career")}
              </button>

              {/* More Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileMoreExpanded((prev) => !prev)}
                  className={`w-full flex items-center justify-between font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]`}
                >
                  <span>{t("nav_more")}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileMoreExpanded ? "rotate-180" : ""}`} />
                </button>

                {mobileMoreExpanded && (
                  <div className="py-2 pl-4 flex flex-col gap-2">
                    {moreSubmenuItems.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => triggerUnderConstruction(`${item.name} (${item.category})`)}
                        className={`text-xs py-1.5 text-[#777777] hover:text-[#202020] ${isAr ? "text-right" : "text-left"}`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <UnderConstructionModal
        isOpen={!!underConstructionTarget}
        sectionName={underConstructionTarget || ""}
        onClose={() => setUnderConstructionTarget(null)}
        onOpenEnquiry={onOpenEnquiry}
      />
    </>
  );
}
