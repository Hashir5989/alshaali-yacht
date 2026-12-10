import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { yachtCategorySchema } from "@/lib/validators/yachts";
import { createContentRevision } from "@/lib/revisions";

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

  const existing = await prisma.yachtCategory.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Yacht category not found." }, { status: 404 });
  }

  const merged = {
    name: existing.name,
    slug: existing.slug,
    sourceUrl: existing.sourceUrl,
    description: existing.description,
    featuredImageUrl: existing.featuredImageUrl,
    status: existing.status,
    sortOrder: existing.sortOrder,
    ...body,
  };
  const parsed = yachtCategorySchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const conflict = await prisma.yachtCategory.findFirst({
    where: { slug: d.slug, id: { not: existing.id } },
  });
  if (conflict) {
    return NextResponse.json({ error: "A category with this slug already exists." }, { status: 409 });
  }

  const category = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "YACHT_CATEGORY",
      entityId: existing.id,
      yachtCategoryId: existing.id,
      snapshot: existing,
      changeNote: "Pre-edit yacht category snapshot",
      createdById: user.id,
    });
    return tx.yachtCategory.update({
      where: { id: existing.id },
      data: {
        name: d.name,
        slug: d.slug,
        sourceUrl: d.sourceUrl || null,
        description: d.description || null,
        featuredImageUrl: d.featuredImageUrl || null,
        status: d.status,
        sortOrder: d.sortOrder || 0,
      },
    });
  });

  return NextResponse.json(
    { category },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.PAGES_DELETE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.yachtCategory.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Yacht category not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "YACHT_CATEGORY",
      entityId: existing.id,
      yachtCategoryId: existing.id,
      snapshot: existing,
      changeNote: "Deleted yacht category",
      createdById: user.id,
    });
    await tx.yachtCategory.delete({ where: { id: existing.id } });
  });
  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
