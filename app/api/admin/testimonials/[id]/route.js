import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updateTestimonialSchema } from "@/lib/validators/testimonials";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function PATCH(request, { params }) {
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

  const parsed = updateTestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.testimonial.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 }
    );
  }

  const d = parsed.data;
  const updated = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "TESTIMONIAL",
      entityId: existing.id,
      testimonialId: existing.id,
      snapshot: existing,
      changeNote:
        d.changeNote || `Pre-edit testimonial snapshot (${existing.vessel})`,
      createdById: user.id,
    });

    return tx.testimonial.update({
      where: { id: existing.id },
      data: {
        clientType: d.clientType ?? existing.clientType,
        vessel: d.vessel ?? existing.vessel,
        location: d.location ?? existing.location,
        rating: d.rating ?? existing.rating,
        iconName: d.iconName ?? existing.iconName,
        message: d.message ?? existing.message,
        highlight: d.highlight ?? existing.highlight,
        status: d.status ?? existing.status,
        sortOrder: d.sortOrder ?? existing.sortOrder,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true } },
      },
    });
  });

  if (existing.status === "PUBLISHED" || updated.status === "PUBLISHED") {
    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.TESTIMONIALS]);
  }

  return NextResponse.json(
    { testimonial: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.TESTIMONIALS_MANAGE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.testimonial.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "TESTIMONIAL",
      entityId: existing.id,
      testimonialId: null,
      snapshot: existing,
      changeNote: `Deleted testimonial (${existing.vessel})`,
      createdById: user.id,
    });

    await tx.testimonial.delete({ where: { id: existing.id } });
  });

  if (existing.status === "PUBLISHED") {
    revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.TESTIMONIALS]);
  }

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
