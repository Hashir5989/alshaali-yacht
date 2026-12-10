import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";

export const HOMEPAGE_CACHE_TAGS = {
  HOMEPAGE: "homepage",
  SECTIONS: "homepage-sections",
  JOURNAL: "journal",
  TESTIMONIALS: "testimonials",
  COMFORTABLE_BOATS: "comfortable-boats",
};

export const DEFAULT_COMFORTABLE_BOATS = {
  isEnabled: true,
  tagline: "Signature Fleet Selection",
  title: "The Most Comfortable Boats.",
  subtitle:
    "Handcrafted in Ajman across luxury flybridge yachts, tactical center consoles, and passenger cruisers — select any vessel to explore full naval specifications.",
  viewAllLabel: "Explore Full Fleet",
  viewAllHref: "/yachts",
  boats: [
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
      sourceUrl: "https://alshaalimarine.com/yacht/asmaraty-77/",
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
      sourceUrl: "https://alshaalimarine.com/yacht/as-40-w/",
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
      sourceUrl: "https://alshaalimarine.com/yacht/as-47-pessenger/",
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
      sourceUrl:
        "https://alshaalimarine.com/yacht/glory-series-40-luxury-yacht-in-uae/",
    },
  ],
};

// Exact static fallback matching the approved demo (used only if DB is unavailable)
export const FALLBACK_HOMEPAGE_SECTIONS = [
  { id: "fallback-hero", sectionKey: "hero", sectionType: "HERO", sortOrder: 1, publishedData: null },
  { id: "fallback-brand-divisions", sectionKey: "brand_divisions", sectionType: "BRAND_DIVISIONS", sortOrder: 2, publishedData: null },
  { id: "fallback-about-us", sectionKey: "about_us", sectionType: "ABOUT_US", sortOrder: 3, publishedData: null },
  { id: "fallback-shipyard-refit", sectionKey: "shipyard_refit", sectionType: "SHIPYARD_REFIT", sortOrder: 4, publishedData: null },
  { id: "fallback-chairman", sectionKey: "chairman", sectionType: "CHAIRMAN", sortOrder: 5, publishedData: null },
  { id: "fallback-journal", sectionKey: "journal_highlights", sectionType: "JOURNAL_HIGHLIGHTS", sortOrder: 6, publishedData: null },
  { id: "fallback-testimonials", sectionKey: "testimonials", sectionType: "TESTIMONIALS", sortOrder: 7, publishedData: null },
  { id: "fallback-cta-video", sectionKey: "cta_video", sectionType: "CTA_VIDEO", sortOrder: 8, publishedData: null },
];

const getCachedSections = unstable_cache(
  async () => {
    const homepage = await prisma.page.findFirst({
      where: { isHomepage: true, status: "PUBLISHED" },
      select: {
        id: true,
        sections: {
          where: {
            isEnabled: true,
            status: "PUBLISHED",
          },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            sectionKey: true,
            sectionType: true,
            sortOrder: true,
            publishedData: true,
          },
        },
      },
    });

    if (!homepage) return null;

    return homepage.sections.filter(
      (s) => s.publishedData && typeof s.publishedData === "object"
    );
  },
  ["public-homepage-sections"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.HOMEPAGE, HOMEPAGE_CACHE_TAGS.SECTIONS],
  }
);

const getCachedPublishedArticles = unstable_cache(
  async () => {
    const rows = await prisma.journalArticle.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      take: 12,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        dateLabel: true,
        readTime: true,
        excerpt: true,
        featuredImage: {
          select: { url: true, altText: true },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      date: row.dateLabel,
      readTime: row.readTime,
      excerpt: row.excerpt,
      image: row.featuredImage?.url || "/media/news/news-asmaraty-speed.jpg",
      imageAlt: row.featuredImage?.altText || row.title,
    }));
  },
  ["public-homepage-journal"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.HOMEPAGE, HOMEPAGE_CACHE_TAGS.JOURNAL],
  }
);

const getCachedPublishedTestimonials = unstable_cache(
  async () => {
    return prisma.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        clientType: true,
        vessel: true,
        location: true,
        rating: true,
        iconName: true,
        message: true,
        highlight: true,
      },
    });
  },
  ["public-homepage-testimonials"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.HOMEPAGE, HOMEPAGE_CACHE_TAGS.TESTIMONIALS],
  }
);

const getCachedComfortableBoats = unstable_cache(
  async () => {
    const setting = await prisma.websiteSetting.findUnique({
      where: { key: "comfortable_boats" },
      select: { publishedValue: true },
    });
    if (
      setting?.publishedValue &&
      typeof setting.publishedValue === "object"
    ) {
      return setting.publishedValue;
    }
    return DEFAULT_COMFORTABLE_BOATS;
  },
  ["public-homepage-comfortable-boats"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.HOMEPAGE, HOMEPAGE_CACHE_TAGS.COMFORTABLE_BOATS],
  }
);

export async function getPublishedHomepageData() {
  try {
    const [sections, articles, testimonials, comfortableBoats] =
      await Promise.all([
        getCachedSections(),
        getCachedPublishedArticles(),
        getCachedPublishedTestimonials(),
        getCachedComfortableBoats(),
      ]);

    if (!sections) {
      return {
        source: "fallback",
        sections: FALLBACK_HOMEPAGE_SECTIONS,
        articles: null,
        testimonials: null,
        comfortableBoats: DEFAULT_COMFORTABLE_BOATS,
      };
    }

    return {
      source: "database",
      sections,
      articles,
      testimonials,
      comfortableBoats: comfortableBoats || DEFAULT_COMFORTABLE_BOATS,
    };
  } catch {
    // Do not expose internal DB errors or credentials; fall back safely to static demo content
    return {
      source: "fallback",
      sections: FALLBACK_HOMEPAGE_SECTIONS,
      articles: null,
      testimonials: null,
      comfortableBoats: DEFAULT_COMFORTABLE_BOATS,
    };
  }
}
