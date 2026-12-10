import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updateSectionDraftSchema } from "@/lib/validators/pages";
import { validateSectionData } from "@/lib/validators/sections";
import { createContentRevision } from "@/lib/revisions";
import { revalidateCmsPageTag } from "@/lib/cms/revalidate";

async function getPageSection(pageId, sectionId) {
  return prisma.pageSection.findFirst({
    where: {
      id: sectionId,
      pageId,
    },
    include: {
      page: { select: { id: true, isHomepage: true, slug: true, template: true } },
      updatedBy: { select: { id: true, name: true, email: true } },
    },
  });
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

  const parsed = updateSectionDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await getPageSection(params.id, params.sectionId);
  if (!existing) {
    return NextResponse.json({ error: "Page section not found." }, { status: 404 });
  }
  if (existing.page.isHomepage) {
    return NextResponse.json(
      { error: "Homepage sections must be managed from the Homepage CMS." },
      { status: 409 }
    );
  }

  let validatedDraftData = existing.draftData;
  if (parsed.data.draftData !== undefined) {
    const validation = validateSectionData(
      existing.sectionType,
      parsed.data.draftData
    );
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Section content validation failed.",
          details: validation.error.flatten?.() || validation.error.message,
        },
        { status: 400 }
      );
    }
    validatedDraftData = validation.data;
  }

  const nextIsEnabled =
    parsed.data.isEnabled !== undefined
      ? parsed.data.isEnabled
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
        parsed.data.changeNote?.trim() ||
        `Pre-edit draft snapshot (${existing.sectionKey})`,
      createdById: user.id,
    });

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

  if (nextIsEnabled !== existing.isEnabled) {
    revalidateCmsPageTag(existing.page.slug);
  }

  return NextResponse.json(
    { section: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SECTIONS_MANAGE
  );
  if (errorResponse) return errorResponse;

  const existing = await getPageSection(params.id, params.sectionId);
  if (!existing) {
    return NextResponse.json({ error: "Page section not found." }, { status: 404 });
  }
  if (existing.page.isHomepage) {
    return NextResponse.json(
      { error: "Homepage sections must be managed from the Homepage CMS." },
      { status: 409 }
    );
  }

  await prisma.$transaction(async (tx) => {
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
      changeNote: `Deleted section (${existing.sectionKey})`,
      createdById: user.id,
    });

    await tx.pageSection.delete({ where: { id: existing.id } });
  });

  revalidateCmsPageTag(existing.page.slug);

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
