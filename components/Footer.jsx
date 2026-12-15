"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteConfig } from "./SiteConfigContext";
import { resolvePublicNavigationItem } from "@/lib/cms/navigationDestinations";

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

function isLegalContactItem(item) {
  if (item.seedKey === "footer-contact-write") return false;
  if (
    item.seedKey === "footer-contact-impressum" ||
    item.seedKey === "footer-contact-privacy"
  ) {
    return true;
  }
  return /impressum|privacy|terms|disclaimer|legal/i.test(item.label || "");
}

export default function Footer({
  footerNavItems: propNav = null,
  footerBrandsItems: propBrands = null,
  footerContactItems: propContact = null,
  footerSettings: propSettings = null,
}) {
  const { isAr, t } = useLanguage();
  const { navigation, footerSettings: contextSettings } = useSiteConfig();
  const settings = propSettings || contextSettings;

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail("");
    }
  };

  const newsletter = settings?.newsletter;
  const brand = settings?.brand;
  const columns = settings?.columns;
  const contact = settings?.contact;
  const bottomBar = settings?.bottomBar;

  const newsletterTagline = newsletter?.tagline || t("footer_newsletter_tagline");
  const newsletterTitle = newsletter?.title || t("footer_newsletter_title");
  const newsletterDesc = newsletter?.description || t("footer_newsletter_desc");
  const newsletterPlaceholder =
    newsletter?.placeholder || t("footer_newsletter_placeholder");
  const newsletterBtn = newsletter?.buttonLabel || t("footer_newsletter_btn");
  const newsletterSuccess =
    newsletter?.successMessage || t("footer_newsletter_success");
  const newsletterPrivacy =
    newsletter?.privacyNote || t("footer_newsletter_privacy");

  const brandLogoUrl = brand?.logoUrl || "/assets/al-shaali-logo.png";
  const brandLogoAlt = brand?.logoAlt || "Al Shaali Marine";
  const brandDesc = brand?.description || t("footer_brand_desc");
  const brandEst = brand?.establishedText || t("footer_est");

  const navColTitle = columns?.navigationTitle || t("footer_col_nav");
  const brandsColTitle = columns?.brandsTitle || t("footer_col_brands");
  const contactColTitle = columns?.contactTitle || t("footer_col_contact");

  const contactEmail = contact?.email || "sales@alshaalimarine.com";
  const contactPhone = contact?.phone || "+971 6 742 2222";
  const contactPhoneTel = contactPhone.replace(/[^+\d]/g, "") || "+97167422222";

  const copyrightText = bottomBar?.copyright || t("footer_rights");
  const locationsText = bottomBar?.locations || t("footer_locations");
  const envNote = bottomBar?.environmentalNote || t("footer_env");

  const fallbackFooterNav = [
    { id: "footer-nav-home", label: t("nav_home"), href: "/", actionType: "LINK" },
    {
      id: "footer-nav-about",
      seedKey: "footer-nav-about",
      label: t("nav_about"),
      href: "/about",
      actionType: "LINK",
    },
    {
      id: "footer-nav-shipyard",
      seedKey: "footer-nav-shipyard",
      label: t("nav_shipyard"),
      href: "/new-build",
      actionType: "LINK",
    },
    {
      id: "footer-nav-career",
      seedKey: "footer-nav-career",
      label: t("nav_career"),
      badge: t("footer_hiring"),
      href: "/careers",
      actionType: "LINK",
    },
    {
      id: "footer-nav-news",
      seedKey: "footer-nav-news",
      label: t("nav_news"),
      href: "/news",
      actionType: "LINK",
    },
  ];

  const fallbackFooterBrands = [
    {
      id: "footer-brands-asmaraty",
      seedKey: "footer-brands-asmaraty",
      label: `${t("asmaraty_title")} (${t("asmaraty_division")})`,
      href: "/asmaraty",
      actionType: "LINK",
    },
    {
      id: "footer-brands-glory",
      seedKey: "footer-brands-glory",
      label: `${t("glory_title")} (${t("glory_division")})`,
      href: "/glory",
      actionType: "LINK",
    },
    {
      id: "footer-brands-warrior",
      seedKey: "footer-brands-warrior",
      label: `${t("warrior_title")} (${t("warrior_division")})`,
      href: "/yacht-categories/worrior-series",
      actionType: "LINK",
    },
    {
      id: "footer-brands-chairman",
      seedKey: "footer-brands-chairman",
      label: t("chairman_title"),
      href: "/#chairman-vision",
      actionType: "LINK",
    },
    {
      id: "footer-brands-testimonials",
      seedKey: "footer-brands-testimonials",
      label: t("testimonials_title"),
      href: "/#testimonials",
      actionType: "LINK",
    },
  ];

  const fallbackFooterContact = [
    {
      id: "footer-contact-write",
      seedKey: "footer-contact-write",
      label: t("footer_write_us"),
      href: "/contact",
      actionType: "LINK",
    },
    {
      id: "footer-contact-impressum",
      seedKey: "footer-contact-impressum",
      label: t("footer_impressum"),
      href: "/impressum",
      actionType: "LINK",
    },
    {
      id: "footer-contact-privacy",
      seedKey: "footer-contact-privacy",
      label: t("footer_privacy"),
      href: "/privacy",
      actionType: "LINK",
    },
  ];

  const resolvedFooterNavItems = Array.isArray(propNav)
    ? propNav
    : Array.isArray(navigation?.FOOTER_NAV)
    ? navigation.FOOTER_NAV
    : fallbackFooterNav;

  const resolvedFooterBrandItems = Array.isArray(propBrands)
    ? propBrands
    : Array.isArray(navigation?.FOOTER_BRANDS)
    ? navigation.FOOTER_BRANDS
    : fallbackFooterBrands;

  const resolvedFooterContactItems = Array.isArray(propContact)
    ? propContact
    : Array.isArray(navigation?.FOOTER_CONTACT)
    ? navigation.FOOTER_CONTACT
    : fallbackFooterContact;
  const footerNavItems = resolvedFooterNavItems.map(resolvePublicNavigationItem);
  const footerBrandItems =
    resolvedFooterBrandItems.map(resolvePublicNavigationItem);
  const footerContactItems =
    resolvedFooterContactItems.map(resolvePublicNavigationItem);

  const primaryContactItems = footerContactItems.filter(
    (item) => !isLegalContactItem(item)
  );
  const legalContactItems = footerContactItems.filter((item) =>
    isLegalContactItem(item)
  );

  const renderFooterItem = (item, className) => {
    const content = item.badge ? (
      <>
        <span>{item.label}</span>
        <span className="text-[9px] uppercase px-1.5 py-0.5 bg-white/10 border border-white/20 text-white font-mono">
          {item.badge}
        </span>
      </>
    ) : (
      item.label
    );

    const effectiveClass = item.badge
      ? `${className} flex items-center gap-2`
      : className;

    if (item.href) {
      if (isExternalHref(item.href)) {
        return (
          <a
            key={item.id}
            href={item.href}
            target={item.openInNewTab ? "_blank" : undefined}
            rel={item.openInNewTab ? "noopener noreferrer" : undefined}
            className={effectiveClass}
          >
            {content}
          </a>
        );
      }
      return (
        <Link
          key={item.id}
          href={item.href}
          target={item.openInNewTab ? "_blank" : undefined}
          rel={item.openInNewTab ? "noopener noreferrer" : undefined}
          className={effectiveClass}
        >
          {content}
        </Link>
      );
    }

    return <span key={item.id} className={effectiveClass} aria-disabled="true">{content}</span>;
  };

  return (
    <>
      {/* Subtle SVG Wave Divider into Black Footer */}
      <div className="relative -mt-8 sm:-mt-12 z-20 pointer-events-none w-full overflow-hidden leading-none" aria-hidden="true">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="block w-full h-8 sm:h-12 fill-[#000000]">
          <path d="M0,32 C360,0 1080,48 1440,16 L1440,48 L0,48 Z" />
        </svg>
      </div>
      <footer className="relative bg-[#000000] border-t border-[#BFA06A]/25 text-white pt-16 pb-12 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          {/* Newsletter Section - Minimalist Italian Design */}
          <div className="border-b border-white/15 pb-16 mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <p className="font-sans text-[10.5px] tracking-[0.34em] uppercase text-[#BFA06A] mb-2 font-medium">
                  {newsletterTagline}
                </p>
                <h3 className="font-luxurySerif text-2xl sm:text-3xl lg:text-4xl text-white font-normal tracking-tight mb-2">
                  {newsletterTitle}
                </h3>
                <p className="text-[#A9B1BA] text-xs sm:text-sm max-w-md leading-relaxed font-normal">
                  {newsletterDesc}
                </p>
              </div>

              <div className="lg:col-span-6">
                {subscribed ? (
                  <div className="flex items-center gap-3 p-4 bg-white/10 border border-white/20 text-sm text-white">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>{newsletterSuccess}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={newsletterPlaceholder}
                      className="flex-grow bg-white/10 border border-white/20 px-5 py-3.5 text-sm text-white placeholder:text-white/50 focus:border-[#BFA06A] focus:outline-none transition-colors rounded-md"
                    />
                    <button
                      type="submit"
                      className="bg-[#BFA06A] text-white hover:bg-[#A48650] flex-shrink-0 flex items-center justify-center gap-2 py-3.5 px-7 rounded-md font-sans font-medium uppercase tracking-[0.2em] text-xs transition-all duration-300 shadow-sm"
                    >
                      <span>{newsletterBtn}</span>
                      <ArrowRight className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} />
                    </button>
                  </form>
                )}
                <p className="text-[10px] text-white/60 mt-3 flex items-center gap-2 font-light">
                  <Shield className="w-3 h-3 opacity-60" />
                  <span>{newsletterPrivacy}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-16">
            {/* Brand Col (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <Link href="/" className="inline-block" aria-label="Al Shaali Marine Home">
                <div className="relative h-10 w-48 sm:w-52">
                  <Image
                    src={brandLogoUrl}
                    alt={brandLogoAlt}
                    fill
                    sizes="208px"
                    className="object-contain object-left"
                  />
                </div>
              </Link>
              <p className="text-sm text-[#A9B1BA] leading-relaxed max-w-sm font-light">
                {brandDesc}
              </p>
              <p className="text-xs text-[#BFA06A] font-mono tracking-widest mt-1 font-medium">
                {brandEst}
              </p>
            </div>

            {/* Navigation Col 1: Main Menu (3 cols) */}
            <div
              className={`lg:col-span-3 flex flex-col gap-3 ${
                isAr ? "items-start text-right" : "items-start text-left"
              }`}
            >
              <p className="font-sans text-[11px] tracking-[0.26em] uppercase text-white mb-2 font-semibold">
                {navColTitle}
              </p>
              {footerNavItems.map((item) =>
                renderFooterItem(
                  item,
                  "text-sm text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300"
                )
              )}
            </div>

            {/* Navigation Col 2: Brand Divisions (3 cols) */}
            <div
              className={`lg:col-span-3 flex flex-col gap-3 ${
                isAr ? "items-start text-right" : "items-start text-left"
              }`}
            >
              <p className="font-sans text-[11px] tracking-[0.26em] uppercase text-white mb-2 font-semibold">
                {brandsColTitle}
              </p>
              {footerBrandItems.map((item) =>
                renderFooterItem(
                  item,
                  "text-sm text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300"
                )
              )}
            </div>

            {/* Navigation Col 3: Contact & Legal (2 cols) */}
            <div
              className={`lg:col-span-2 flex flex-col gap-3 ${
                isAr ? "items-start text-right" : "items-start text-left"
              }`}
            >
              <p className="font-sans text-[11px] tracking-[0.26em] uppercase text-white mb-2 font-semibold">
                {contactColTitle}
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="text-sm text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300"
                dir="ltr"
              >
                {contactEmail}
              </a>
              <a
                href={`tel:${contactPhoneTel}`}
                className="text-sm text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300"
                dir="ltr"
              >
                {contactPhone}
              </a>
              {primaryContactItems.map((item) =>
                renderFooterItem(
                  item,
                  "text-sm text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300"
                )
              )}
              {legalContactItems.length > 0 && (
                <div className="pt-2 border-t border-white/15 flex flex-col gap-2 w-full">
                  {legalContactItems.map((item) =>
                    renderFooterItem(
                      item,
                      "text-xs text-[#A9B1BA] hover:text-[#BFA06A] transition-colors duration-300 text-left"
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-white/15 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">
            <p>{copyrightText}</p>
            <p className="tracking-widest uppercase text-[10px] text-white font-mono">
              {locationsText}
            </p>
          </div>

          {/* Environmental Statement Note */}
          <p className="text-[11px] text-white/50 mt-6 max-w-2xl leading-relaxed italic">
            {envNote}
          </p>
        </div>
      </footer>

    </>
  );
}
