import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { reorderSectionsSchema } from "@/lib/validators/pages";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function PATCH(request) {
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

  const homepage = await prisma.page.findFirst({
    where: { isHomepage: true },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, sectionKey: true, sortOrder: true },
      },
    },
  });

  if (!homepage) {
    return NextResponse.json({ error: "Homepage not found." }, { status: 404 });
  }

  const existingIds = homepage.sections.map((s) => s.id);
  const { orderedIds } = parsed.data;
  const uniqueRequested = new Set(orderedIds);

  if (
    uniqueRequested.size !== existingIds.length ||
    !existingIds.every((id) => uniqueRequested.has(id))
  ) {
    return NextResponse.json(
      { error: "orderedIds must include every homepage section exactly once." },
      { status: 400 }
    );
  }

  const updatedSections = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "PAGE",
      entityId: homepage.id,
      pageId: homepage.id,
      snapshot: {
        title: homepage.title,
        slug: homepage.slug,
        template: homepage.template,
        status: homepage.status,
        sectionOrder: homepage.sections,
      },
      changeNote: "Pre-reorder homepage section snapshot",
      createdById: user.id,
    });

    for (let i = 0; i < orderedIds.length; i += 1) {
      await tx.pageSection.update({
        where: { id: orderedIds[i] },
        data: {
          sortOrder: i + 1,
          updatedById: user.id,
        },
      });
    }

    return tx.pageSection.findMany({
      where: { pageId: homepage.id },
      orderBy: { sortOrder: "asc" },
    });
  });

  revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.SECTIONS]);

  return NextResponse.json(
    { sections: updatedSections },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
