import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags, revalidateSiteChromeTags, revalidateCmsPageTag } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";
import { SITE_CACHE_TAGS } from "@/lib/cms/site";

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

  const updated = await prisma.$transaction(async (tx) => {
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

    return tx.page.update({
      where: { id: existing.id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        updatedById: user.id,
      },
    });
  });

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
