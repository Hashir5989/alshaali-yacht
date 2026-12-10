import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { reorderSectionsSchema } from "@/lib/validators/pages";
import { createContentRevision } from "@/lib/revisions";
import { validateOrderedSectionIds } from "@/lib/cms/pageSections";
import { revalidateCmsPageTag } from "@/lib/cms/revalidate";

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

  const parsed = reorderSectionsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const page = await prisma.page.findUnique({
    where: { id: params.id },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }
  if (page.isHomepage) {
    return NextResponse.json(
      { error: "Homepage sections must be managed from the Homepage CMS." },
      { status: 409 }
    );
  }

  if (
    !validateOrderedSectionIds(
      parsed.data.orderedIds,
      page.sections.map((section) => section.id)
    )
  ) {
    return NextResponse.json(
      { error: "orderedIds must include every page section exactly once." },
      { status: 400 }
    );
  }

  const updatedSections = await prisma.$transaction(async (tx) => {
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
      changeNote: "Pre-reorder page section snapshot",
      createdById: user.id,
    });

    for (let index = 0; index < parsed.data.orderedIds.length; index += 1) {
      await tx.pageSection.update({
        where: { id: parsed.data.orderedIds[index] },
        data: {
          sortOrder: index + 1,
          updatedById: user.id,
        },
      });
    }

    return tx.pageSection.findMany({
      where: { pageId: page.id },
      orderBy: { sortOrder: "asc" },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  revalidateCmsPageTag(page.slug);

  return NextResponse.json(
    { sections: updatedSections },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
