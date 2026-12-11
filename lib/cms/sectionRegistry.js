import { SECTION_SCHEMAS } from "@/lib/validators/sections";

export const SECTION_REGISTRY = Object.freeze({
  HERO: {
    type: "HERO",
    label: "Cinematic Hero",
    defaultData: {
      videoUrl: "/media/hero-yacht.mp4",
      posterUrl: "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
      eyebrow: "Al Shaali Marine",
      titleLine1: "Crafting Luxury",
      titleLine2: "Navigating Innovation",
      body: "Discover Al Shaali Marine craftsmanship in Ajman, United Arab Emirates.",
      primaryCta: { label: "Explore Fleet", href: "#brands" },
      secondaryCta: {
        label: "Sea Trial Enquiry",
        action: "ENQUIRY_MODAL",
        href: "/contact",
        preselectedYacht: "Flagship Consultation",
      },
      locationStamp: "EST. 1979 · AJMAN, UAE",
      scrollCueLabel: "Scroll to Explore",
    },
    schema: SECTION_SCHEMAS.HERO,
    publicComponent: "CinematicHeroExperience",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewHero",
    compatibility: Object.freeze({
      homepage: true,
      standard: false,
      landing: true,
    }),
  },
  ABOUT_EDITORIAL: {
    type: "ABOUT_EDITORIAL",
    label: "About Editorial",
    defaultData: {
      layout: "SPLIT_LEFT",
      eyebrow: "",
      title: "Content required from client",
      body: "Content required from client",
      sourceUrl: "",
      imageUrl: "",
      imageAlt: "",
      clientPlaceholder: "Content required from client",
      items: [],
    },
    schema: SECTION_SCHEMAS.ABOUT_EDITORIAL,
    publicComponent: "AboutEditorialSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "AboutEditorialSection",
    compatibility: Object.freeze({
      homepage: false,
      standard: true,
      landing: true,
    }),
  },
  BRAND_DIVISIONS: {
    type: "BRAND_DIVISIONS",
    label: "Brand Divisions",
    defaultData: {
      tagline: "Al Shaali Marine Group Divisions",
      title: "Engineered for Distinction",
      subtitleLines: ["Our specialized yacht brands"],
      items: [
        {
          id: "brand",
          name: "Al Shaali Marine",
          division: "Marine",
          tagline: "Shipbuilding Excellence",
          badge: "Yacht Division",
          logoUrl: "/assets/al-shaali-logo.png",
          href: "/",
        },
      ],
    },
    schema: SECTION_SCHEMAS.BRAND_DIVISIONS,
    publicComponent: "BrandDivisionsSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewBrandDivisions",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  ABOUT_US: {
    type: "ABOUT_US",
    label: "About Us",
    defaultData: {
      tagline: "About Al Shaali Marine",
      title: "Crafting Arabian Maritime Mastery",
      paragraphs: ["Al Shaali Marine brings decades of maritime craft to every vessel."],
      pillars: [
        {
          icon: "Compass",
          title: "Engineering",
          desc: "Naval architecture and in-house design.",
        },
      ],
      cta: { label: "Learn More", href: "/about" },
      backgroundImageUrl: "/assets/contour-bg.png",
      featureImageUrl: "/media/yachts/yacht-refit-feature.jpg",
      featureImageAlt: "Al Shaali Marine",
      milestoneBadge: { value: "1979", label: "Pioneering Est. Date" },
      inscriptionBox: {
        title: "Handcrafted in Ajman",
        subtitle: "Lloyd's registered",
        statBadge: "UAE",
      },
    },
    schema: SECTION_SCHEMAS.ABOUT_US,
    publicComponent: "AboutUsHomeSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewAboutUs",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  SHIPYARD_REFIT: {
    type: "SHIPYARD_REFIT",
    label: "Shipyard & Refit",
    defaultData: {
      tagline: "Ajman Shipyard",
      title: "Where Master Shipwrights Bring Dreams to Water",
      subtitle: "Precision shipbuilding and refit expertise.",
      galleryImages: [
        {
          imageUrl: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
          alt: "Al Shaali Marine shipyard",
        },
      ],
      featureTitle: "Factory-backed marine refit",
      featureDescription: "Comprehensive maintenance and refit support.",
      capabilities: [
        {
          icon: "Anchor",
          title: "Shipyard Services",
          desc: "Professional marine support.",
        },
      ],
      primaryCta: { label: "Explore Shipyard", href: "/refit" },
      secondaryCta: {
        label: "Request Yacht Service",
        action: "ENQUIRY_MODAL",
        href: "/contact",
        preselectedYacht: "Refit Enquiry",
      },
    },
    schema: SECTION_SCHEMAS.SHIPYARD_REFIT,
    publicComponent: "ShipyardRefitSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewShipyardRefit",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  CHAIRMAN: {
    type: "CHAIRMAN",
    label: "Chairman",
    defaultData: {
      tagline: "Leadership",
      title: "Words of the Founders & Chairmen",
      headerBadge: { label: "Founder & Chairman", year: "1979" },
      leader: {
        name: "Al Shaali Marine",
        role: "Chairman",
        tagline: "Maritime heritage",
        quote: "Our commitment to maritime excellence endures.",
        bio: "Al Shaali Marine shipbuilding leadership.",
        imageUrl: "/assets/abdullah-al-shaali.webp",
        imageAlt: "Al Shaali Marine Chairman",
      },
    },
    schema: SECTION_SCHEMAS.CHAIRMAN,
    publicComponent: "ChairmanSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewChairman",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  JOURNAL_HIGHLIGHTS: {
    type: "JOURNAL_HIGHLIGHTS",
    label: "Journal Highlights",
    defaultData: {
      tagline: "Shipyard Dispatches",
      title: "News & Shipyard Dispatches",
      subtitle: "Discover the latest vessel launches and shipyard milestones.",
      viewAllLabel: "View All Dispatches",
      viewAllHref: "/news",
      readArticleLabel: "Read Full Article",
      maxArticles: 3,
    },
    schema: SECTION_SCHEMAS.JOURNAL_HIGHLIGHTS,
    publicComponent: "JournalHomeSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewJournal",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  TESTIMONIALS: {
    type: "TESTIMONIALS",
    label: "Testimonials",
    defaultData: {
      tagline: "Owner Feedback",
      title: "Words from Our Owners & Captains",
      subtitle: "Reflections from yacht owners, captains and marine professionals.",
      verifiedBadgeLabel: "Verified Commission",
      milestoneLabel: "Vessel Milestone",
      autoplayDurationMs: 5000,
    },
    schema: SECTION_SCHEMAS.TESTIMONIALS,
    publicComponent: "TestimonialCarouselSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewTestimonials",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
  CTA_VIDEO: {
    type: "CTA_VIDEO",
    label: "CTA Video",
    defaultData: {
      videoUrl: "/media/hero-yacht.mp4",
      posterUrl: "/media/yachts/calm-sea.png",
      tagline: "Contact",
      title: "Come and talk to us in Ajman or Dubai",
      subtitle: "Speak with our naval architects and shipyard directors.",
      primaryCta: {
        label: "Request Private Consultation",
        action: "ENQUIRY_MODAL",
        href: "/contact",
      },
      phoneDisplay: "+971 6 742 2222",
      phoneHref: "tel:+97167422222",
    },
    schema: SECTION_SCHEMAS.CTA_VIDEO,
    publicComponent: "CtaVideoSection",
    adminEditor: "SectionFieldsForm",
    previewComponent: "PreviewCtaVideo",
    compatibility: Object.freeze({
      homepage: true,
      standard: true,
      landing: true,
    }),
  },
});

export const REGISTERED_SECTION_TYPES = Object.freeze(
  Object.keys(SECTION_REGISTRY)
);

export function getSectionRegistryEntry(sectionType) {
  return SECTION_REGISTRY[sectionType] || null;
}

export function getCompatibleSectionTypes(template, isHomepage = false) {
  const normalizedTemplate =
    typeof template === "string" ? template.toUpperCase() : "STANDARD";

  return REGISTERED_SECTION_TYPES.filter((type) => {
    const compatibility = SECTION_REGISTRY[type].compatibility;
    if (isHomepage) return compatibility.homepage;
    if (normalizedTemplate === "LANDING") return compatibility.landing;
    if (normalizedTemplate === "STANDARD") return compatibility.standard;
    return false;
  });
}

export function isSectionCompatibleWithTemplate(
  sectionType,
  template,
  isHomepage = false
) {
  const entry = getSectionRegistryEntry(sectionType);
  if (!entry) return false;
  if (isHomepage) return entry.compatibility.homepage;

  const normalizedTemplate =
    typeof template === "string" ? template.toUpperCase() : "STANDARD";
  if (normalizedTemplate === "LANDING") return entry.compatibility.landing;
  if (normalizedTemplate === "STANDARD") return entry.compatibility.standard;
  return false;
}

export function validateRegisteredSectionData(sectionType, data) {
  const entry = getSectionRegistryEntry(sectionType);
  if (!entry) {
    return {
      success: false,
      error: new Error(`Unsupported section type: ${sectionType}`),
    };
  }
  return entry.schema.safeParse(data);
}
