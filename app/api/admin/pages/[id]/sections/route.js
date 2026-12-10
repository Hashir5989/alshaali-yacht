import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createContentRevision } from "@/lib/revisions";
import { validateSectionData } from "@/lib/validators/sections";
import {
  cloneSectionData,
  createSectionKey,
  validatePageSectionMutation,
} from "@/lib/cms/pageSections";
import {
  getSectionRegistryEntry,
  getCompatibleSectionTypes,
} from "@/lib/cms/sectionRegistry";
import { reorderSectionsSchema } from "@/lib/validators/pages";

async function getPage(pageId) {
  return prisma.page.findUnique({
    where: { id: pageId },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const page = await getPage(params.id);
  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json(
    {
      sections: page.sections,
      compatibleTypes: getCompatibleSectionTypes(page.template, page.isHomepage),
      isHomepage: page.isHomepage,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request, { params }) {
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

  const sectionType =
    typeof body?.sectionType === "string" ? body.sectionType : "";
  const page = await getPage(params.id);
  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }
  if (page.isHomepage) {
    return NextResponse.json(
      { error: "Homepage sections must be managed from the Homepage CMS." },
      { status: 409 }
    );
  }

  const entry = getSectionRegistryEntry(sectionType);
  if (!entry) {
    return NextResponse.json(
      { error: "Unsupported section type." },
      { status: 400 }
    );
  }

  const compatibility = validatePageSectionMutation({
    sectionType,
    template: page.template,
    isHomepage: page.isHomepage,
  });
  if (!compatibility.success) {
    return NextResponse.json({ error: compatibility.error }, { status: 400 });
  }

  const proposedData =
    body?.draftData !== undefined
      ? body.draftData
      : cloneSectionData(entry.defaultData);
  const validation = validateSectionData(sectionType, proposedData);
  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Section content validation failed.",
        details: validation.error.flatten?.() || validation.error.message,
      },
      { status: 400 }
    );
  }

  const sectionKey = createSectionKey(sectionType, page.sections);
  const nextSortOrder =
    page.sections.reduce((max, section) => Math.max(max, section.sortOrder), 0) + 1;
  const isEnabled =
    typeof body?.isEnabled === "boolean" ? body.isEnabled : true;

  const created = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "PAGE",
      entityId: page.id,
      pageId: page.id,
      snapshot: {
        title: page.title,
        slug: page.slug,
        template: page.template,
        status: page.status,
        sectionOrder: page.sections.map((section) => ({
          id: section.id,
          sectionKey: section.sectionKey,
          sortOrder: section.sortOrder,
        })),
      },
      changeNote: body?.changeNote?.trim() || `Added draft section (${sectionKey})`,
      createdById: user.id,
    });

    return tx.pageSection.create({
      data: {
        pageId: page.id,
        sectionKey,
        sectionType,
        sortOrder: nextSortOrder,
        isEnabled,
        status: "DRAFT",
        draftData: validation.data,
        publishedData: null,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  return NextResponse.json(
    { section: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
