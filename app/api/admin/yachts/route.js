import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { yachtSchema } from "@/lib/validators/yachts";
import { createContentRevision } from "@/lib/revisions";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const [yachts, categories] = await Promise.all([
    prisma.yacht.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { category: true },
    }),
    prisma.yachtCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return NextResponse.json(
    { yachts, categories },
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

  const parsed = yachtSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const conflict = await prisma.yacht.findUnique({ where: { slug: d.slug } });
  if (conflict) {
    return NextResponse.json(
      { error: "A yacht with this slug already exists." },
      { status: 409 }
    );
  }

  let categoryId = null;
  if (typeof d.categoryId === "string" && d.categoryId) {
    const category = await prisma.yachtCategory.findUnique({
      where: { id: d.categoryId },
      select: { id: true },
    });
    if (!category) {
      return NextResponse.json({ error: "Yacht category not found." }, { status: 400 });
    }
    categoryId = category.id;
  }

  const status = d.status;
  const yacht = await prisma.$transaction(async (tx) => {
    const created = await tx.yacht.create({
      data: {
        name: d.name,
        slug: d.slug,
        sourceUrl: d.sourceUrl || null,
        categoryId,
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
        status,
        sortOrder: d.sortOrder || 0,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
    });
    await createContentRevision(tx, {
      entityType: "YACHT",
      entityId: created.id,
      yachtId: created.id,
      snapshot: created,
      changeNote: "Created yacht",
      createdById: user.id,
    });
    return created;
  });

  return NextResponse.json(
    { yacht },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
