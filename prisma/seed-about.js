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
const refreshExisting = process.argv.includes("--refresh-existing");

const sections = [
  {
    sectionKey: "brand-introduction",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 0,
    data: {
      layout: "HERO",
      eyebrow: "UAE BOATBUILDERS SINCE 1979",
      title: "A story shaped by the sea.",
      body: "Rooted in Arabian boatbuilding heritage and shaped through modern design and technology, Al Shaali Marine builds luxury flybridge yachts from the UAE.",
      sourceUrl,
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_2777.jpeg",
      imageAlt: "Al Shaali Marine yacht at a marina",
      focalPoint: "50% 50%",
      cta: { label: "Our heritage", href: "#arabian-heritage" },
      demoStatus: "Verified company facts · Official Al Shaali Marine image",
      approvalStatus: "IN_REVIEW",
    },
  },
  {
    sectionKey: "arabian-heritage",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 1,
    data: {
      layout: "INTRO",
      eyebrow: "01 / WHO WE ARE",
      title: "An Emirati shipyard with roots in Ajman",
      body: "Established in 1979, Al Shaali Marine is rooted in the boatbuilding heritage of Arabian seafarers. The company describes that heritage as the foundation and mission of its boatbuilding process, translated into modern design and technology.\n\nFrom its factory complex in the United Arab Emirates, Al Shaali Marine manufactures luxury flybridge yachts for domestic and worldwide markets.",
      sourceUrl,
      items: [
        { label: "1979", description: "ESTABLISHED" },
        { label: "Ajman, UAE", description: "HOME OF AL SHAALI MARINE" },
        { label: "Worldwide", description: "MARKETS SERVED" },
      ],
      demoStatus: "Verified company facts · Editorial presentation",
      approvalStatus: "IN_REVIEW",
    },
  },
  {
    sectionKey: "founder",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 2,
    data: {
      layout: "FOUNDER",
      eyebrow: "02 / OUR HERITAGE",
      title: "From Arabian craft to modern yachts",
      body: "The official Al Shaali Marine website identifies Abdullah Al Shaali as its Founder and Chairman. It states that the company was established in 1979 and is rooted in the maritime heritage of Arabian seafarers.\n\nThat heritage is translated into modern design and technology and remains the foundation and mission of the company's boatbuilding process.",
      founderName: "Abdullah Al Shaali",
      founderRole: "Founder & Chairman",
      sourceUrl,
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/chairman-e1685876237604.jpg",
      imageAlt: "Portrait of Abdullah Al Shaali",
      focalPoint: "50% 38%",
      demoStatus: "Verified founder name, role and portrait · Editorial copy",
      approvalStatus: "IN_REVIEW",
    },
  },
  {
    sectionKey: "craftsmanship-and-technology",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 3,
    data: {
      layout: "SHIPYARD",
      eyebrow: "03 / OUR SHIPYARD",
      title: "Inside the Al Shaali shipyard",
      body: "",
      sourceUrl,
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_1630-scaled.jpg",
      imageAlt: "Al Shaali Marine yacht at its UAE factory complex",
      focalPoint: "50% 50%",
      items: [
        {
          label: "Design & performance",
          description:
            "The company describes its yachts through a focus on design, performance and seagoing dependability.",
        },
        {
          label: "Luxury flybridge yachts",
          description:
            "Manufactured at the company's UAE factory complex for domestic and worldwide markets.",
        },
        {
          label: "Dependability",
          description:
            "Al Shaali Marine states that dependability supports owners' and guests' safety and comfort.",
        },
      ],
      cta: { label: "Explore the yachts", href: "/yachts" },
      demoStatus: "Verified company facts · Official Al Shaali Marine image",
      approvalStatus: "IN_REVIEW",
    },
  },
  {
    sectionKey: "international-presence",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 4,
    data: {
      layout: "MAP",
      eyebrow: "04 / FIND US",
      title: "A home in Ajman",
      body: "Al Shaali Marine is based in Ajman, United Arab Emirates. View its location on the map or open Google Maps for directions.",
      sourceUrl,
      mapOriginLabel: "AJMAN, UNITED ARAB EMIRATES",
      mapEmbedUrl:
        "https://www.google.com/maps?q=Al+Shaali+Marine%2C+Ajman%2C+United+Arab+Emirates&output=embed",
      cta: {
        label: "Open in Google Maps",
        href: "https://www.google.com/maps/search/?api=1&query=Al+Shaali+Marine%2C+Ajman%2C+United+Arab+Emirates",
      },
      demoStatus: "Verified city · Google Maps search; no street address asserted",
      approvalStatus: "IN_REVIEW",
    },
  },
  {
    sectionKey: "closing-statement",
    sectionType: "ABOUT_EDITORIAL",
    sortOrder: 5,
    data: {
      layout: "CONTACT",
      eyebrow: "05 / START A CONVERSATION",
      title: "A yacht begins with a conversation.",
      body: "Speak with the Al Shaali Marine team about the collection and the right yacht for your time on the water.",
      sourceUrl,
      imageUrl:
        "/media/yachts/an-owner-at-ease-on-the-aft-deck-mediterranean-coast-behind.png",
      imageAlt: "Temporary demo image of an owner enjoying an aft-deck view",
      focalPoint: "50% 50%",
      cta: { label: "Contact our team", href: "/contact" },
      demoStatus: "Demo call-to-action copy and image – awaiting client approval",
      approvalStatus: "IN_REVIEW",
    },
  },
];

function stableSerialize(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableSerialize).join(",")}]`;
  }
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

async function createRevision(tx, data) {
  const latest = await tx.contentRevision.findFirst({
    where: { entityType: data.entityType, entityId: data.entityId },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  await tx.contentRevision.create({
    data: {
      ...data,
      version: (latest?.version || 0) + 1,
      createdById: null,
    },
  });
}

function sectionSnapshot(section) {
  return {
    sectionKey: section.sectionKey,
    sectionType: section.sectionType,
    sortOrder: section.sortOrder,
    isEnabled: section.isEnabled,
    status: section.status,
    draftData: section.draftData,
    publishedData: section.publishedData,
    publishedAt: section.publishedAt,
  };
}

async function saveDemoMedia(tx, updateExisting) {
  const url =
    "/media/yachts/an-owner-at-ease-on-the-aft-deck-mediterranean-coast-behind.png";
  const filename = path.basename(url);
  const storageKey = `public${url}`;
  const diskPath = path.join(process.cwd(), storageKey);
  if (!fs.existsSync(diskPath)) {
    throw new Error(`Required demo image is missing: ${diskPath}`);
  }

  const stat = fs.statSync(diskPath);
  await tx.media.upsert({
    where: { url },
    update: updateExisting
      ? {
          filename,
          originalName: filename,
          mimeType: "image/png",
          mediaType: "IMAGE",
          sizeBytes: stat.size,
          storageKey,
          storageProvider: "LOCAL",
          altText: "Temporary demo image of an owner enjoying an aft-deck view",
          title: "DEMO ASSET — Temporary owner experience image; replace with approved Al Shaali Marine photography",
        }
      : {},
    create: {
      filename,
      originalName: filename,
      mimeType: "image/png",
      mediaType: "IMAGE",
      sizeBytes: stat.size,
      url,
      storageKey,
      storageProvider: "LOCAL",
      altText: "Temporary demo image of an owner enjoying an aft-deck view",
      title: "DEMO ASSET — Temporary owner experience image; replace with approved Al Shaali Marine photography",
    },
  });
}

async function seedExistingPage(tx, page) {
  let changedSections = 0;
  let addedSections = 0;
  let preservedDrafts = 0;

  for (const section of sections) {
    const found = await tx.pageSection.findUnique({
      where: {
        pageId_sectionKey: { pageId: page.id, sectionKey: section.sectionKey },
      },
    });

    if (!found) {
      const created = await tx.pageSection.create({
        data: {
          pageId: page.id,
          sectionKey: section.sectionKey,
          sectionType: section.sectionType,
          sortOrder: section.sortOrder,
          isEnabled: true,
          status: "PUBLISHED",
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
        snapshot: sectionSnapshot(created),
        changeNote: "Added Figma About design chapter",
      });
      addedSections += 1;
      continue;
    }

    if (!refreshExisting) continue;

    if (stableSerialize(found.draftData) !== stableSerialize(found.publishedData)) {
      preservedDrafts += 1;
      continue;
    }

    const alreadyCurrent =
      stableSerialize(found.draftData) === stableSerialize(section.data) &&
      found.sortOrder === section.sortOrder;
    if (alreadyCurrent) continue;

    await createRevision(tx, {
      entityType: "PAGE_SECTION",
      entityId: found.id,
      pageId: page.id,
      pageSectionId: found.id,
      snapshot: sectionSnapshot(found),
      changeNote: "Preserved before applying the Figma About design",
    });

    await tx.pageSection.update({
      where: { id: found.id },
      data: {
        sortOrder: section.sortOrder,
        draftData: section.data,
        ...(found.status === "PUBLISHED"
          ? { publishedData: section.data, publishedAt }
          : {}),
      },
    });
    changedSections += 1;
  }

  return { changedSections, addedSections, preservedDrafts };
}

async function main() {
  const existing = await prisma.page.findUnique({
    where: { slug: "about" },
    select: { id: true },
  });

  if (existing) {
    const result = await prisma.$transaction(async (tx) => {
      const sectionResult = await seedExistingPage(tx, existing);
      await saveDemoMedia(tx, refreshExisting);
      return sectionResult;
    });

    console.log(
      `About page preserved. Added ${result.addedSections} missing sections, refreshed ${result.changedSections}, and preserved ${result.preservedDrafts} pending drafts.`
    );
    if (!refreshExisting) {
      console.log("Use --refresh-existing to apply the Figma content to existing published sections.");
    }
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
          isEnabled: true,
          status: "PUBLISHED",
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
        snapshot: sectionSnapshot(created),
        changeNote: "Initial published About design chapter",
      });
    }

    await saveDemoMedia(tx, true);
  });

  console.log("Created the published About CMS page with five editable Figma design chapters.");
}

main()
  .catch((error) => {
    console.error("About CMS seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
