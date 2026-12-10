import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { yachtSchema } from "@/lib/validators/yachts";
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

  const existing = await prisma.yacht.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Yacht not found." }, { status: 404 });
  }

  const merged = {
    name: existing.name,
    slug: existing.slug,
    sourceUrl: existing.sourceUrl,
    categoryId: existing.categoryId,
    shortDescription: existing.shortDescription,
    description: existing.description,
    featuredImageUrl: existing.featuredImageUrl,
    gallery: existing.gallery,
    specifications: existing.specifications,
    brochureUrl: existing.brochureUrl,
    lengthMeters: existing.lengthMeters,
    lengthFeet: existing.lengthFeet,
    beam: existing.beam,
    draft: existing.draft,
    fuelCapacity: existing.fuelCapacity,
    status: existing.status,
    sortOrder: existing.sortOrder,
    ...body,
  };
  const parsed = yachtSchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const conflict = await prisma.yacht.findFirst({
    where: { slug: d.slug, id: { not: existing.id } },
  });
  if (conflict) {
    return NextResponse.json({ error: "A yacht with this slug already exists." }, { status: 409 });
  }

  const yacht = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "YACHT",
      entityId: existing.id,
      yachtId: existing.id,
      snapshot: existing,
      changeNote: "Pre-edit yacht snapshot",
      createdById: user.id,
    });
    return tx.yacht.update({
      where: { id: existing.id },
      data: {
        name: d.name,
        slug: d.slug,
        sourceUrl: d.sourceUrl || null,
        categoryId: d.categoryId || null,
        shortDescription: d.shortDescription || null,
        description: d.description || null,
        featuredImageUrl: d.featuredImageUrl || null,
        gallery: d.gallery || null,
        specifications: d.specifications || null,
        brochureUrl: d.brochureUrl || null,
        lengthMeters: d.lengthMeters || null,
        lengthFeet: d.lengthFeet || null,
        beam: d.beam || null,
        draft: d.draft || null,
        fuelCapacity: d.fuelCapacity || null,
        status: d.status,
        sortOrder: d.sortOrder || 0,
        publishedAt:
          d.status === "PUBLISHED"
            ? existing.publishedAt || new Date()
            : existing.publishedAt,
      },
    });
  });

  return NextResponse.json(
    { yacht },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.PAGES_DELETE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.yacht.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Yacht not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "YACHT",
      entityId: existing.id,
      yachtId: existing.id,
      snapshot: existing,
      changeNote: "Deleted yacht",
      createdById: user.id,
    });
    await tx.yacht.delete({ where: { id: existing.id } });
  });
  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
