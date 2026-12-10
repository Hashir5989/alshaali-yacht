import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { yachtCategorySchema } from "@/lib/validators/yachts";
import { createContentRevision } from "@/lib/revisions";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const categories = await prisma.yachtCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { yachts: true } } },
  });

  return NextResponse.json(
    { categories },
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

  const parsed = yachtCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const conflict = await prisma.yachtCategory.findUnique({ where: { slug: d.slug } });
  if (conflict) {
    return NextResponse.json(
      { error: "A yacht category with this slug already exists." },
      { status: 409 }
    );
  }

  const category = await prisma.$transaction(async (tx) => {
    const created = await tx.yachtCategory.create({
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
    await createContentRevision(tx, {
      entityType: "YACHT_CATEGORY",
      entityId: created.id,
      yachtCategoryId: created.id,
      snapshot: created,
      changeNote: "Created yacht category",
      createdById: user.id,
    });
    return created;
  });

  return NextResponse.json(
    { category },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
