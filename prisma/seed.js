const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

// Load .env.local if running directly via `node prisma/seed.js` or `prisma db seed`
function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: "dashboard.view", description: "View CMS dashboard" },
  { key: "pages.read", description: "View pages and drafts" },
  { key: "pages.write", description: "Create and edit draft pages" },
  { key: "pages.publish", description: "Publish and unpublish pages" },
  { key: "pages.delete", description: "Delete pages" },
  { key: "sections.manage", description: "Edit, reorder, enable/disable sections" },
  { key: "sections.publish", description: "Publish section changes and restore revisions" },
  { key: "media.read", description: "Browse media library" },
  { key: "media.upload", description: "Upload and edit media assets" },
  { key: "media.delete", description: "Delete unused media assets" },
  { key: "navigation.manage", description: "Manage header and footer menus" },
  { key: "settings.manage", description: "Manage footer and global site settings" },
  { key: "seo.manage", description: "Edit SEO metadata and sitemap flags" },
  { key: "journal.manage", description: "Manage journal articles and dispatches" },
  { key: "testimonials.manage", description: "Manage owner and captain testimonials" },
  { key: "users.manage", description: "Manage CMS users and role assignments" },
];

const ROLE_DEFINITIONS = [
  {
    name: "SUPER_ADMIN",
    description: "Full system access including user, role, publishing, and settings management.",
    permissions: PERMISSIONS.map((p) => p.key),
  },
  {
    name: "ADMIN",
    description: "Full content, publishing, navigation, media, SEO, and settings management.",
    permissions: PERMISSIONS.filter((p) => p.key !== "users.manage").map((p) => p.key),
  },
  {
    name: "EDITOR",
    description: "Create and edit draft content, upload media, and manage journal/testimonials.",
    permissions: [
      "dashboard.view",
      "pages.read",
      "pages.write",
      "sections.manage",
      "media.read",
      "media.upload",
      "journal.manage",
      "testimonials.manage",
    ],
  },
];

const MEDIA_ASSETS = [
  {
    filename: "al-shaali-logo.png",
    originalName: "al-shaali-logo.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/assets/al-shaali-logo.png",
    storageKey: "public/assets/al-shaali-logo.png",
    altText: "Al Shaali Marine",
    title: "Al Shaali Marine Logo (Light)",
  },
  {
    filename: "al-shaali-logo-dark.png",
    originalName: "al-shaali-logo-dark.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/assets/al-shaali-logo-dark.png",
    storageKey: "public/assets/al-shaali-logo-dark.png",
    altText: "Al Shaali Marine",
    title: "Al Shaali Marine Logo (Dark)",
  },
  {
    filename: "brand-asmaraty.png",
    originalName: "brand-asmaraty.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/assets/brand-asmaraty.png",
    storageKey: "public/assets/brand-asmaraty.png",
    altText: "Asmaraty Yachts",
    title: "Asmaraty Brand Logo",
  },
  {
    filename: "brand-glory.png",
    originalName: "brand-glory.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/assets/brand-glory.png",
    storageKey: "public/assets/brand-glory.png",
    altText: "Glory Power Boats",
    title: "Glory Brand Logo",
  },
  {
    filename: "brand-warrior.svg",
    originalName: "brand-warrior.svg",
    mimeType: "image/svg+xml",
    mediaType: "IMAGE",
    url: "/assets/brand-warrior.svg",
    storageKey: "public/assets/brand-warrior.svg",
    altText: "Warrior Center Console",
    title: "Warrior Brand Logo",
  },
  {
    filename: "hero-yacht.mp4",
    originalName: "hero-yacht.mp4",
    mimeType: "video/mp4",
    mediaType: "VIDEO",
    url: "/media/hero-yacht.mp4",
    storageKey: "public/media/hero-yacht.mp4",
    altText: "Al Shaali Marine Flagship Yacht at Sea",
    title: "Homepage Hero & CTA Background Video",
  },
  {
    filename: "ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
    originalName: "ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
    storageKey: "public/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
    altText: "Al Shaali Marine Superyacht Hero Poster",
    title: "Hero Video Poster Frame",
  },
  {
    filename: "contour-map-bg.webp",
    originalName: "contour-map-bg.webp",
    mimeType: "image/webp",
    mediaType: "IMAGE",
    url: "/assets/contour-map-bg.webp",
    storageKey: "public/assets/contour-map-bg.webp",
    altText: "Topographical Nautical Contour Map",
    title: "About Us Contour Map Background",
  },
  {
    filename: "about-crafting-mastery.jpg",
    originalName: "about-crafting-mastery.jpg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/yachts/about-crafting-mastery.jpg",
    storageKey: "public/media/yachts/about-crafting-mastery.jpg",
    altText: "Al Shaali Marine - Crafting Arabian Maritime Mastery for Over Four Decades",
    title: "About Us Feature Image",
  },
  {
    filename: "sweet-maryi-52m-yacht-refit-athens.png",
    originalName: "sweet-maryi-52m-yacht-refit-athens.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
    storageKey: "public/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
    altText: "Ajman Drydock Haul-out",
    title: "Shipyard Refit Image 1",
  },
  {
    filename: "sweet-maryi-52m-refit.jpeg",
    originalName: "sweet-maryi-52m-refit.jpeg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/yachts/sweet-maryi-52m-refit.jpeg",
    storageKey: "public/media/yachts/sweet-maryi-52m-refit.jpeg",
    altText: "Ajman Shipyard Refit Facility",
    title: "Shipyard Refit Image 2",
  },
  {
    filename: "abdullah-al-shaali.webp",
    originalName: "abdullah-al-shaali.webp",
    mimeType: "image/webp",
    mediaType: "IMAGE",
    url: "/assets/abdullah-al-shaali.webp",
    storageKey: "public/assets/abdullah-al-shaali.webp",
    altText: "ABDULLAH AL SHAALI - FOUNDER & CHAIRMAN",
    title: "Abdullah Al Shaali Portrait",
  },
  {
    filename: "news-asmaraty-speed.jpg",
    originalName: "news-asmaraty-speed.jpg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/news/news-asmaraty-speed.jpg",
    storageKey: "public/media/news/news-asmaraty-speed.jpg",
    altText: "Al Shaali Marine Unveils Flagship AS 130 Tri-Deck Superyacht Concept",
    title: "News - AS 130 Unveiling",
  },
  {
    filename: "news-burj-al-arab.jpg",
    originalName: "news-burj-al-arab.jpg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/news/news-burj-al-arab.jpg",
    storageKey: "public/media/news/news-burj-al-arab.jpg",
    altText: "Al Shaali Marine Showcases Fleet at Dubai International Boat Show",
    title: "News - Dubai Boat Show 2026",
  },
  {
    filename: "news-cruiser-yacht.jpg",
    originalName: "news-cruiser-yacht.jpg",
    mimeType: "image/jpeg",
    mediaType: "IMAGE",
    url: "/media/news/news-cruiser-yacht.jpg",
    storageKey: "public/media/news/news-cruiser-yacht.jpg",
    altText: "Ajman Shipyard Expands Marine Boat Hoist & Alexseal Spray Facilities",
    title: "News - Ajman Shipyard Expansion",
  },
  {
    filename: "calm-sea.png",
    originalName: "calm-sea.png",
    mimeType: "image/png",
    mediaType: "IMAGE",
    url: "/media/yachts/calm-sea.png",
    storageKey: "public/media/yachts/calm-sea.png",
    altText: "Calm Arabian Gulf Waters",
    title: "CTA Video Poster Image",
  },
];

const HOMEPAGE_SECTIONS = [
  {
    sectionKey: "hero",
    sectionType: "HERO",
    sortOrder: 1,
    data: {
      videoUrl: "/media/hero-yacht.mp4",
      posterUrl: "/media/yachts/ea4e54_76f5e127f2b94afeb48cce9d48a57fb6f000.jpg",
      eyebrow: "Al Shaali Marine Group · Gulf Yacht Manufacturer · Est. 1979",
      titleLine1: "Crafting Luxury,",
      titleLine2: "Navigating Innovation.",
      body: "A luxury yacht is thousands of decisions, sculpted over years by master shipwrights who have to trust one another. Here in UAE, every hull answers to five decades of continuous Emirati composite shipbuilding mastery.",
      primaryCta: {
        label: "Explore 2026 Fleet",
        href: "#brands",
      },
      secondaryCta: {
        label: "Sea Trial Enquiry",
        action: "ENQUIRY_MODAL",
        preselectedYacht: "Flagship Consultation",
      },
      locationStamp: "EST. 1979 · AJMAN, UAE",
      scrollCueLabel: "Scroll to Explore",
    },
  },
  {
    sectionKey: "brand_divisions",
    sectionType: "BRAND_DIVISIONS",
    sortOrder: 2,
    data: {
      tagline: "Al Shaali Marine Group Divisions",
      title: "Engineered for Distinction.",
      subtitleLines: [
        "Our fleet encompasses three specialized, world-class brands engineered for every maritime calling delivering bespoke luxury superyachts, ",
        "dynamic offshore powerboats, and tactical tournament center consoles.",
      ],
      items: [
        {
          id: "asmaraty",
          name: "Asmaraty",
          division: "Yachts",
          tagline: "Life of Superyacht Luxury",
          badge: "Superyachts & Custom Builds",
          logoUrl: "/assets/brand-asmaraty.png",
          href: "/#fleet",
        },
        {
          id: "glory",
          name: "Glory",
          division: "Power Boats",
          tagline: "Power & Offshore Performance",
          badge: "High-Performance Cruisers",
          logoUrl: "/assets/brand-glory.png",
          href: "/new-build",
        },
        {
          id: "warrior",
          name: "Warrior",
          division: "Center Console",
          tagline: "Tactical Center Consoles",
          badge: "Tournament Center Consoles",
          logoUrl: "/assets/brand-warrior.svg",
          href: "/projects",
        },
      ],
    },
  },
  {
    sectionKey: "about_us",
    sectionType: "ABOUT_US",
    sortOrder: 3,
    data: {
      tagline: "About Al Shaali Marine · Est. 1979 · Ajman, UAE",
      title: "Crafting Arabian Maritime Mastery for Over Four Decades.",
      paragraphs: [
        "Founded in 1979 in the historic maritime Emirate of Ajman, Al Shaali Marine stands as a pioneer of Arabian composite shipbuilding. What began as an ambitious pursuit of engineering vessels capable of mastering the demanding waters of the Arabian Gulf has expanded into a world-class 45,000 sqm shipyard group.",
        "From custom tri-deck superyachts to offshore high-speed cruisers and tactical patrol vessels, every hull embodies rigorous composite laminating standards, Lloyd’s-compliant naval architecture, and Emirati hospitality. With over 1,200 vessels navigating global seas, our legacy is built on unyielding integrity.",
      ],
      pillars: [
        {
          icon: "Compass",
          title: "In-House Design",
          desc: "Naval architecture & CFD hull modeling",
        },
        {
          icon: "Anchor",
          title: "1,200+ Hulls",
          desc: "Delivered to owners across 32 nations",
        },
        {
          icon: "ShieldCheck",
          title: "45,000 sqm Yard",
          desc: "Ajman drydock, refit & climate halls",
        },
      ],
      cta: {
        label: "Connect With Our Ajman Shipyard",
        href: "/contact",
      },
      backgroundImageUrl: "/assets/contour-map-bg.webp",
      featureImageUrl: "/media/yachts/about-crafting-mastery.jpg",
      featureImageAlt: "Al Shaali Marine - Crafting Arabian Maritime Mastery for Over Four Decades",
      milestoneBadge: {
        value: "1979",
        label: "Pioneering Est. Date",
      },
      inscriptionBox: {
        title: "Handcrafted in Ajman, UAE",
        subtitle: "Lloyd's Register Compliant Superyachts",
        statBadge: "45Y",
      },
    },
  },
  {
    sectionKey: "shipyard_refit",
    sectionType: "SHIPYARD_REFIT",
    sortOrder: 4,
    data: {
      tagline: "45,000 SQM Shipbuilding & Drydock Atelier",
      title: "Where Master Shipwrights Bring Dreams to Water.",
      subtitle:
        "Spanning over 45,000 square metres on the Arabian Gulf, our Ajman drydocks unite 45 years of composite shipbuilding innovation, high-tonnage haul-outs, and bespoke refit engineering.",
      galleryImages: [
        {
          imageUrl: "/media/yachts/sweet-maryi-52m-yacht-refit-athens.png",
          alt: "Ajman Drydock Haul-out",
          badge: "Ajman Drydock Haul-out",
        },
        {
          imageUrl: "/media/yachts/sweet-maryi-52m-refit.jpeg",
          alt: "",
          badge: "",
        },
      ],
      featureTitle: "Every season counts. We ensure your vessel is back at sea without delay.",
      featureDescription:
        "Whether conducting routine annual maintenance, complete engine repowering with MTU or Caterpillar certified technicians, or an ambitious multi-deck interior reconstruction, Al Shaali Marine delivers unyielding German-grade engineering with Emirati hospitality.",
      capabilities: [
        {
          icon: "Anchor",
          title: "Precision Slipway & Boat Hoist Haul-Out",
          desc: "Dedicated boat hoists and specialized slipway handling to haul out and launch custom yachts safely without hull stress.",
        },
        {
          icon: "Wrench",
          title: "Climate-Controlled Alexseal Paint Sheds",
          desc: "Dust-free, humidity-regulated spray environments producing mirror-finish superyacht topcoats.",
        },
        {
          icon: "ShieldCheck",
          title: "World Class Certification & Classification",
          desc: "Full statutory survey renewal, thickness testing, naval architecture recertification, and sea trials.",
        },
        {
          icon: "Compass",
          title: "First-Grade Burmese Teak Decking",
          desc: "In-house joinery artisans laying continuous quarter-sawn Burmese teak with vacuum bonding.",
        },
      ],
      primaryCta: {
        label: "Explore Shipyard",
        href: "/refit",
      },
      secondaryCta: {
        label: "Request Yacht Service",
        action: "ENQUIRY_MODAL",
        preselectedYacht: "Shipyard Refit Slot",
      },
    },
  },
  {
    sectionKey: "chairman",
    sectionType: "CHAIRMAN",
    sortOrder: 5,
    data: {
      tagline: "Visionary Leadership & Heritage",
      title: "Words of the Founders & Chairmen.",
      headerBadge: {
        label: "Founder & Chairman",
        year: "· 1979",
      },
      leader: {
        name: "ABDULLAH AL SHAALI",
        role: "FOUNDER & CHAIRMAN",
        tagline: "FOUNDER’S VISION · ENDURING HERITAGE",
        quote:
          "When we laid our first keel in 1979, our ambition was to show the world the true depth of Arabian maritime mastery. We do not simply engineer yachts; we sculpt living legends that honor the sea with uncompromising elegance, daring innovation, and enduring strength.",
        bio: "Pioneered modern luxury yacht construction in the Arabian Gulf, establishing Al Shaali Marine as a distinguished international symbol of bespoke naval craftsmanship for more than four decades.",
        imageUrl: "/assets/abdullah-al-shaali.webp",
        imageAlt: "ABDULLAH AL SHAALI - FOUNDER & CHAIRMAN",
      },
    },
  },
  {
    sectionKey: "journal_highlights",
    sectionType: "JOURNAL_HIGHLIGHTS",
    sortOrder: 6,
    data: {
      tagline: "The Logbook · Latest News & Dispatches",
      title: "News & Shipyard Dispatches.",
      subtitle:
        "Discover our newest vessel launches, shipyard expansions in Ajman, international yacht show appearances, and engineering milestones.",
      viewAllLabel: "View All Dispatches",
      viewAllHref: "/news",
      readArticleLabel: "Read Full Article",
      maxArticles: 3,
    },
  },
  {
    sectionKey: "testimonials",
    sectionType: "TESTIMONIALS",
    sortOrder: 7,
    data: {
      tagline: "Owner Feedback · Verified Commissions",
      title: "Words from Our Owners & Captains.",
      subtitle:
        "Authentic reflections from discerning yacht owners, master mariners, and charter directors who navigate our vessels across global waters.",
      verifiedBadgeLabel: "VERIFIED COMMISSION",
      milestoneLabel: "Vessel Milestone",
      autoplayDurationMs: 5000,
    },
  },
  {
    sectionKey: "cta_video",
    sectionType: "CTA_VIDEO",
    sortOrder: 8,
    data: {
      videoUrl: "/media/hero-yacht.mp4",
      posterUrl: "/media/yachts/calm-sea.png",
      tagline: "Private Commission & Drydock Inquiries",
      title: "Come and talk to us in Ajman or Dubai.",
      subtitle:
        "Our master naval architects and shipyard directors are available for private consultations at our Ajman headquarters or at Dubai Harbour Marina.",
      primaryCta: {
        label: "Request Private Consultation",
        action: "ENQUIRY_MODAL",
      },
      phoneDisplay: "+971 6 742 2222",
      phoneHref: "tel:+97167422222",
    },
  },
];

const JOURNAL_ARTICLES = [
  {
    slug: "as-130-unveiling",
    title: "Al Shaali Marine Unveils Flagship AS 130 Tri-Deck Superyacht Concept",
    category: "New Build",
    dateLabel: "November 2026",
    readTime: "4 Min Read",
    excerpt:
      "Constructed with advanced resin infusion and boasting transatlantic capability, the new 40-metre flagship sets a new pinnacle for Emirati luxury shipbuilding.",
    content:
      "Al Shaali Marine has officially revealed specifications for its flagship AS 130 Tri-Deck Superyacht at its Ajman headquarters. The 40-metre vessel features accommodations for 12 guests across six staterooms, an expansive beach club with fold-out sea terraces, and twin Caterpillar C32 engines delivering a cruising speed of 17.5 knots.",
    imageUrl: "/media/news/news-asmaraty-speed.jpg",
    sortOrder: 1,
  },
  {
    slug: "dubai-boat-show-2026",
    title: "Al Shaali Marine Showcases Fleet at Dubai International Boat Show",
    category: "Events",
    dateLabel: "October 2026",
    readTime: "3 Min Read",
    excerpt:
      "Celebrating 45 years of continuous marine craftsmanship, the Ajman yard commands Dubai Harbour with the AS 100 and Warrior 43 express cruisers.",
    content:
      "The annual Dubai International Boat Show once again highlighted Al Shaali Marine's dominant presence in Middle Eastern yachting. The shipyard showcased its celebrated AS 100 alongside high-speed offshore models.",
    imageUrl: "/media/news/news-burj-al-arab.jpg",
    sortOrder: 2,
  },
  {
    slug: "ajman-drydock-expansion",
    title: "Ajman Shipyard Expands Marine Boat Hoist & Alexseal Spray Facilities",
    category: "Shipyard",
    dateLabel: "September 2026",
    readTime: "5 Min Read",
    excerpt:
      "Enhanced superyacht refit infrastructure accommodates vessels for comprehensive structural overhauls, custom upgrades, and Lloyd's survey renewals.",
    content:
      "To cater to increasing demand for superyacht refits in the Arabian Gulf, Al Shaali Marine has commissioned a brand new climate-controlled paint bay and enhanced haul-out dockage.",
    imageUrl: "/media/news/news-cruiser-yacht.jpg",
    sortOrder: 3,
  },
];

const TESTIMONIALS = [
  {
    seedKey: "testimonial-1",
    clientType: "Private Owner Commission",
    vessel: "AS 130 Tri-Deck Superyacht",
    location: "Dubai & Mediterranean",
    rating: 5,
    iconName: "Anchor",
    message:
      "Taking delivery of our custom AS 130 was an unforgettable milestone. The naval architecture, acoustic insulation at cruising speeds, and the level of bespoke wood joinery executed at the Ajman atelier rival the most prestigious European yards. Al Shaali Marine has truly redefined Arabian luxury on the world stage.",
    highlight: "Unrivaled Acoustic Comfort & Joinery",
    sortOrder: 1,
  },
  {
    seedKey: "testimonial-2",
    clientType: "Master Mariner & Fleet Captain",
    vessel: "AS 100 Raised Pilothouse",
    location: "Monaco & French Riviera",
    rating: 5,
    iconName: "Compass",
    message:
      "Having skippered superyachts across the Atlantic and Aegean for over 25 years, the seaworthiness and structural rigidity of the Al Shaali hull in rough seas is simply exceptional. Fuel efficiency at 18 knots and intuitive helm ergonomics make her an absolute pleasure to command.",
    highlight: "Exceptional Seakeeping in Heavy Seas",
    sortOrder: 2,
  },
  {
    seedKey: "testimonial-3",
    clientType: "Offshore Angler & Owner",
    vessel: "Warrior 43 High-Performance",
    location: "Red Sea & Arabian Gulf",
    rating: 5,
    iconName: "Award",
    message:
      "The Warrior series gives me the thrill of race-honed performance without sacrificing an ounce of luxury craftsmanship. Whether sprinting out for offshore sportfishing at 50 knots or entertaining family on weekend island crossings, she performs flawlessly every single voyage.",
    highlight: "Pure Adrenaline with Superyacht Finish",
    sortOrder: 3,
  },
  {
    seedKey: "testimonial-4",
    clientType: "Luxury Charter Fleet Management",
    vessel: "Glory 85 Motor Yacht Fleet",
    location: "Athens & Porto Cervo",
    rating: 5,
    iconName: "ShieldCheck",
    message:
      "Our ultra-high-net-worth charter guests consistently request Al Shaali yachts for their peerless panoramic beach clubs and whisper-quiet stability at anchor. From bespoke styling to factory shipyard support, their excellence is remarkable.",
    highlight: "Most Requested Charter Vessels in the Med",
    sortOrder: 4,
  },
  {
    seedKey: "testimonial-5",
    clientType: "Private Family Commission",
    vessel: "Glory 75 Flybridge",
    location: "Abu Dhabi & Arabian Gulf",
    rating: 5,
    iconName: "Anchor",
    message:
      "What impressed me most was the personalized atelier experience. The engineering team and master craftsmen accommodated every bespoke interior request, delivering a handcrafted masterpiece that our family cherishes on every sunset voyage.",
    highlight: "True Bespoke Tailoring & Family Heritage",
    sortOrder: 5,
  },
];

const FOOTER_SETTINGS = {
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

const HEADER_SETTINGS = {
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

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || "Al Shaali Super Admin";

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in .env.local or the environment before running prisma/seed.js."
    );
  }

  const now = new Date();

  // 1. Permissions & Roles
  const permissionMap = new Map();
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { key: perm.key },
      update: { description: perm.description },
      create: perm,
    });
    permissionMap.set(perm.key, record.id);
  }

  const roleMap = new Map();
  for (const roleDef of ROLE_DEFINITIONS) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: { description: roleDef.description },
      create: { name: roleDef.name, description: roleDef.description },
    });
    roleMap.set(roleDef.name, role.id);

    for (const permKey of roleDef.permissions) {
      const permissionId = permissionMap.get(permKey);
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId },
        },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 2. Super Admin User (password hashed via bcryptjs)
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      roleId: roleMap.get("SUPER_ADMIN"),
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      roleId: roleMap.get("SUPER_ADMIN"),
      isActive: true,
    },
  });

  // 3. Verify & Seed Existing Media Assets from public/
  const mediaByUrl = new Map();
  for (const asset of MEDIA_ASSETS) {
    const diskPath = path.join(process.cwd(), asset.storageKey);
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Expected media file missing on disk: ${diskPath}`);
    }
    const stat = fs.statSync(diskPath);
    const media = await prisma.media.upsert({
      where: { url: asset.url },
      update: {
        filename: asset.filename,
        originalName: asset.originalName,
        mimeType: asset.mimeType,
        mediaType: asset.mediaType,
        sizeBytes: stat.size,
        storageKey: asset.storageKey,
        storageProvider: "LOCAL",
        altText: asset.altText,
        title: asset.title,
      },
      create: {
        filename: asset.filename,
        originalName: asset.originalName,
        mimeType: asset.mimeType,
        mediaType: asset.mediaType,
        sizeBytes: stat.size,
        url: asset.url,
        storageKey: asset.storageKey,
        storageProvider: "LOCAL",
        altText: asset.altText,
        title: asset.title,
        uploadedById: superAdmin.id,
      },
    });
    mediaByUrl.set(asset.url, media);
  }

  // 4. Homepage Record + SEO Metadata
  const homepage = await prisma.page.upsert({
    where: { slug: "home" },
    update: {
      title: "Home",
      template: "HOME",
      isHomepage: true,
      status: "PUBLISHED",
      updatedById: superAdmin.id,
    },
    create: {
      title: "Home",
      slug: "home",
      template: "HOME",
      isHomepage: true,
      status: "PUBLISHED",
      publishedAt: now,
      createdById: superAdmin.id,
      updatedById: superAdmin.id,
    },
  });

  await prisma.seoMetadata.upsert({
    where: { pageId: homepage.id },
    update: {
      metaTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1979",
      metaDescription:
        "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1979.",
      metaKeywords:
        "Al Shaali Marine, AS Marine, superyachts UAE, Dubai yacht builder, Ajman shipyard, AS 130, AS 100, luxury yachts, yacht refit UAE",
      ogTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1979",
      ogDescription:
        "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1979.",
      robotsIndex: true,
      robotsFollow: true,
      includeInSitemap: true,
      updatedById: superAdmin.id,
    },
    create: {
      pageId: homepage.id,
      metaTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1979",
      metaDescription:
        "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1979.",
      metaKeywords:
        "Al Shaali Marine, AS Marine, superyachts UAE, Dubai yacht builder, Ajman shipyard, AS 130, AS 100, luxury yachts, yacht refit UAE",
      ogTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1979",
      ogDescription:
        "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1979.",
      robotsIndex: true,
      robotsFollow: true,
      includeInSitemap: true,
      updatedById: superAdmin.id,
    },
  });

  // 5. Exactly 8 Homepage Sections
  for (const sec of HOMEPAGE_SECTIONS) {
    await prisma.pageSection.upsert({
      where: {
        pageId_sectionKey: {
          pageId: homepage.id,
          sectionKey: sec.sectionKey,
        },
      },
      update: {
        sectionType: sec.sectionType,
        sortOrder: sec.sortOrder,
        isEnabled: true,
        status: "PUBLISHED",
        draftData: sec.data,
        publishedData: sec.data,
        updatedById: superAdmin.id,
      },
      create: {
        pageId: homepage.id,
        sectionKey: sec.sectionKey,
        sectionType: sec.sectionType,
        sortOrder: sec.sortOrder,
        isEnabled: true,
        status: "PUBLISHED",
        draftData: sec.data,
        publishedData: sec.data,
        publishedAt: now,
        updatedById: superAdmin.id,
      },
    });
  }

  // 6. Navigation Menus & Items (Header + 3 Footer Columns)
  const headerMenu = await prisma.navigationMenu.upsert({
    where: { location: "HEADER" },
    update: { title: "Primary Header Navigation" },
    create: { location: "HEADER", title: "Primary Header Navigation" },
  });

  const footerNavMenu = await prisma.navigationMenu.upsert({
    where: { location: "FOOTER_NAV" },
    update: { title: "Footer Navigation" },
    create: { location: "FOOTER_NAV", title: "Footer Navigation" },
  });

  const footerBrandsMenu = await prisma.navigationMenu.upsert({
    where: { location: "FOOTER_BRANDS" },
    update: { title: "Footer Brand Divisions" },
    create: { location: "FOOTER_BRANDS", title: "Footer Brand Divisions" },
  });

  const footerContactMenu = await prisma.navigationMenu.upsert({
    where: { location: "FOOTER_CONTACT" },
    update: { title: "Footer Contact & Legal" },
    create: { location: "FOOTER_CONTACT", title: "Footer Contact & Legal" },
  });

  async function upsertNavItem(menuId, seedKey, data) {
    return prisma.navigationItem.upsert({
      where: { menuId_seedKey: { menuId, seedKey } },
      update: {
        ...data,
        updatedById: superAdmin.id,
      },
      create: {
        menuId,
        seedKey,
        ...data,
        updatedById: superAdmin.id,
      },
    });
  }

  // Header Top-Level Items
  await upsertNavItem(headerMenu.id, "header-home", {
    label: "Home",
    href: "/",
    pageId: homepage.id,
    actionType: "LINK",
    sortOrder: 1,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-about", {
    label: "About Us",
    href: "/about",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 2,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  const headerBrands = await upsertNavItem(headerMenu.id, "header-brands", {
    label: "Brands",
    actionType: "MODAL",
    modalTarget: "Brands",
    sortOrder: 3,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-shipyard", {
    label: "Shipyard",
    href: "/new-build",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 4,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  // Career appears in mobile drawer (and footer) in existing Header.jsx
  await upsertNavItem(headerMenu.id, "header-career", {
    label: "Career",
    href: "/careers",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 5,
    isEnabled: true,
    showOnDesktop: false,
    showOnMobile: true,
  });

  const headerMore = await upsertNavItem(headerMenu.id, "header-more", {
    label: "More",
    actionType: "MODAL",
    modalTarget: "More",
    sortOrder: 6,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  // Header -> Brands Submenu
  await upsertNavItem(headerMenu.id, "header-brands-asmaraty", {
    parentId: headerBrands.id,
    label: "Asmaraty",
    badge: "Flagship",
    description: "Superyachts & Custom Royal Commissions",
    href: "/asmaraty",
    actionType: "LINK",
    modalTarget: null,
    logoMediaId: mediaByUrl.get("/assets/brand-asmaraty.png")?.id || null,
    sortOrder: 1,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-brands-glory", {
    parentId: headerBrands.id,
    label: "Glory",
    badge: "Performance",
    description: "High-Performance Cruisers & Motor Yachts",
    href: "/glory",
    actionType: "LINK",
    modalTarget: null,
    logoMediaId: mediaByUrl.get("/assets/brand-glory.png")?.id || null,
    sortOrder: 2,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-brands-warrior", {
    parentId: headerBrands.id,
    label: "Warrior",
    badge: "Tactical",
    description: "Tactical Tournament Offshore Craft",
    href: "/yacht-categories/worrior-series",
    actionType: "LINK",
    modalTarget: null,
    logoMediaId: mediaByUrl.get("/assets/brand-warrior.svg")?.id || null,
    sortOrder: 3,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  // Header -> More Submenu
  await upsertNavItem(headerMenu.id, "header-more-news", {
    parentId: headerMore.id,
    label: "News",
    badge: "Latest",
    description: "Shipyard dispatches, new vessel reveals & engineering milestones",
    iconName: "Newspaper",
    href: "/news",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 1,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-more-events", {
    parentId: headerMore.id,
    label: "Events",
    badge: "Upcoming",
    description: "Dubai International Boat Show, global expos & private VIP previews",
    iconName: "Calendar",
    href: "/news",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 2,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  await upsertNavItem(headerMenu.id, "header-more-contact", {
    parentId: headerMore.id,
    label: "Contact Us",
    badge: "Direct",
    description: "Direct private consultation with Ajman shipwrights & directors",
    iconName: "Phone",
    href: "/contact",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 3,
    isEnabled: true,
    showOnDesktop: true,
    showOnMobile: true,
  });

  // Footer Column 1: Navigation
  await upsertNavItem(footerNavMenu.id, "footer-nav-home", {
    label: "Home",
    href: "/",
    pageId: homepage.id,
    actionType: "LINK",
    sortOrder: 1,
  });
  await upsertNavItem(footerNavMenu.id, "footer-nav-about", {
    label: "About Us",
    href: "/about",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 2,
  });
  await upsertNavItem(footerNavMenu.id, "footer-nav-shipyard", {
    label: "Shipyard",
    href: "/new-build",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 3,
  });
  await upsertNavItem(footerNavMenu.id, "footer-nav-career", {
    label: "Career",
    badge: "Hiring",
    href: "/careers",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 4,
  });
  await upsertNavItem(footerNavMenu.id, "footer-nav-news", {
    label: "News",
    href: "/news",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 5,
  });

  // Footer Column 2: Brand Divisions
  await upsertNavItem(footerBrandsMenu.id, "footer-brands-asmaraty", {
    label: "Asmaraty (Yachts)",
    href: "/asmaraty",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 1,
  });
  await upsertNavItem(footerBrandsMenu.id, "footer-brands-glory", {
    label: "Glory (Power Boats)",
    href: "/glory",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 2,
  });
  await upsertNavItem(footerBrandsMenu.id, "footer-brands-warrior", {
    label: "Warrior (Center Console)",
    href: "/yacht-categories/worrior-series",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 3,
  });
  await upsertNavItem(footerBrandsMenu.id, "footer-brands-chairman", {
    label: "Words of the Founders & Chairmen.",
    href: "/#chairman-vision",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 4,
  });
  await upsertNavItem(footerBrandsMenu.id, "footer-brands-testimonials", {
    label: "Words from Our Owners & Captains.",
    href: "/#testimonials",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 5,
  });

  // Footer Column 3: Contact & Legal
  await upsertNavItem(footerContactMenu.id, "footer-contact-write", {
    label: "Write to us",
    href: "/contact",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 1,
  });
  await upsertNavItem(footerContactMenu.id, "footer-contact-impressum", {
    label: "Impressum",
    href: "/impressum",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 2,
  });
  await upsertNavItem(footerContactMenu.id, "footer-contact-privacy", {
    label: "Privacy Policy",
    href: "/privacy",
    actionType: "LINK",
    modalTarget: null,
    sortOrder: 3,
  });

  // 7. Website Settings (Header & Footer)
  await prisma.websiteSetting.upsert({
    where: { key: "footer" },
    update: {
      draftValue: FOOTER_SETTINGS,
      publishedValue: FOOTER_SETTINGS,
      updatedById: superAdmin.id,
    },
    create: {
      key: "footer",
      draftValue: FOOTER_SETTINGS,
      publishedValue: FOOTER_SETTINGS,
      updatedById: superAdmin.id,
    },
  });

  await prisma.websiteSetting.upsert({
    where: { key: "header" },
    update: {
      draftValue: HEADER_SETTINGS,
      publishedValue: HEADER_SETTINGS,
      updatedById: superAdmin.id,
    },
    create: {
      key: "header",
      draftValue: HEADER_SETTINGS,
      publishedValue: HEADER_SETTINGS,
      updatedById: superAdmin.id,
    },
  });

  // 8. Journal Articles (3 existing articles from data/news.js)
  for (const article of JOURNAL_ARTICLES) {
    const imageMedia = mediaByUrl.get(article.imageUrl);
    await prisma.journalArticle.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        category: article.category,
        dateLabel: article.dateLabel,
        readTime: article.readTime,
        excerpt: article.excerpt,
        content: article.content,
        featuredImageId: imageMedia ? imageMedia.id : null,
        status: "PUBLISHED",
        sortOrder: article.sortOrder,
        updatedById: superAdmin.id,
      },
      create: {
        slug: article.slug,
        title: article.title,
        category: article.category,
        dateLabel: article.dateLabel,
        readTime: article.readTime,
        excerpt: article.excerpt,
        content: article.content,
        featuredImageId: imageMedia ? imageMedia.id : null,
        status: "PUBLISHED",
        sortOrder: article.sortOrder,
        publishedAt: now,
        updatedById: superAdmin.id,
      },
    });
  }

  // 9. Testimonials (5 existing testimonials from TestimonialCarouselSection.jsx)
  for (const item of TESTIMONIALS) {
    await prisma.testimonial.upsert({
      where: { seedKey: item.seedKey },
      update: {
        clientType: item.clientType,
        vessel: item.vessel,
        location: item.location,
        rating: item.rating,
        iconName: item.iconName,
        message: item.message,
        highlight: item.highlight,
        status: "PUBLISHED",
        sortOrder: item.sortOrder,
        updatedById: superAdmin.id,
      },
      create: {
        seedKey: item.seedKey,
        clientType: item.clientType,
        vessel: item.vessel,
        location: item.location,
        rating: item.rating,
        iconName: item.iconName,
        message: item.message,
        highlight: item.highlight,
        status: "PUBLISHED",
        sortOrder: item.sortOrder,
        updatedById: superAdmin.id,
      },
    });
  }

  // 10. Live yacht categories
  const LIVE_YACHT_CATEGORIES = [
    { name: "AS Series", slug: "as-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/as-series/", sortOrder: 1 },
    { name: "Glory Series", slug: "glory-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/glory-series/", sortOrder: 2 },
    { name: "Warrior", slug: "worrior-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/worrior-series/", sortOrder: 3 },
    { name: "Dolphin", slug: "dolphin-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/dolphin-series/", sortOrder: 4 },
    { name: "Shark", slug: "shark-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/shark-series/", sortOrder: 5 },
    { name: "Canary", slug: "canary-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/canary-series/", sortOrder: 6 },
    { name: "Metro", slug: "ferry-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/ferry-series/", sortOrder: 7 },
    { name: "Shadow", slug: "speed-boat-series", sourceUrl: "https://alshaalimarine.com/yacht-categories/speed-boat-series/", sortOrder: 8 },
  ];

  const categoryBySlug = new Map();
  for (const category of LIVE_YACHT_CATEGORIES) {
    const saved = await prisma.yachtCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        sourceUrl: category.sourceUrl,
        status: "PUBLISHED",
        sortOrder: category.sortOrder,
      },
      create: {
        name: category.name,
        slug: category.slug,
        sourceUrl: category.sourceUrl,
        status: "PUBLISHED",
        sortOrder: category.sortOrder,
      },
    });
    categoryBySlug.set(category.slug, saved.id);
  }

  // 11. Live yacht URLs/models from the reference sitemap
  const LIVE_YACHTS = [
    ["glory-d-47-open-deck", "Glory D 47 Open Deck", "glory-series", "https://alshaalimarine.com/yacht/glory-d-47-open-deck/", null, null],
    ["glory-series-40-luxury-yacht-in-uae", "Glory Series 40", "glory-series", "https://alshaalimarine.com/yacht/glory-series-40-luxury-yacht-in-uae/", null, null],
    ["glory-d-50-centre-console", "Glory D 50 Centre Console", "glory-series", "https://alshaalimarine.com/yacht/glory-d-50-centre-console/", null, null],
    ["glory-d-47", "Glory D 47", "glory-series", "https://alshaalimarine.com/yacht/glory-d-47/", null, null],
    ["asmaraty-50", "ASMARATY G 50 Luxury Yacht", "as-series", "https://alshaalimarine.com/yacht/asmaraty-50/", null, null],
    ["asmaraty-66", "ASMARATY G 66 Luxury Yacht", "as-series", "https://alshaalimarine.com/yacht/asmaraty-66/", null, null],
    ["asmaraty-77", "ASMARATY G 77 Luxury Yacht", "as-series", "https://alshaalimarine.com/yacht/asmaraty-77/", "Immediately, find yourself in a world of luxury with spacious interior, generous cockpit and hospitable flybridge.", [{ label: "Hull Construction", value: "GRP" }, { label: "Length Overall", value: "78 ft (23.7 m)" }, { label: "Length Water Line", value: "66 ft (20.1 m)" }, { label: "Beam Maximum", value: "20 ft (6.0 m)" }, { label: "Draft", value: "3.5 ft (1.06 m)" }, { label: "Displacement", value: "50 Tons Approx." }, { label: "Fuel Capacity", value: "1870 Gals – 7068 L" }, { label: "Bedrooms", value: "4" }]],
    ["asmaraty-100", "ASMARATY G 100 Super Yacht", "as-series", "https://alshaalimarine.com/yacht/asmaraty-100/", null, [{ label: "Length", value: "100 ft (30.48 m)" }, { label: "Beam", value: "22.91 ft (6.98 m)" }, { label: "Fuel Tank", value: "2900 Gals" }]],
    ["asmaraty-130", "ASMARATY G 130 Super Yacht", "as-series", "https://alshaalimarine.com/yacht/asmaraty-130/", null, [{ label: "Length", value: "130 ft (39.62 m)" }, { label: "Beam", value: "25 ft (7.62 m)" }, { label: "Fuel Tank", value: "5450 Gals" }]],
    ["dolphin-40-adventure-passenger-boat", "Dolphin 40 Adventure Passenger Boat", "dolphin-series", "https://alshaalimarine.com/yacht/dolphin-40-adventure-passenger-boat/", null, null],
    ["as-33-walk-around", "AS 33 Walk Around", "worrior-series", "https://alshaalimarine.com/yacht/as-33-walk-around/", null, null],
    ["dolphin-40-adventure-diving-boat-uae", "Dolphin 40 Adventure Diving Boat", "dolphin-series", "https://alshaalimarine.com/yacht/dolphin-40-adventure-diving-boat-uae/", null, null],
    ["as-warrior-33", "AS Warrior 33", "worrior-series", "https://alshaalimarine.com/yacht/as-warrior-33/", null, null],
    ["as-40-w", "AS 40 W", "dolphin-series", "https://alshaalimarine.com/yacht/as-40-w/", null, null],
    ["speed-boat-1", "Speed Boat 1", "speed-boat-series", "https://alshaalimarine.com/yacht/speed-boat-1/", null, null],
    ["speed-boat-3", "Speed Boat 3", "speed-boat-series", "https://alshaalimarine.com/yacht/speed-boat-3/", null, null],
    ["new-metro", "New Metro", "ferry-series", "https://alshaalimarine.com/yacht/new-metro/", null, null],
    ["express-55-pessenger-boat", "Express 55 Pessenger Boat", "ferry-series", "https://alshaalimarine.com/yacht/express-55-pessenger-boat/", null, null],
    ["as-47-pessenger", "AS 47 Passenger Cruiser", "ferry-series", "https://alshaalimarine.com/yacht/as-47-pessenger/", null, null],
    ["as-shark-22-sports-fishing", "AS Shark 22 Sports Fishing", "shark-series", "https://alshaalimarine.com/yacht/as-shark-22-sports-fishing/", null, null],
    ["canary-24", "Canary 24", "canary-series", "https://alshaalimarine.com/yacht/canary-24/", null, null],
    ["canary-19", "Canary 19", "canary-series", "https://alshaalimarine.com/yacht/canary-19/", null, null],
    ["canary-17", "Canary 17", "canary-series", "https://alshaalimarine.com/yacht/canary-17/", null, null],
  ];

  for (let index = 0; index < LIVE_YACHTS.length; index += 1) {
    const [slug, name, categorySlug, sourceUrl, shortDescription, specifications] =
      LIVE_YACHTS[index];
    await prisma.yacht.upsert({
      where: { slug },
      update: {
        name,
        sourceUrl,
        categoryId: categoryBySlug.get(categorySlug) || null,
        shortDescription,
        specifications: specifications || null,
        status: "PUBLISHED",
        sortOrder: index + 1,
        publishedAt: now,
      },
      create: {
        slug,
        name,
        sourceUrl,
        categoryId: categoryBySlug.get(categorySlug) || null,
        shortDescription,
        specifications: specifications || null,
        status: "PUBLISHED",
        sortOrder: index + 1,
        publishedAt: now,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
