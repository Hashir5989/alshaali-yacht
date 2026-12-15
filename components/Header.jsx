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
  Compass,
  Anchor,
} from "lucide-react";
import SoundAmbience from "./SoundAmbience";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteConfig } from "./SiteConfigContext";
import { resolvePublicNavigationItem } from "@/lib/cms/navigationDestinations";

const ICON_MAP = {
  Newspaper,
  Calendar,
  Phone,
  Globe,
  Compass,
  Anchor,
  ArrowRight,
};

function isExternalHref(href) {
  if (typeof href !== "string") return false;
  const lower = href.toLowerCase();
  return (
    lower.startsWith("http://") ||
    lower.startsWith("https://") ||
    lower.startsWith("mailto:") ||
    lower.startsWith("tel:")
  );
}

function getMobileBrandLabel(child) {
  if (
    child.seedKey?.startsWith("header-brands-") &&
    child.modalTarget &&
    child.modalTarget.startsWith(`${child.label} (`) &&
    child.modalTarget.endsWith(")")
  ) {
    const division = child.modalTarget.slice(child.label.length + 2, -1);
    return `${child.label} — ${division}`;
  }
  return child.label;
}

export default function Header({ headerItems: propItems = null, headerSettings: propSettings = null, onOpenEnquiry = null }) {
  const { t } = useLanguage();
  const { navigation, headerSettings: contextSettings } = useSiteConfig();
  const settings = propSettings || contextSettings;

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [expandedMobileIds, setExpandedMobileIds] = useState({});

  const pathname = usePathname();
  const dropdownTimeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdownId(null);
  }, [pathname]);

  const handleDropdownEnter = (id) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdownId(id);
  };

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdownId(null);
    }, 180);
  };

  const closeMenus = () => {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
  };

  const fallbackHeaderItems = [
    {
      id: "header-home",
      seedKey: "header-home",
      label: t("nav_home"),
      href: "/",
      actionType: "LINK",
      showOnDesktop: true,
      showOnMobile: true,
      openInNewTab: false,
      children: [],
    },
    {
      id: "header-about",
      seedKey: "header-about",
      label: t("nav_about"),
      href: "/about",
      actionType: "LINK",
      showOnDesktop: true,
      showOnMobile: true,
      openInNewTab: false,
      children: [],
    },
    {
      id: "header-brands",
      seedKey: "header-brands",
      label: t("nav_brands"),
      href: null,
      actionType: "MODAL",
      modalTarget: t("nav_brands"),
      showOnDesktop: true,
      showOnMobile: true,
      openInNewTab: false,
      children: [
        {
          id: "header-brands-asmaraty",
          seedKey: "header-brands-asmaraty",
          label: "Asmaraty",
          description: "Superyachts & Custom Royal Commissions",
          badge: "Flagship",
          logoUrl: "/assets/brand-asmaraty.png",
          logoAlt: "Asmaraty logo",
          seedKey: "header-brands-asmaraty",
          href: "/asmaraty",
          actionType: "LINK",
        },
        {
          id: "header-brands-glory",
          seedKey: "header-brands-glory",
          label: "Glory",
          description: "High-Performance Cruisers & Motor Yachts",
          badge: "Performance",
          logoUrl: "/assets/brand-glory.png",
          logoAlt: "Glory logo",
          seedKey: "header-brands-glory",
          href: "/glory",
          actionType: "LINK",
        },
        {
          id: "header-brands-warrior",
          seedKey: "header-brands-warrior",
          label: "Warrior",
          description: "Tactical Tournament Offshore Craft",
          badge: "Tactical",
          logoUrl: "/assets/brand-warrior.svg",
          logoAlt: "Warrior logo",
          seedKey: "header-brands-warrior",
          href: "/yacht-categories/worrior-series",
          actionType: "LINK",
        },
      ],
    },
    {
      id: "header-shipyard",
      seedKey: "header-shipyard",
      label: t("nav_shipyard"),
      href: "/new-build",
      actionType: "LINK",
      showOnDesktop: true,
      showOnMobile: true,
      openInNewTab: false,
      children: [],
    },
    {
      id: "header-career",
      seedKey: "header-career",
      label: t("nav_career"),
      href: "/careers",
      actionType: "LINK",
      showOnDesktop: false,
      showOnMobile: true,
      openInNewTab: false,
      children: [],
    },
    {
      id: "header-more",
      seedKey: "header-more",
      label: t("nav_more"),
      href: null,
      actionType: "MODAL",
      modalTarget: t("nav_more"),
      showOnDesktop: true,
      showOnMobile: true,
      openInNewTab: false,
      children: [
        {
          id: "header-more-news",
          seedKey: "header-more-news",
          label: t("nav_news"),
          description: t("nav_news_desc"),
          badge: "Latest",
          iconName: "Newspaper",
          seedKey: "header-more-news",
          href: "/news",
          actionType: "LINK",
        },
        {
          id: "header-more-events",
          seedKey: "header-more-events",
          label: t("nav_events"),
          description: t("nav_events_desc"),
          badge: "Upcoming",
          iconName: "Calendar",
          seedKey: "header-more-events",
          href: "/news",
          actionType: "LINK",
        },
        {
          id: "header-more-contact",
          seedKey: "header-more-contact",
          label: t("nav_contact"),
          description: t("nav_contact_desc"),
          badge: "Direct",
          iconName: "Phone",
          seedKey: "header-more-contact",
          href: "/contact",
          actionType: "LINK",
        },
      ],
    },
  ];

  const resolvedItems = Array.isArray(propItems)
    ? propItems
    : Array.isArray(navigation?.HEADER)
    ? navigation.HEADER
    : fallbackHeaderItems;
  const publicItems = resolvedItems.map((item) => ({
    ...resolvePublicNavigationItem(item),
    children: (item.children || []).map(resolvePublicNavigationItem),
  }));

  const desktopItems = publicItems.filter((item) => item.showOnDesktop !== false);
  const mobileItems = publicItems.filter((item) => item.showOnMobile !== false);

  const lightLogoUrl = settings?.lightLogoUrl || "/assets/al-shaali-logo.png";
  const darkLogoUrl = settings?.darkLogoUrl || "/assets/al-shaali-logo-dark.png";
  const logoAlt = settings?.logoAlt || "Al Shaali Marine";
  const brandsDropdownTitle = settings?.brandsDropdownTitle || t("nav_brands_title");
  const brandsFooterCtaLabel = settings?.brandsFooterCtaLabel || t("nav_view_all_brands");
  const moreDropdownTitle = settings?.moreDropdownTitle || t("nav_more_title");

  const isHomeExperience = pathname === "/" || pathname === "/admin/preview/homepage";
  const isLightHeader = !isHomeExperience && (scrolled || pathname !== "/");
  const hasOpenDropdown = openDropdownId !== null;

  const renderLeafLink = (item, className, content) => {
    if (item.actionType !== "MODAL" && item.href) {
      if (isExternalHref(item.href)) {
        return (
          <a
            href={item.href}
            target={item.openInNewTab ? "_blank" : undefined}
            rel={item.openInNewTab ? "noopener noreferrer" : undefined}
            onClick={closeMenus}
            className={className}
          >
            {content}
          </a>
        );
      }
      return (
        <Link
          href={item.href}
          target={item.openInNewTab ? "_blank" : undefined}
          rel={item.openInNewTab ? "noopener noreferrer" : undefined}
          onClick={closeMenus}
          className={className}
        >
          {content}
        </Link>
      );
    }

    return <span className={className} aria-disabled="true">{content}</span>;
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
          isHomeExperience
            ? "bg-transparent py-4 sm:py-5 text-white pointer-events-none"
            : isLightHeader
            ? "bg-white/95 backdrop-blur-md border-b border-[#BFA06A]/25 py-3 shadow-sm text-[#1A1A1A]"
            : "bg-gradient-to-b from-black/60 via-black/20 to-transparent py-5 text-white"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 flex items-center justify-between pointer-events-auto">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center group py-0.5" aria-label="Al Shaali Marine Home">
            <div className={`relative w-40 sm:w-48 md:w-52 transition-all duration-300 ${isLightHeader ? "h-8 sm:h-9 md:h-10" : "h-9 sm:h-10 md:h-11"}`}>
              <Image
                src={isLightHeader ? darkLogoUrl : lightLogoUrl}
                alt={logoAlt}
                fill
                priority
                sizes="(max-width: 640px) 160px, 208px"
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links - Floating Frosted-Glass Pill on Homepage */}
          <nav
            className={
              isHomeExperience
                ? "hidden lg:flex items-center gap-6 xl:gap-8 rounded-full bg-white/[0.14] backdrop-blur-xl border border-white/25 px-7 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.22)]"
                : "hidden lg:flex items-center gap-7 xl:gap-9"
            }
          >
            {desktopItems.map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0;
              const isDropdownOpen = openDropdownId === item.id;

              if (hasChildren) {
                const isBrandsMenu =
                  item.seedKey === "header-brands" ||
                  item.children.some((c) => Boolean(c.logoUrl));
                const panelTitle =
                  item.seedKey === "header-brands"
                    ? brandsDropdownTitle
                    : item.seedKey === "header-more"
                    ? moreDropdownTitle
                    : item.label;

                return (
                  <div
                    key={item.id}
                    className="relative py-2"
                    onMouseEnter={() => handleDropdownEnter(item.id)}
                    onMouseLeave={handleDropdownLeave}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdownId((prev) => (prev === item.id ? null : item.id))
                      }
                      className={`${
                        isHomeExperience
                          ? "font-sans text-[12px] tracking-[0.06em] py-1"
                          : "font-sans text-[11px] tracking-[0.24em] uppercase"
                      } flex items-center gap-1.5 transition-colors duration-300 ${
                        isDropdownOpen
                          ? "text-[#e8af69] font-semibold"
                          : isLightHeader
                          ? "text-[#1A1A1A]/80 hover:text-[#BFA06A]"
                          : "text-white/90 hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-300 ${
                          isDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isDropdownOpen &&
                        (isBrandsMenu ? (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.99 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-80 bg-white border border-[#E5E5E5] shadow-xl p-3 z-50 text-[#202020]"
                          >
                            <div className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold text-[#777777] px-3 py-2 border-b border-[#E5E5E5] flex items-center justify-between">
                              <span>{panelTitle}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
                            </div>

                            <div className="py-1">
                              {item.children.map((brand) => {
                                const childInner = (
                                  <>
                                    <div className="relative w-12 h-8 bg-[#F4F4F2] border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 p-1 overflow-hidden">
                                      {brand.logoUrl ? (
                                        <Image
                                          src={brand.logoUrl}
                                          alt={brand.logoAlt || `${brand.label} logo`}
                                          fill
                                          sizes="48px"
                                          className="object-contain p-0.5"
                                        />
                                      ) : (
                                        <Anchor className="w-3.5 h-3.5 text-[#777777]" />
                                      )}
                                    </div>
                                    <div className="flex-grow">
                                      <div className="flex items-center justify-between">
                                        <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[#202020] group-hover/item:text-black">
                                          {brand.label}
                                        </span>
                                        {brand.badge && (
                                          <span className="text-[8.5px] uppercase tracking-wider px-2 py-0.5 bg-[#F4F4F2] text-[#777777] border border-[#E5E5E5] font-sans font-medium">
                                            {brand.badge}
                                          </span>
                                        )}
                                      </div>
                                      {brand.description && (
                                        <p className="text-[11px] text-[#777777] leading-snug mt-0.5">
                                          {brand.description}
                                        </p>
                                      )}
                                    </div>
                                  </>
                                );

                                return (
                                  <div key={brand.id}>
                                    {renderLeafLink(
                                      brand,
                                      "w-full text-left group/item flex items-start gap-3 p-3 hover:bg-[#F4F4F2] transition-colors",
                                      childInner
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="pt-2 border-t border-[#E5E5E5] px-3 pb-1">
                              <Link
                                href="/yachts"
                                onClick={closeMenus}
                                className="w-full text-[10px] uppercase tracking-wider text-[#202020] font-semibold flex items-center justify-between hover:underline pt-1"
                              >
                                <span>{brandsFooterCtaLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.99 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="absolute top-full right-0 mt-1 w-84 bg-white border border-[#E5E5E5] shadow-xl p-3 z-50 text-[#202020]"
                          >
                            <div className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold text-[#777777] px-3 py-2 border-b border-[#E5E5E5] flex items-center justify-between">
                              <span>{panelTitle}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
                            </div>

                            <div className="py-1">
                              {item.children.map((sub) => {
                                const Icon = ICON_MAP[sub.iconName] || Newspaper;
                                const childInner = (
                                  <>
                                    <div className="w-7 h-7 rounded-none bg-[#F4F4F2] text-[#202020] border border-[#E5E5E5] flex items-center justify-center flex-shrink-0 group-hover/more:bg-[#202020] group-hover/more:text-white transition-colors">
                                      <Icon className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="flex-grow">
                                      <div className="flex items-center justify-between">
                                        <span className="font-sans text-xs font-semibold uppercase tracking-wider text-[#202020] block">
                                          {sub.label}
                                        </span>
                                        {sub.badge && (
                                          <span className="text-[8.5px] uppercase tracking-wider px-2 py-0.5 bg-[#F4F4F2] text-[#777777] border border-[#E5E5E5] font-sans font-medium">
                                            {sub.badge}
                                          </span>
                                        )}
                                      </div>
                                      {sub.description && (
                                        <p className="text-[11px] text-[#777777] leading-snug mt-1 font-light">
                                          {sub.description}
                                        </p>
                                      )}
                                    </div>
                                  </>
                                );

                                return (
                                  <div key={sub.id}>
                                    {renderLeafLink(
                                      sub,
                                      "w-full text-left group/more flex items-start gap-3.5 p-3 hover:bg-[#F4F4F2] transition-colors",
                                      childInner
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        ))}
                    </AnimatePresence>
                  </div>
                );
              }

              const isActive =
                item.actionType === "LINK" &&
                item.href &&
                !hasOpenDropdown &&
                (item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`));

              const leafClass = `${
                isHomeExperience
                  ? "font-sans text-[12px] tracking-[0.06em] py-1"
                  : "font-sans text-[11px] tracking-[0.24em] uppercase py-2"
              } relative transition-colors duration-300 ${
                isActive
                  ? isHomeExperience
                    ? "text-white font-semibold"
                    : "text-[#BFA06A] font-semibold"
                  : isLightHeader
                  ? "text-[#1A1A1A]/80 hover:text-[#BFA06A]"
                  : "text-white/85 hover:text-white"
              }`;

              return (
                <div key={item.id}>
                  {renderLeafLink(item, leafClass, item.label)}
                </div>
              );
            })}
          </nav>

          {/* Right Action: Enquire Pill + Sound Ambience */}
          <div className="hidden sm:flex items-center gap-3">
            {isHomeExperience && (
              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry
                    ? onOpenEnquiry("Private Yacht Consultation")
                    : (window.location.href = "/contact")
                }
                className="px-5 py-2 rounded-full bg-white/[0.14] backdrop-blur-xl border border-white/25 text-white hover:bg-white hover:text-[#001a2f] text-[12px] font-medium tracking-[0.06em] transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.22)]"
              >
                Enquire
              </button>
            )}
            <SoundAmbience />
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2.5 lg:hidden">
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
            className="fixed top-[60px] left-0 right-0 z-40 bg-white border-b border-[#E5E5E5] text-[#202020] shadow-xl lg:hidden overflow-y-auto max-h-[calc(100vh-65px)] text-left"
          >
            <div className="px-6 py-6 flex flex-col gap-3">
              {mobileItems.map((item) => {
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isExpanded = Boolean(expandedMobileIds[item.id]);

                if (hasChildren) {
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMobileIds((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="w-full flex items-center justify-between font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] text-[#202020]"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="py-2 pl-4 flex flex-col gap-2">
                          {item.children.map((child) => (
                            <div key={child.id}>
                              {renderLeafLink(
                                child,
                                "text-xs py-1.5 text-[#777777] hover:text-[#202020] text-left block w-full",
                                getMobileBrandLabel(child)
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                const isActive =
                  item.actionType === "LINK" &&
                  item.href &&
                  (item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`));

                const mobileLeafClass = `text-left font-sans text-xs tracking-[0.22em] uppercase py-2.5 border-b border-[#E5E5E5] block w-full ${
                  isActive ? "font-semibold text-[#202020]" : "text-[#202020]"
                }`;

                return (
                  <div key={item.id}>
                    {renderLeafLink(item, mobileLeafClass, item.label)}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}
