import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags, revalidateSiteChromeTags, revalidateCmsPageTag } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";
import { SITE_CACHE_TAGS } from "@/lib/cms/site";
import {
  buildPublishedSectionPatch,
  cloneSectionData,
} from "@/lib/cms/pageSections";

export async function POST(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.PAGES_PUBLISH
  );
  if (errorResponse) return errorResponse;

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const existing = await prisma.page.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  const publishResult = await prisma.$transaction(async (tx) => {
    const sections = existing.isHomepage
      ? []
      : await tx.pageSection.findMany({
          where: { pageId: existing.id },
          orderBy: { sortOrder: "asc" },
        });

    const sectionPatches = [];
    for (const section of sections) {
      const result = buildPublishedSectionPatch(section);
      if (!result.success) {
        return {
          error: `Section "${section.sectionKey}" has invalid draft content: ${result.error}`,
        };
      }
      sectionPatches.push({ section, patch: result.patch });
    }

    const publishedAt = new Date();
    await createContentRevision(tx, {
      entityType: "PAGE",
      entityId: existing.id,
      pageId: existing.id,
      snapshot: {
        title: existing.title,
        slug: existing.slug,
        template: existing.template,
        status: existing.status,
      },
      changeNote:
        (typeof body?.changeNote === "string" && body.changeNote.trim()) ||
        `Published page (${existing.slug})`,
      createdById: user.id,
    });

    for (const { section, patch } of sectionPatches) {
      await createContentRevision(tx, {
        entityType: "PAGE_SECTION",
        entityId: section.id,
        pageId: existing.id,
        pageSectionId: section.id,
        snapshot: {
          sectionKey: section.sectionKey,
          sectionType: section.sectionType,
          sortOrder: section.sortOrder,
          isEnabled: section.isEnabled,
          status: section.status,
          draftData: cloneSectionData(section.draftData),
          publishedData: cloneSectionData(section.publishedData),
          publishedAt: section.publishedAt,
        },
        changeNote:
          (typeof body?.changeNote === "string" && body.changeNote.trim()) ||
          `Published section (${section.sectionKey})`,
        createdById: user.id,
      });

      await tx.pageSection.update({
        where: { id: section.id },
        data: {
          ...patch,
          updatedById: user.id,
        },
      });
    }

    return {
      page: await tx.page.update({
        where: { id: existing.id },
        data: {
          status: "PUBLISHED",
          publishedAt,
          updatedById: user.id,
        },
      }),
    };
  });

  if (publishResult.error) {
    return NextResponse.json(
      { error: publishResult.error },
      { status: 400 }
    );
  }
  const updated = publishResult.page;

  if (existing.isHomepage) {
    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.HOMEPAGE]);
  } else {
    revalidateCmsPageTag(updated.slug);
  }
  revalidateSiteChromeTags([SITE_CACHE_TAGS.NAVIGATION]);

  return NextResponse.json(
    { page: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
