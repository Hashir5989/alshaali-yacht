import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createPageSchema } from "@/lib/validators/pages";
import { createContentRevision } from "@/lib/revisions";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const pages = await prisma.page.findMany({
    orderBy: [{ isHomepage: "desc" }, { updatedAt: "desc" }],
    include: {
      _count: { select: { sections: true, revisions: true } },
      updatedBy: { select: { id: true, name: true, email: true } },
      seoMetadata: { select: { metaTitle: true, includeInSitemap: true } },
    },
  });

  return NextResponse.json(
    { pages },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.PAGES_WRITE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existingSlug = await prisma.page.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existingSlug) {
    return NextResponse.json(
      { error: `A page with slug "${parsed.data.slug}" already exists.` },
      { status: 409 }
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const page = await tx.page.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug,
        template: parsed.data.template,
        isHomepage: false,
        status: "DRAFT",
        createdById: user.id,
        updatedById: user.id,
      },
    });

    await tx.seoMetadata.create({
      data: {
        pageId: page.id,
        metaTitle: `${parsed.data.title} | Al Shaali Marine`,
        metaDescription: `${parsed.data.title} — Al Shaali Marine`,
        updatedById: user.id,
      },
    });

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
      changeNote: parsed.data.changeNote || "Initial draft page created",
      createdById: user.id,
    });

    return tx.page.findUnique({
      where: { id: page.id },
      include: {
        _count: { select: { sections: true, revisions: true } },
        updatedBy: { select: { id: true, name: true, email: true } },
        seoMetadata: true,
      },
    });
  });

  return NextResponse.json(
    { page: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
