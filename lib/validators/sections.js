import { z } from "zod";

const nonEmptyString = (label) =>
  z.string().trim().min(1, `${label} is required`);

const mediaPathSchema = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      `${label} must be a valid relative path or URL`
    );

const optionalMediaPathSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) =>
      !val ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Image URL must be a valid relative path or URL"
  );

const optionalSourceUrlSchema = z
  .string()
  .trim()
  .optional()
  .refine((value) => !value || /^https?:\/\/\S+$/i.test(value), "Enter a valid source URL");

const googleMapsEmbedUrlSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) =>
      !value ||
      /^https:\/\/www\.google\.com\/maps\?(?=.*(?:^|&)output=embed(?:&|$)).+$/i.test(
        value
      ),
    "Use a secure Google Maps embed URL"
  );

const hrefSchema = z
  .string()
  .trim()
  .min(1, "Link URL is required")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("#") ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("tel:") ||
      val.startsWith("mailto:"),
    "Invalid destination URL"
  );

// 1. CinematicHeroExperience
export const heroSectionSchema = z.object({
  videoUrl: mediaPathSchema("Background video URL"),
  posterUrl: mediaPathSchema("Poster image URL"),
  eyebrow: nonEmptyString("Hero eyebrow"),
  titleLine1: nonEmptyString("Headline line 1"),
  titleLine2: nonEmptyString("Headline line 2"),
  body: nonEmptyString("Hero narrative"),
  primaryCta: z.object({
    label: nonEmptyString("Primary button label"),
    href: hrefSchema,
  }),
  secondaryCta: z.object({
    label: nonEmptyString("Secondary button label"),
    action: z.enum(["ENQUIRY_MODAL", "LINK"]).default("ENQUIRY_MODAL"),
    href: hrefSchema.optional(),
    preselectedYacht: z.string().trim().optional(),
  }),
  locationStamp: nonEmptyString("Location stamp"),
  scrollCueLabel: nonEmptyString("Scroll cue label"),
});

export const aboutEditorialSectionSchema = z.object({
  layout: z.enum([
    "HERO",
    "INTRO",
    "HISTORY",
    "TIMELINE",
    "FOUNDER",
    "SHIPYARD",
    "MAP",
    "CONTACT",
    "SPLIT_LEFT",
    "SPLIT_RIGHT",
    "IMAGE_BLEED",
    "CREDENTIALS",
    "REGIONS",
    "VALUES",
    "CLOSING",
  ]),
  eyebrow: z.string().trim().optional(),
  title: nonEmptyString("Section title"),
  body: z.string().trim().optional(),
  founderName: z.string().trim().optional(),
  founderRole: z.string().trim().optional(),
  pullQuoteLabel: z.string().trim().optional(),
  pullQuote: z.string().trim().optional(),
  mapOriginLabel: z.string().trim().optional(),
  mapEmbedUrl: googleMapsEmbedUrlSchema,
  videoUrl: optionalMediaPathSchema,
  posterUrl: optionalMediaPathSchema,
  demoStatus: z.string().trim().optional(),
  approvalStatus: z.enum(["DRAFT", "IN_REVIEW", "APPROVED"]).optional(),
  focalPoint: z.string().trim().optional(),
  sourceUrl: optionalSourceUrlSchema,
  imageUrl: optionalMediaPathSchema,
  imageAlt: z.string().trim().optional(),
  clientPlaceholder: z.string().trim().optional(),
  profiles: z
    .array(
      z.object({
        name: nonEmptyString("Profile name"),
        role: nonEmptyString("Profile role"),
        bio: z.string().trim().optional(),
        imageUrl: optionalMediaPathSchema,
        imageAlt: z.string().trim().optional(),
        demoStatus: z.string().trim().optional(),
      })
    )
    .optional(),
  items: z
    .array(
      z.object({
        label: nonEmptyString("Item label"),
        year: z.string().trim().optional(),
        description: z.string().trim().optional(),
        imageUrl: optionalMediaPathSchema,
        imageAlt: z.string().trim().optional(),
      })
    )
    .optional(),
  cta: z
    .object({
      label: nonEmptyString("Button label"),
      href: hrefSchema,
    })
    .optional(),
  secondaryCta: z
    .object({
      label: nonEmptyString("Secondary button label"),
      href: hrefSchema,
    })
    .optional(),
});

// 2. BrandDivisionsSection
export const brandDivisionItemSchema = z.object({
  id: nonEmptyString("Brand ID"),
  name: nonEmptyString("Brand name"),
  division: nonEmptyString("Division"),
  tagline: nonEmptyString("Tagline"),
  badge: nonEmptyString("Badge"),
  logoUrl: mediaPathSchema("Brand logo URL"),
  href: hrefSchema,
});

export const brandDivisionsSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  subtitleLines: z
    .array(nonEmptyString("Subtitle line"))
    .min(1, "At least one subtitle line is required"),
  items: z
    .array(brandDivisionItemSchema)
    .min(1, "At least one brand division is required"),
});

// 3. AboutUsHomeSection
export const aboutUsSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  paragraphs: z
    .array(nonEmptyString("Paragraph"))
    .min(1, "At least one paragraph is required"),
  pillars: z
    .array(
      z.object({
        icon: z.enum(["Compass", "Anchor", "ShieldCheck"]),
        title: nonEmptyString("Pillar title"),
        desc: nonEmptyString("Pillar description"),
      })
    )
    .min(1, "At least one pillar is required"),
  cta: z.object({
    label: nonEmptyString("CTA label"),
    href: hrefSchema,
  }),
  backgroundImageUrl: mediaPathSchema("Background contour map image"),
  featureImageUrl: mediaPathSchema("Feature image URL"),
  featureImageAlt: nonEmptyString("Feature image alt text"),
  milestoneBadge: z.object({
    value: nonEmptyString("Milestone value"),
    label: nonEmptyString("Milestone label"),
  }),
  inscriptionBox: z.object({
    title: nonEmptyString("Inscription title"),
    subtitle: nonEmptyString("Inscription subtitle"),
    statBadge: nonEmptyString("Stat badge"),
  }),
});

// 4. ShipyardRefitSection
export const shipyardRefitSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  subtitle: nonEmptyString("Section subtitle"),
  galleryImages: z
    .array(
      z.object({
        imageUrl: mediaPathSchema("Gallery image URL"),
        alt: z.string().trim(),
        badge: z.string().trim().optional(),
      })
    )
    .min(1, "At least one shipyard image is required"),
  featureTitle: nonEmptyString("Feature heading"),
  featureDescription: nonEmptyString("Feature description"),
  capabilities: z
    .array(
      z.object({
        icon: z.enum(["Anchor", "Wrench", "ShieldCheck", "Compass"]),
        title: nonEmptyString("Capability title"),
        desc: nonEmptyString("Capability description"),
      })
    )
    .min(1, "At least one capability is required"),
  primaryCta: z.object({
    label: nonEmptyString("Primary CTA label"),
    href: hrefSchema,
  }),
  secondaryCta: z.object({
    label: nonEmptyString("Secondary CTA label"),
    action: z.enum(["ENQUIRY_MODAL", "LINK"]).default("ENQUIRY_MODAL"),
    href: hrefSchema.optional(),
    preselectedYacht: z.string().trim().optional(),
  }),
});

// 5. ChairmanSection
export const chairmanSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  headerBadge: z.object({
    label: nonEmptyString("Header badge label"),
    year: nonEmptyString("Header badge year"),
  }),
  leader: z.object({
    name: nonEmptyString("Leader name"),
    role: nonEmptyString("Leader role"),
    tagline: nonEmptyString("Leader tagline"),
    quote: nonEmptyString("Leader quote"),
    bio: nonEmptyString("Leader biography"),
    imageUrl: mediaPathSchema("Portrait image URL"),
    imageAlt: nonEmptyString("Portrait image alt text"),
  }),
});

// 6. JournalHomeSection
export const journalHighlightsSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  subtitle: nonEmptyString("Section subtitle"),
  viewAllLabel: nonEmptyString("View all label"),
  viewAllHref: hrefSchema,
  readArticleLabel: nonEmptyString("Read article label"),
  maxArticles: z.number().int().min(1).max(12).default(3),
});

// 7. TestimonialCarouselSection
export const testimonialsSectionSchema = z.object({
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  subtitle: nonEmptyString("Section subtitle"),
  verifiedBadgeLabel: nonEmptyString("Verified commission label"),
  milestoneLabel: nonEmptyString("Vessel milestone label"),
  autoplayDurationMs: z.number().int().min(1500).max(30000).default(5000),
});

// 8. CtaVideoSection
export const ctaVideoSectionSchema = z.object({
  videoUrl: mediaPathSchema("Background video URL"),
  posterUrl: mediaPathSchema("Poster image URL"),
  tagline: nonEmptyString("Section tagline"),
  title: nonEmptyString("Section title"),
  subtitle: nonEmptyString("Section subtitle"),
  primaryCta: z.object({
    label: nonEmptyString("Primary CTA label"),
    action: z.enum(["ENQUIRY_MODAL", "LINK"]).default("ENQUIRY_MODAL"),
    href: hrefSchema.optional(),
  }),
  phoneDisplay: nonEmptyString("Display phone number"),
  phoneHref: hrefSchema,
});

export const SECTION_SCHEMAS = {
  HERO: heroSectionSchema,
  ABOUT_EDITORIAL: aboutEditorialSectionSchema,
  BRAND_DIVISIONS: brandDivisionsSectionSchema,
  ABOUT_US: aboutUsSectionSchema,
  SHIPYARD_REFIT: shipyardRefitSectionSchema,
  CHAIRMAN: chairmanSectionSchema,
  JOURNAL_HIGHLIGHTS: journalHighlightsSectionSchema,
  TESTIMONIALS: testimonialsSectionSchema,
  CTA_VIDEO: ctaVideoSectionSchema,
};

export function validateSectionData(sectionType, data) {
  const schema = SECTION_SCHEMAS[sectionType];
  if (!schema) {
    return {
      success: false,
      error: new Error(`Unsupported section type: ${sectionType}`),
    };
  }
  return schema.safeParse(data);
}
