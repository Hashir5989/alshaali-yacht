import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createTestimonialSchema } from "@/lib/validators/testimonials";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function GET(request) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.TESTIMONIALS_MANAGE
  );
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") || "").trim();
  const status = searchParams.get("status") || "ALL";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
  const skip = (page - 1) * limit;

  const where = {
    ...(status !== "ALL" && ["DRAFT", "PUBLISHED", "UNPUBLISHED"].includes(status)
      ? { status }
      : {}),
    ...(search
      ? {
          OR: [
            { clientType: { contains: search, mode: "insensitive" } },
            { vessel: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
            { message: { contains: search, mode: "insensitive" } },
            { highlight: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [testimonials, total] = await Promise.all([
    prisma.testimonial.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        updatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.testimonial.count({ where }),
  ]);

  return NextResponse.json(
    {
      testimonials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.TESTIMONIALS_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createTestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const created = await prisma.$transaction(async (tx) => {
    let sortOrder = d.sortOrder;
    if (sortOrder === undefined) {
      const maxSort = await tx.testimonial.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder || 0) + 1;
    }

    const item = await tx.testimonial.create({
      data: {
        clientType: d.clientType,
        vessel: d.vessel,
        location: d.location,
        rating: d.rating,
        iconName: d.iconName,
        message: d.message,
        highlight: d.highlight,
        status: d.status,
        sortOrder,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true } },
      },
    });

    await createContentRevision(tx, {
      entityType: "TESTIMONIAL",
      entityId: item.id,
      testimonialId: item.id,
      snapshot: item,
      changeNote: d.changeNote || `Created testimonial (${item.vessel})`,
      createdById: user.id,
    });

    return item;
  });

  if (created.status === "PUBLISHED") {
    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.TESTIMONIALS]);
  }

  return NextResponse.json(
    { testimonial: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
