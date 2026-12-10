import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import {
  NAVIGATION_SETTING_KEY,
  buildRawNavigationSnapshot,
  sanitizeMediaUrl,
  sanitizePublicNavigation,
} from "./navigation";

export const SITE_CACHE_TAGS = {
  SITE_CHROME: "site-chrome",
  NAVIGATION: "site-navigation",
  SETTINGS: "site-settings",
};

function cleanText(val, fallback) {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export const DEFAULT_HEADER_SETTINGS = {
  lightLogoUrl: "/assets/al-shaali-logo.png",
  darkLogoUrl: "/assets/al-shaali-logo-dark.png",
  logoAlt: "Al Shaali Marine",
  brandsDropdownTitle: "Divisions & Fleet",
  brandsFooterCtaLabel: "View All Brand Divisions",
  moreDropdownTitle: "More Dispatches & Contact",
  soundAmbience: {
    onLabel: "SEA AMBIENCE: ON",
    offLabel: "SEA AMBIENCE: OFF",
    muteTitle: "Mute Ocean Soundscape",
    enableTitle: "Enable Ambient Sea Ambience",
  },
};

export const DEFAULT_FOOTER_SETTINGS = {
  newsletter: {
    tagline: "The Logbook · Corporate Communications",
    title: "Dispatches from the Ajman Shipyard.",
    description:
      "Occasional announcements on new flagship superyacht builds, international boat show debuts, and marine engineering milestones.",
    placeholder: "Your email address",
    buttonLabel: "Subscribe",
    successMessage: "You are subscribed to The Logbook. We welcome you aboard.",
    privacyNote: "Strictly private. You can unsubscribe at any time.",
  },
  brand: {
    logoUrl: "/assets/al-shaali-logo.png",
    logoAlt: "Al Shaali Marine",
    description:
      "Pioneers of Arabian marine mastery since 1979. Over four decades of continuous shipbuilding excellence in Ajman, United Arab Emirates.",
    establishedText: "ESTABLISHED 1979 · AJMAN, UAE",
  },
  columns: {
    navigationTitle: "Navigation",
    brandsTitle: "Brand Divisions",
    contactTitle: "Contact & Atelier",
  },
  contact: {
    email: "sales@alshaalimarine.com",
    phone: "+971 6 742 2222",
  },
  bottomBar: {
    copyright: "© 2026 Al Shaali Marine. All rights reserved.",
    locations: "Ajman — Dubai — Abu Dhabi",
    environmentalNote:
      "Dark by intention: our website is designed in deep maritime tones, so your display draws less energy, reflecting the calm waters of the Arabian Gulf. The same environmental respect and marine stewardship guides every vessel we construct.",
  },
};

function sanitizeHeaderSettings(raw) {
  if (!raw || typeof raw !== "object") return DEFAULT_HEADER_SETTINGS;
  const d = DEFAULT_HEADER_SETTINGS;
  return {
    lightLogoUrl: sanitizeMediaUrl(raw.lightLogoUrl, d.lightLogoUrl),
    darkLogoUrl: sanitizeMediaUrl(raw.darkLogoUrl, d.darkLogoUrl),
    logoAlt: cleanText(raw.logoAlt, d.logoAlt),
    brandsDropdownTitle: cleanText(raw.brandsDropdownTitle, d.brandsDropdownTitle),
    brandsFooterCtaLabel: cleanText(
      raw.brandsFooterCtaLabel,
      d.brandsFooterCtaLabel
    ),
    moreDropdownTitle: cleanText(raw.moreDropdownTitle, d.moreDropdownTitle),
    soundAmbience: {
      onLabel: cleanText(raw.soundAmbience?.onLabel, d.soundAmbience.onLabel),
      offLabel: cleanText(raw.soundAmbience?.offLabel, d.soundAmbience.offLabel),
      muteTitle: cleanText(raw.soundAmbience?.muteTitle, d.soundAmbience.muteTitle),
      enableTitle: cleanText(
        raw.soundAmbience?.enableTitle,
        d.soundAmbience.enableTitle
      ),
    },
  };
}

function sanitizeFooterSettings(raw) {
  if (!raw || typeof raw !== "object") return DEFAULT_FOOTER_SETTINGS;
  const d = DEFAULT_FOOTER_SETTINGS;

  const rawEmail = cleanText(raw.contact?.email, d.contact.email);
  const safeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
    ? rawEmail
    : d.contact.email;

  return {
    newsletter: {
      tagline: cleanText(raw.newsletter?.tagline, d.newsletter.tagline),
      title: cleanText(raw.newsletter?.title, d.newsletter.title),
      description: cleanText(raw.newsletter?.description, d.newsletter.description),
      placeholder: cleanText(raw.newsletter?.placeholder, d.newsletter.placeholder),
      buttonLabel: cleanText(raw.newsletter?.buttonLabel, d.newsletter.buttonLabel),
      successMessage: cleanText(
        raw.newsletter?.successMessage,
        d.newsletter.successMessage
      ),
      privacyNote: cleanText(raw.newsletter?.privacyNote, d.newsletter.privacyNote),
    },
    brand: {
      logoUrl: sanitizeMediaUrl(raw.brand?.logoUrl, d.brand.logoUrl),
      logoAlt: cleanText(raw.brand?.logoAlt, d.brand.logoAlt),
      description: cleanText(raw.brand?.description, d.brand.description),
      establishedText: cleanText(
        raw.brand?.establishedText,
        d.brand.establishedText
      ),
    },
    columns: {
      navigationTitle: cleanText(
        raw.columns?.navigationTitle,
        d.columns.navigationTitle
      ),
      brandsTitle: cleanText(raw.columns?.brandsTitle, d.columns.brandsTitle),
      contactTitle: cleanText(raw.columns?.contactTitle, d.columns.contactTitle),
    },
    contact: {
      email: safeEmail,
      phone: cleanText(raw.contact?.phone, d.contact.phone),
    },
    bottomBar: {
      copyright: cleanText(raw.bottomBar?.copyright, d.bottomBar.copyright),
      locations: cleanText(raw.bottomBar?.locations, d.bottomBar.locations),
      environmentalNote: cleanText(
        raw.bottomBar?.environmentalNote,
        d.bottomBar.environmentalNote
      ),
    },
  };
}

const getCachedPublishedNavigation = unstable_cache(
  async () => {
    const [navSetting, publishedPages] = await Promise.all([
      prisma.websiteSetting.findUnique({
        where: { key: NAVIGATION_SETTING_KEY },
        select: { publishedValue: true },
      }),
      prisma.page.findMany({
        where: { status: "PUBLISHED" },
        select: { id: true, slug: true, isHomepage: true },
      }),
    ]);

    const snapshot =
      navSetting?.publishedValue && typeof navSetting.publishedValue === "object"
        ? navSetting.publishedValue
        : await buildRawNavigationSnapshot(prisma);

    return sanitizePublicNavigation(snapshot, publishedPages);
  },
  ["public-site-navigation"],
  {
    revalidate: 60,
    tags: [SITE_CACHE_TAGS.SITE_CHROME, SITE_CACHE_TAGS.NAVIGATION],
  }
);

const getCachedPublishedSettings = unstable_cache(
  async () => {
    const rows = await prisma.websiteSetting.findMany({
      where: { key: { in: ["header", "footer"] } },
      select: { key: true, publishedValue: true },
    });

    const map = new Map(rows.map((r) => [r.key, r.publishedValue]));
    return {
      headerSettings: sanitizeHeaderSettings(map.get("header")),
      footerSettings: sanitizeFooterSettings(map.get("footer")),
    };
  },
  ["public-site-settings"],
  {
    revalidate: 60,
    tags: [SITE_CACHE_TAGS.SITE_CHROME, SITE_CACHE_TAGS.SETTINGS],
  }
);

/**
 * Loads published navigation menus and published website settings for the public layout.
 * Falls back safely to static defaults if the database is unreachable or incomplete.
 */
export async function getPublishedSiteChromeData() {
  try {
    const [navigation, settings] = await Promise.all([
      getCachedPublishedNavigation(),
      getCachedPublishedSettings(),
    ]);

    return {
      source: "database",
      navigation: navigation || null,
      headerSettings: settings?.headerSettings || null,
      footerSettings: settings?.footerSettings || null,
    };
  } catch {
    // Do not expose internal DB errors or credentials; fall back safely to static defaults
    return {
      source: "fallback",
      navigation: null,
      headerSettings: null,
      footerSettings: null,
    };
  }
}
