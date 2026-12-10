import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { validateSectionData } from "@/lib/validators/sections";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags, revalidateCmsPageTag } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function POST(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SECTIONS_PUBLISH
  );
  if (errorResponse) return errorResponse;

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const existing = await prisma.pageSection.findUnique({
    where: { id: params.id },
    include: { page: { select: { isHomepage: true, slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }

  const dataValidation = validateSectionData(
    existing.sectionType,
    existing.draftData
  );
  if (!dataValidation.success) {
    return NextResponse.json(
      {
        error: "Cannot publish invalid draft data.",
        details: dataValidation.error.flatten?.() || dataValidation.error.message,
      },
      { status: 400 }
    );
  }

  const published = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "PAGE_SECTION",
      entityId: existing.id,
      pageId: existing.pageId,
      pageSectionId: existing.id,
      snapshot: {
        sectionKey: existing.sectionKey,
        sectionType: existing.sectionType,
        sortOrder: existing.sortOrder,
        isEnabled: existing.isEnabled,
        status: existing.status,
        draftData: existing.draftData,
        publishedData: existing.publishedData,
      },
      changeNote:
        (typeof body?.changeNote === "string" && body.changeNote.trim()) ||
        `Published section (${existing.sectionKey})`,
      createdById: user.id,
    });

    return tx.pageSection.update({
      where: { id: existing.id },
      data: {
        publishedData: dataValidation.data,
        status: "PUBLISHED",
        publishedAt: new Date(),
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  if (existing.page?.isHomepage) {
    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.SECTIONS]);
  } else if (existing.page?.slug) {
    revalidateCmsPageTag(existing.page.slug);
  }

  return NextResponse.json(
    { section: published },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
