import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updatePageSchema } from "@/lib/validators/pages";
import { createContentRevision } from "@/lib/revisions";
import { revalidateCmsPageTag } from "@/lib/cms/revalidate";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const page = await prisma.page.findUnique({
    where: { id: params.id },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
      seoMetadata: true,
      updatedBy: { select: { id: true, name: true, email: true } },
      revisions: {
        take: 25,
        orderBy: { createdAt: "desc" },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json(
    { page },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request, { params }) {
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

  const parsed = updatePageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.page.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  if (existing.isHomepage) {
    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      return NextResponse.json(
        { error: "Homepage slug cannot be changed." },
        { status: 409 }
      );
    }
    if (parsed.data.template && parsed.data.template !== "HOME") {
      return NextResponse.json(
        { error: "Homepage template must remain HOME." },
        { status: 409 }
      );
    }
  } else if (parsed.data.template === "HOME") {
    return NextResponse.json(
      { error: "Only the primary homepage may use the HOME template." },
      { status: 409 }
    );
  }

  if (parsed.data.slug && parsed.data.slug !== existing.slug) {
    const slugConflict = await prisma.page.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    });
    if (slugConflict) {
      return NextResponse.json(
        { error: `A page with slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }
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
      changeNote: parsed.data.changeNote || "Pre-edit page snapshot",
      createdById: user.id,
    });

    return tx.page.update({
      where: { id: existing.id },
      data: {
        title: parsed.data.title ?? existing.title,
        slug: parsed.data.slug ?? existing.slug,
        template: parsed.data.template ?? existing.template,
        updatedById: user.id,
      },
      include: {
        _count: { select: { sections: true, revisions: true } },
        updatedBy: { select: { id: true, name: true, email: true } },
        seoMetadata: true,
      },
    });
  });

  if (!existing.isHomepage && existing.status === "PUBLISHED") {
    revalidateCmsPageTag(existing.slug);
    if (updated.slug !== existing.slug) {
      revalidateCmsPageTag(updated.slug);
    }
  }

  return NextResponse.json(
    { page: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.PAGES_DELETE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.page.findUnique({
    where: { id: params.id },
    select: { id: true, isHomepage: true, title: true, slug: true, status: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  if (existing.isHomepage) {
    return NextResponse.json(
      { error: "The primary homepage cannot be deleted." },
      { status: 409 }
    );
  }

  await prisma.page.delete({ where: { id: existing.id } });

  if (existing.status === "PUBLISHED") {
    revalidateCmsPageTag(existing.slug);
  }

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
