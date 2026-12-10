import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { validateSectionData } from "@/lib/validators/sections";
import { validateSettingValue } from "@/lib/validators/settings";
import { createContentRevision } from "@/lib/revisions";
import {
  revalidateCmsPageTag,
  revalidateHomepageTags,
  revalidateJournalTags,
} from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";
import {
  ensureNavigationPublishBaseline,
  syncNavigationDraftSnapshot,
} from "@/lib/cms/navigation";

export async function POST(_request, { params }) {
  const revision = await prisma.contentRevision.findUnique({
    where: { id: params.id },
  });

  if (!revision) {
    return NextResponse.json({ error: "Revision not found." }, { status: 404 });
  }

  if (revision.entityType === "YACHT_CATEGORY") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.PAGES_WRITE
    );
    if (errorResponse) return errorResponse;
    const targetId = revision.yachtCategoryId || revision.entityId;
    const snap = revision.snapshot || {};
    let category = await prisma.yachtCategory.findUnique({ where: { id: targetId } });
    if (!category) {
      category = await prisma.yachtCategory.create({
        data: {
          id: targetId,
          name: snap.name || "Yacht Category",
          slug: snap.slug || `yacht-category-${targetId.slice(-8)}`,
          sourceUrl: snap.sourceUrl || null,
          description: snap.description || null,
          featuredImageUrl: snap.featuredImageUrl || null,
          status: snap.status || "DRAFT",
          sortOrder: snap.sortOrder || 0,
        },
      });
    } else {
      category = await prisma.yachtCategory.update({
        where: { id: category.id },
        data: {
          name: snap.name ?? category.name,
          slug: snap.slug ?? category.slug,
          sourceUrl: snap.sourceUrl ?? category.sourceUrl,
          description: snap.description ?? category.description,
          featuredImageUrl: snap.featuredImageUrl ?? category.featuredImageUrl,
          status: snap.status ?? category.status,
          sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : category.sortOrder,
        },
      });
    }
    await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "YACHT_CATEGORY",
        entityId: category.id,
        yachtCategoryId: category.id,
        snapshot: category,
        changeNote: `Restored yacht category v${revision.version}`,
        createdById: user.id,
      });
    });
    return NextResponse.json(
      { restoredType: "YACHT_CATEGORY", category },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "YACHT") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.PAGES_WRITE
    );
    if (errorResponse) return errorResponse;
    const targetId = revision.yachtId || revision.entityId;
    const snap = revision.snapshot || {};
    let yacht = await prisma.yacht.findUnique({ where: { id: targetId } });
    if (!yacht) {
      yacht = await prisma.yacht.create({
        data: {
          id: targetId,
          name: snap.name || "Yacht",
          slug: snap.slug || `yacht-${targetId.slice(-8)}`,
          sourceUrl: snap.sourceUrl || null,
          categoryId: snap.categoryId || null,
          shortDescription: snap.shortDescription || null,
          description: snap.description || null,
          featuredImageUrl: snap.featuredImageUrl || null,
          gallery: snap.gallery || null,
          specifications: snap.specifications || null,
          brochureUrl: snap.brochureUrl || null,
          lengthMeters: snap.lengthMeters || null,
          lengthFeet: snap.lengthFeet || null,
          beam: snap.beam || null,
          draft: snap.draft || null,
          fuelCapacity: snap.fuelCapacity || null,
          status: snap.status || "DRAFT",
          sortOrder: snap.sortOrder || 0,
        },
      });
    } else {
      yacht = await prisma.yacht.update({
        where: { id: yacht.id },
        data: {
          name: snap.name ?? yacht.name,
          slug: snap.slug ?? yacht.slug,
          sourceUrl: snap.sourceUrl ?? yacht.sourceUrl,
          categoryId: snap.categoryId ?? yacht.categoryId,
          shortDescription: snap.shortDescription ?? yacht.shortDescription,
          description: snap.description ?? yacht.description,
          featuredImageUrl: snap.featuredImageUrl ?? yacht.featuredImageUrl,
          gallery: snap.gallery ?? yacht.gallery,
          specifications: snap.specifications ?? yacht.specifications,
          brochureUrl: snap.brochureUrl ?? yacht.brochureUrl,
          lengthMeters: snap.lengthMeters ?? yacht.lengthMeters,
          lengthFeet: snap.lengthFeet ?? yacht.lengthFeet,
          beam: snap.beam ?? yacht.beam,
          draft: snap.draft ?? yacht.draft,
          fuelCapacity: snap.fuelCapacity ?? yacht.fuelCapacity,
          status: snap.status ?? yacht.status,
          sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : yacht.sortOrder,
        },
      });
    }
    await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "YACHT",
        entityId: yacht.id,
        yachtId: yacht.id,
        snapshot: yacht,
        changeNote: `Restored yacht v${revision.version}`,
        createdById: user.id,
      });
    });
    return NextResponse.json(
      { restoredType: "YACHT", yacht },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "PAGE_SECTION") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.SECTIONS_MANAGE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.pageSectionId || revision.entityId;
    let section = await prisma.pageSection.findUnique({
      where: { id: targetId },
    });
    if (!section) {
      const snap = revision.snapshot || {};
      const pageId = revision.pageId;
      const sectionType = snap.sectionType;
      if (!pageId || !sectionType) {
        return NextResponse.json(
          { error: "Deleted section snapshot is incomplete." },
          { status: 409 }
        );
      }

      const page = await prisma.page.findUnique({
        where: { id: pageId },
        select: { id: true, isHomepage: true, slug: true },
      });
      if (!page || page.isHomepage) {
        return NextResponse.json(
          { error: "Deleted section cannot be restored to a homepage or missing page." },
          { status: 409 }
        );
      }

      const validation = validateSectionData(
        sectionType,
        snap.draftData ?? snap.publishedData
      );
      if (!validation.success) {
        return NextResponse.json(
          { error: "Revision snapshot failed section validation." },
          { status: 400 }
        );
      }

      const existingKey = await prisma.pageSection.findFirst({
        where: {
          pageId,
          sectionKey: snap.sectionKey,
        },
        select: { id: true },
      });
      if (existingKey) {
        return NextResponse.json(
          { error: "Cannot restore: section key is already in use." },
          { status: 409 }
        );
      }

      section = await prisma.$transaction(async (tx) => {
        const recreated = await tx.pageSection.create({
          data: {
            id: targetId,
            pageId,
            sectionKey: snap.sectionKey,
            sectionType,
            sortOrder:
              typeof snap.sortOrder === "number"
                ? snap.sortOrder
                : (((await tx.pageSection.aggregate({
                    where: { pageId },
                    _max: { sortOrder: true },
                  }))._max.sortOrder || 0) + 1),
            isEnabled:
              typeof snap.isEnabled === "boolean" ? snap.isEnabled : true,
            status: "DRAFT",
            draftData: validation.data,
            publishedData: null,
            updatedById: user.id,
          },
        });

        await createContentRevision(tx, {
          entityType: "PAGE_SECTION",
          entityId: recreated.id,
          pageId,
          pageSectionId: recreated.id,
          snapshot: {
            sectionKey: recreated.sectionKey,
            sectionType: recreated.sectionType,
            sortOrder: recreated.sortOrder,
            isEnabled: recreated.isEnabled,
            status: recreated.status,
            draftData: recreated.draftData,
            publishedData: recreated.publishedData,
          },
          changeNote: `Restored deleted section from v${revision.version}`,
          createdById: user.id,
        });

        return recreated;
      });

      revalidateCmsPageTag(page.slug);
      return NextResponse.json(
        {
          restoredType: "PAGE_SECTION",
          restoredToDraft: true,
          section,
          recreated: true,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const snap = revision.snapshot || {};
    const draftToRestore = snap.draftData ?? snap.publishedData;
    const validation = validateSectionData(section.sectionType, draftToRestore);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Revision snapshot failed section validation." },
        { status: 400 }
      );
    }

    const restored = await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "PAGE_SECTION",
        entityId: section.id,
        pageId: section.pageId,
        pageSectionId: section.id,
        snapshot: {
          sectionKey: section.sectionKey,
          sectionType: section.sectionType,
          sortOrder: section.sortOrder,
          isEnabled: section.isEnabled,
          status: section.status,
          draftData: section.draftData,
          publishedData: section.publishedData,
        },
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      // Restore safely into draftData without overwriting live publishedData
      return tx.pageSection.update({
        where: { id: section.id },
        data: {
          isEnabled:
            typeof snap.isEnabled === "boolean"
              ? snap.isEnabled
              : section.isEnabled,
          draftData: validation.data,
          updatedById: user.id,
        },
      });
    });

    return NextResponse.json(
      {
        restoredType: "PAGE_SECTION",
        restoredToDraft: true,
        section: restored,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "PAGE") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.PAGES_WRITE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.pageId || revision.entityId;
    const page = await prisma.page.findUnique({ where: { id: targetId } });
    if (!page) {
      return NextResponse.json(
        { error: "Target page no longer exists." },
        { status: 404 }
      );
    }

    const snap = revision.snapshot || {};
    const restoredTitle =
      typeof snap.title === "string" && snap.title.trim()
        ? snap.title.trim()
        : page.title;

    const restoredSlug =
      !page.isHomepage &&
      typeof snap.slug === "string" &&
      snap.slug.trim() &&
      snap.slug !== page.slug
        ? snap.slug.trim()
        : page.slug;

    if (restoredSlug !== page.slug) {
      const conflict = await prisma.page.findUnique({
        where: { slug: restoredSlug },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `Cannot restore: slug "${restoredSlug}" is already in use.` },
          { status: 409 }
        );
      }
    }

    const restored = await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "PAGE",
        entityId: page.id,
        pageId: page.id,
        snapshot: {
          title: page.title,
          slug: page.slug,
          template: page.template,
          status: page.status,
        },
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      return tx.page.update({
        where: { id: page.id },
        data: {
          title: restoredTitle,
          slug: restoredSlug,
          updatedById: user.id,
        },
      });
    });

    return NextResponse.json(
      {
        restoredType: "PAGE",
        page: restored,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "WEBSITE_SETTING") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.SETTINGS_MANAGE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.websiteSettingId || revision.entityId;
    const setting = await prisma.websiteSetting.findUnique({
      where: { id: targetId },
    });
    if (!setting) {
      return NextResponse.json(
        { error: "Target website setting no longer exists." },
        { status: 404 }
      );
    }

    const snap = revision.snapshot || {};
    const draftToRestore = snap.draftValue ?? snap.publishedValue;
    const validation = validateSettingValue(setting.key, draftToRestore);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Revision snapshot failed settings validation." },
        { status: 400 }
      );
    }

    const restored = await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "WEBSITE_SETTING",
        entityId: setting.id,
        websiteSettingId: setting.id,
        snapshot: {
          key: setting.key,
          draftValue: setting.draftValue,
          publishedValue: setting.publishedValue,
        },
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      return tx.websiteSetting.update({
        where: { id: setting.id },
        data: {
          draftValue: validation.data,
          updatedById: user.id,
        },
      });
    });

    return NextResponse.json(
      {
        restoredType: "WEBSITE_SETTING",
        restoredToDraft: true,
        setting: restored,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "NAVIGATION_ITEM") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.NAVIGATION_MANAGE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.navigationItemId || revision.entityId;
    const item = await prisma.navigationItem.findUnique({
      where: { id: targetId },
    });
    if (!item) {
      return NextResponse.json(
        { error: "Target navigation item no longer exists." },
        { status: 404 }
      );
    }

    const snap = revision.snapshot || {};
    const restored = await prisma.$transaction(async (tx) => {
      await ensureNavigationPublishBaseline(user.id, tx);

      await createContentRevision(tx, {
        entityType: "NAVIGATION_ITEM",
        entityId: item.id,
        navigationItemId: item.id,
        snapshot: item,
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      const updatedItem = await tx.navigationItem.update({
        where: { id: item.id },
        data: {
          label: typeof snap.label === "string" ? snap.label : item.label,
          href: snap.href !== undefined ? snap.href : item.href,
          actionType: snap.actionType || item.actionType,
          modalTarget:
            snap.modalTarget !== undefined ? snap.modalTarget : item.modalTarget,
          description:
            snap.description !== undefined ? snap.description : item.description,
          badge: snap.badge !== undefined ? snap.badge : item.badge,
          iconName: snap.iconName !== undefined ? snap.iconName : item.iconName,
          isEnabled:
            typeof snap.isEnabled === "boolean" ? snap.isEnabled : item.isEnabled,
          showOnDesktop:
            typeof snap.showOnDesktop === "boolean"
              ? snap.showOnDesktop
              : item.showOnDesktop,
          showOnMobile:
            typeof snap.showOnMobile === "boolean"
              ? snap.showOnMobile
              : item.showOnMobile,
          openInNewTab:
            typeof snap.openInNewTab === "boolean"
              ? snap.openInNewTab
              : item.openInNewTab,
          updatedById: user.id,
        },
      });

      await syncNavigationDraftSnapshot(user.id, tx);
      return updatedItem;
    });

    return NextResponse.json(
      {
        restoredType: "NAVIGATION_ITEM",
        item: restored,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "JOURNAL_ARTICLE") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.JOURNAL_MANAGE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.journalArticleId || revision.entityId;
    const article = await prisma.journalArticle.findUnique({
      where: { id: targetId },
    });
    if (!article) {
      return NextResponse.json(
        { error: "Target journal article no longer exists." },
        { status: 404 }
      );
    }

    const snap = revision.snapshot || {};
    const nextSlug =
      typeof snap.slug === "string" && snap.slug.trim()
        ? snap.slug.trim()
        : article.slug;

    if (nextSlug !== article.slug) {
      const conflict = await prisma.journalArticle.findUnique({
        where: { slug: nextSlug },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `Cannot restore: slug "${nextSlug}" is already in use.` },
          { status: 409 }
        );
      }
    }

    const restored = await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "JOURNAL_ARTICLE",
        entityId: article.id,
        journalArticleId: article.id,
        snapshot: article,
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      return tx.journalArticle.update({
        where: { id: article.id },
        data: {
          title: snap.title ?? article.title,
          slug: nextSlug,
          category: snap.category ?? article.category,
          dateLabel: snap.dateLabel ?? article.dateLabel,
          readTime: snap.readTime ?? article.readTime,
          excerpt: snap.excerpt ?? article.excerpt,
          content: snap.content ?? article.content,
          featuredImageId:
            snap.featuredImageId !== undefined
              ? snap.featuredImageId
              : article.featuredImageId,
          status: snap.status ?? article.status,
          sortOrder:
            typeof snap.sortOrder === "number" ? snap.sortOrder : article.sortOrder,
          seoTitle: snap.seoTitle !== undefined ? snap.seoTitle : article.seoTitle,
          seoDescription:
            snap.seoDescription !== undefined
              ? snap.seoDescription
              : article.seoDescription,
          seoKeywords:
            snap.seoKeywords !== undefined
              ? snap.seoKeywords
              : article.seoKeywords,
          updatedById: user.id,
        },
      });
    });

    if (article.status === "PUBLISHED" || restored.status === "PUBLISHED") {
      revalidateJournalTags([article.slug, restored.slug]);
    }

    return NextResponse.json(
      { restoredType: "JOURNAL_ARTICLE", article: restored },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (revision.entityType === "TESTIMONIAL") {
    const { user, errorResponse } = await requireApiPermission(
      PERMISSIONS.TESTIMONIALS_MANAGE
    );
    if (errorResponse) return errorResponse;

    const targetId = revision.testimonialId || revision.entityId;
    const item = await prisma.testimonial.findUnique({
      where: { id: targetId },
    });
    if (!item) {
      return NextResponse.json(
        { error: "Target testimonial no longer exists." },
        { status: 404 }
      );
    }

    const snap = revision.snapshot || {};
    const restored = await prisma.$transaction(async (tx) => {
      await createContentRevision(tx, {
        entityType: "TESTIMONIAL",
        entityId: item.id,
        testimonialId: item.id,
        snapshot: item,
        changeNote: `Pre-restore backup before restoring v${revision.version}`,
        createdById: user.id,
      });

      return tx.testimonial.update({
        where: { id: item.id },
        data: {
          clientType: snap.clientType ?? item.clientType,
          vessel: snap.vessel ?? item.vessel,
          location: snap.location ?? item.location,
          rating: typeof snap.rating === "number" ? snap.rating : item.rating,
          iconName: snap.iconName ?? item.iconName,
          message: snap.message ?? item.message,
          highlight: snap.highlight ?? item.highlight,
          status: snap.status ?? item.status,
          sortOrder:
            typeof snap.sortOrder === "number" ? snap.sortOrder : item.sortOrder,
          updatedById: user.id,
        },
      });
    });

    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.TESTIMONIALS]);

    return NextResponse.json(
      { restoredType: "TESTIMONIAL", testimonial: restored },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { error: `Restore for ${revision.entityType} is not enabled in this module.` },
    { status: 400 }
  );
}
