const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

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
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const prisma = new PrismaClient();
const sourceUrl = "https://alshaalimarine.com/about/";
const publishedAt = new Date();

const sections = [
  {
    sectionKey: "brand-introduction",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 0,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "HERO",
      eyebrow: "AL SHAALI MARINE",
      title: "A tradition made modern",
      body: "Al Shaali Marine carries Arabian boatbuilding heritage into modern design and technology.",
      sourceUrl,
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_2777.jpeg",
      imageAlt: "Al Shaali Marine yacht at a marina",
    },
  },
  {
    sectionKey: "founder",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 1,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "FOUNDER",
      eyebrow: "FOUNDER & CHAIRMAN",
      title: "Abdullah Al Shaali",
      body: "Founder and Chairman Abdullah Al Shaali established Al Shaali Marine in 1979.",
      pullQuoteLabel: "AL SHAALI MARINE'S STATED FOUNDATION",
      pullQuote:
        "Arabian boatbuilding heritage remains the foundation and mission of the boatbuilding process.",
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/chairman-e1685876237604.jpg",
      imageAlt: "Portrait of Abdullah Al Shaali",
      clientPlaceholder:
        "Founder biography and shipyard team profiles: Content required from client",
    },
  },
  {
    sectionKey: "arabian-heritage",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 2,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "TIMELINE",
      eyebrow: "HERITAGE TIMELINE",
      title: "An Arabian boatbuilding heritage",
      items: [
        {
          year: "1979",
          label: "Al Shaali Marine established",
          description: "Al Shaali Marine was established in 1979.",
        },
      ],
      clientPlaceholder:
        "Further company milestones: Content required from client",
    },
  },
  {
    sectionKey: "craftsmanship-and-technology",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 3,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "SPLIT_LEFT",
      eyebrow: "CRAFT & TECHNOLOGY",
      title: "At the heart of the work",
      body: "A yacht hull in construction at the shipyard.",
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/WhatsApp-Image-2023-06-04-at-16.28.11.jpg",
      imageAlt: "A yacht hull under construction inside a covered shipyard",
      clientPlaceholder:
        "Materials, artisanal work and build methods: Content required from client",
    },
  },
  {
    sectionKey: "uae-manufacturing",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 4,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "IMAGE_BLEED",
      eyebrow: "AJMAN SHIPYARD | UNITED ARAB EMIRATES",
      title: "Luxury flybridge yachts, built in the UAE",
      body: "From its factory complex in the United Arab Emirates, Al Shaali Marine manufactures luxury flybridge yachts for domestic and worldwide markets.",
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_1630-scaled.jpg",
      imageAlt: "Luxury yacht under construction at a shipyard",
      clientPlaceholder:
        "Further manufacturing and factory details: Content required from client",
    },
  },
  {
    sectionKey: "international-presence",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 5,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "REGIONS",
      eyebrow: "INTERNATIONAL PRESENCE",
      title: "From Ajman, connected across the world",
      body: "Al Shaali Marine's comprehensive dealer network extends throughout Europe, North America and Asia, providing after-sales service to clients.",
      mapOriginLabel: "AJMAN · UNITED ARAB EMIRATES",
      items: [
        {
          label: "45+ Years of Heritage",
          description: "Established in 1979.",
        },
        {
          label: "Ajman Shipyard",
          description: "Factory complex in the United Arab Emirates.",
        },
        {
          label: "International Reach",
          description:
            "Dealer network across Europe, North America and Asia.",
        },
      ],
    },
  },
  {
    sectionKey: "design-values",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 6,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "VALUES",
      eyebrow: "DESIGN VALUES",
      title: "Beauty, performance, dependability",
      body: "Al Shaali Marine describes beauty and pride as its signature, with design, performance and seagoing dependability at the heart of its fleet. It says this dependability supports the safety and comfort of owners and guests, and that its fleet is built to international standards.",
      items: [
        { label: "Beauty" },
        { label: "Performance" },
        { label: "Dependability" },
        { label: "Safety" },
        { label: "Comfort" },
      ],
    },
  },
  {
    sectionKey: "awards-and-certificates",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 7,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "CREDENTIALS",
      eyebrow: "RECOGNITION & STANDARDS",
      title: "Recognition, documented with care",
      body: "Al Shaali Marine reports numerous awards from leading international bodies and industry quality certificates. The live source does not name the organizations or certificates.",
      sourceUrl,
      items: [
        {
          label: "International awards",
          description:
            "Awarding bodies and award names: Content required from client",
        },
        {
          label: "Quality certificates",
          description: "Certificate names: Content required from client",
        },
      ],
    },
  },
  {
    sectionKey: "closing-statement",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 8,
    isEnabled: true,
    status: "PUBLISHED",
    data: {
      layout: "CLOSING",
      title: "Explore Our Fleet",
      body: "Discover Al Shaali Marine's yacht collection, rooted in Arabian boatbuilding heritage and shaped through modern design.",
      imageUrl: "/media/yachts/asmaraty-77.jpg",
      imageAlt: "Al Shaali Marine flybridge yacht at sea",
      cta: { label: "Explore the Yacht Collection", href: "/yachts" },
      secondaryCta: {
        label: "Contact Al Shaali Marine",
        href: "/contact",
      },
    },
  },
];

async function createRevision(tx, data) {
  await tx.contentRevision.create({
    data: {
      ...data,
      version: 1,
      createdById: null,
    },
  });
}

async function main() {
  const existing = await prisma.page.findUnique({
    where: { slug: "about" },
    select: { id: true },
  });
  if (existing) {
    console.log("About CMS page already exists; no content was changed.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const page = await tx.page.create({
      data: {
        title: "About Us",
        slug: "about",
        template: "STANDARD",
        isHomepage: false,
        status: "PUBLISHED",
        publishedAt,
      },
    });

    await tx.seoMetadata.create({
      data: {
        pageId: page.id,
        metaTitle: "About Al Shaali Marine",
        metaDescription:
          "Learn about Al Shaali Marine, established in 1979 and rooted in Arabian boatbuilding heritage.",
        canonicalUrl: "/about",
      },
    });

    await createRevision(tx, {
      entityType: "PAGE",
      entityId: page.id,
      pageId: page.id,
      snapshot: {
        title: page.title,
        slug: page.slug,
        template: page.template,
        status: page.status,
      },
      changeNote: `Initial About page migrated from ${sourceUrl}`,
    });

    for (const section of sections) {
      const created = await tx.pageSection.create({
        data: {
          pageId: page.id,
          sectionKey: section.sectionKey,
          sectionType: section.sectionType,
          sortOrder: section.sortOrder,
          isEnabled: section.isEnabled,
          status: section.status,
          draftData: section.data,
          publishedData: section.data,
          publishedAt,
        },
      });

      await createRevision(tx, {
        entityType: "PAGE_SECTION",
        entityId: created.id,
        pageId: page.id,
        pageSectionId: created.id,
        snapshot: {
          sectionKey: created.sectionKey,
          sectionType: created.sectionType,
          sortOrder: created.sortOrder,
          isEnabled: created.isEnabled,
          status: created.status,
          draftData: created.draftData,
          publishedData: created.publishedData,
          publishedAt: created.publishedAt,
        },
        changeNote: "Initial published About section",
      });
    }
  });

  console.log("Created the published About CMS page with eight editable sections.");
}

main()
  .catch((error) => {
    console.error("About CMS seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
