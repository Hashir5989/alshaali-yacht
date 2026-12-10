"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import UnderConstructionModal from "./UnderConstructionModal";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteConfig } from "./SiteConfigContext";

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
  onOpenEnquiry,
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
  const [underConstructionTarget, setUnderConstructionTarget] = useState(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail("");
    }
  };

  const triggerUnderConstruction = (name) => {
    setUnderConstructionTarget(name);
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
      label: t("nav_about"),
      actionType: "MODAL",
      modalTarget: t("nav_about"),
    },
    {
      id: "footer-nav-shipyard",
      label: t("nav_shipyard"),
      actionType: "MODAL",
      modalTarget: t("nav_shipyard"),
    },
    {
      id: "footer-nav-career",
      label: t("nav_career"),
      badge: t("footer_hiring"),
      actionType: "MODAL",
      modalTarget: t("nav_career"),
    },
    {
      id: "footer-nav-news",
      label: t("nav_news"),
      actionType: "MODAL",
      modalTarget: t("nav_news"),
    },
  ];

  const fallbackFooterBrands = [
    {
      id: "footer-brands-asmaraty",
      label: `${t("asmaraty_title")} (${t("asmaraty_division")})`,
      actionType: "MODAL",
      modalTarget: `${t("asmaraty_title")} (${t("asmaraty_division")})`,
    },
    {
      id: "footer-brands-glory",
      label: `${t("glory_title")} (${t("glory_division")})`,
      actionType: "MODAL",
      modalTarget: `${t("glory_title")} (${t("glory_division")})`,
    },
    {
      id: "footer-brands-warrior",
      label: `${t("warrior_title")} (${t("warrior_division")})`,
      actionType: "MODAL",
      modalTarget: `${t("warrior_title")} (${t("warrior_division")})`,
    },
    {
      id: "footer-brands-chairman",
      label: t("chairman_title"),
      actionType: "MODAL",
      modalTarget: t("chairman_title"),
    },
    {
      id: "footer-brands-testimonials",
      label: t("testimonials_title"),
      actionType: "MODAL",
      modalTarget: t("testimonials_title"),
    },
  ];

  const fallbackFooterContact = [
    {
      id: "footer-contact-write",
      seedKey: "footer-contact-write",
      label: t("footer_write_us"),
      actionType: "MODAL",
      modalTarget: t("nav_contact"),
    },
    {
      id: "footer-contact-impressum",
      seedKey: "footer-contact-impressum",
      label: t("footer_impressum"),
      actionType: "MODAL",
      modalTarget: t("footer_impressum"),
    },
    {
      id: "footer-contact-privacy",
      seedKey: "footer-contact-privacy",
      label: t("footer_privacy"),
      actionType: "MODAL",
      modalTarget: t("footer_privacy"),
    },
  ];

  const footerNavItems = Array.isArray(propNav)
    ? propNav
    : Array.isArray(navigation?.FOOTER_NAV)
    ? navigation.FOOTER_NAV
    : fallbackFooterNav;

  const footerBrandItems = Array.isArray(propBrands)
    ? propBrands
    : Array.isArray(navigation?.FOOTER_BRANDS)
    ? navigation.FOOTER_BRANDS
    : fallbackFooterBrands;

  const footerContactItems = Array.isArray(propContact)
    ? propContact
    : Array.isArray(navigation?.FOOTER_CONTACT)
    ? navigation.FOOTER_CONTACT
    : fallbackFooterContact;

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

    if (item.actionType !== "MODAL" && item.href) {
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

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => triggerUnderConstruction(item.modalTarget || item.label)}
        className={effectiveClass}
      >
        {content}
      </button>
    );
  };

  return (
    <>
      <footer className="relative bg-black border-t border-white/15 text-white pt-20 pb-12 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          {/* Newsletter Section - Minimalist Italian Design */}
          <div className="border-b border-white/15 pb-16 mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <p className="font-sans text-[10.5px] tracking-[0.3em] uppercase text-white/60 mb-2 font-medium">
                  {newsletterTagline}
                </p>
                <h3 className="font-sans text-2xl sm:text-3xl lg:text-4xl text-white font-light tracking-tight mb-2">
                  {newsletterTitle}
                </h3>
                <p className="text-white/70 text-xs sm:text-sm max-w-md leading-relaxed font-normal">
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
                      className="flex-grow bg-white/10 border border-white/20 px-5 py-3.5 text-sm text-white placeholder:text-white/50 focus:border-white focus:outline-none transition-colors rounded-none"
                    />
                    <button
                      type="submit"
                      className="bg-white text-black hover:bg-white/90 flex-shrink-0 flex items-center justify-center gap-2 py-3.5 px-7 rounded-none font-sans font-medium uppercase tracking-[0.2em] text-xs transition-colors shadow-sm"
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
              <p className="text-sm text-white/70 leading-relaxed max-w-sm font-light">
                {brandDesc}
              </p>
              <p className="text-xs text-white font-mono tracking-widest mt-1 font-medium">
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
                  "text-sm text-white/70 hover:text-white transition-colors"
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
                  "text-sm text-white/70 hover:text-white transition-colors"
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
                className="text-sm text-white/70 hover:text-white transition-colors"
                dir="ltr"
              >
                {contactEmail}
              </a>
              <a
                href={`tel:${contactPhoneTel}`}
                className="text-sm text-white/70 hover:text-white transition-colors"
                dir="ltr"
              >
                {contactPhone}
              </a>
              {primaryContactItems.map((item) =>
                renderFooterItem(
                  item,
                  "text-sm text-white/70 hover:text-white transition-colors"
                )
              )}
              {legalContactItems.length > 0 && (
                <div className="pt-2 border-t border-white/15 flex flex-col gap-2 w-full">
                  {legalContactItems.map((item) =>
                    renderFooterItem(
                      item,
                      "text-xs text-white/60 hover:text-white transition-colors text-left"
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

      <UnderConstructionModal
        isOpen={!!underConstructionTarget}
        sectionName={underConstructionTarget || ""}
        onClose={() => setUnderConstructionTarget(null)}
        onOpenEnquiry={onOpenEnquiry}
      />
    </>
  );
}
