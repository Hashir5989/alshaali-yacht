import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updateSectionDraftSchema } from "@/lib/validators/pages";
import { validateSectionData } from "@/lib/validators/sections";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags, revalidateCmsPageTag } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const section = await prisma.pageSection.findUnique({
    where: { id: params.id },
    include: {
      page: { select: { id: true, title: true, slug: true, isHomepage: true } },
      updatedBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!section) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }

  return NextResponse.json(
    { section },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SECTIONS_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const envelope = updateSectionDraftSchema.safeParse(body);
  if (!envelope.success) {
    return NextResponse.json(
      { error: "Invalid request payload.", details: envelope.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.pageSection.findUnique({
    where: { id: params.id },
    include: { page: { select: { isHomepage: true, slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }

  let validatedDraftData = existing.draftData;
  if (envelope.data.draftData !== undefined) {
    const dataValidation = validateSectionData(
      existing.sectionType,
      envelope.data.draftData
    );
    if (!dataValidation.success) {
      return NextResponse.json(
        {
          error: "Section content validation failed.",
          details: dataValidation.error.flatten?.() || dataValidation.error.message,
        },
        { status: 400 }
      );
    }
    validatedDraftData = dataValidation.data;
  }

  const nextIsEnabled =
    envelope.data.isEnabled !== undefined
      ? envelope.data.isEnabled
      : existing.isEnabled;

  const updated = await prisma.$transaction(async (tx) => {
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
        envelope.data.changeNote ||
        `Pre-edit draft snapshot (${existing.sectionKey})`,
      createdById: user.id,
    });

    // Save draft only — never overwrite publishedData here
    return tx.pageSection.update({
      where: { id: existing.id },
      data: {
        isEnabled: nextIsEnabled,
        draftData: validatedDraftData,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  if (nextIsEnabled !== existing.isEnabled && existing.status === "PUBLISHED") {
    if (existing.page?.isHomepage) {
      revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.SECTIONS]);
    } else if (existing.page?.slug) {
      revalidateCmsPageTag(existing.page.slug);
    }
  }

  return NextResponse.json(
    { section: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
