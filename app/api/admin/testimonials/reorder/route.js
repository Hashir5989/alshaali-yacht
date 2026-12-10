import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { reorderTestimonialsSchema } from "@/lib/validators/testimonials";
import { revalidateHomepageTags } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";

export async function PATCH(request) {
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

  const parsed = reorderTestimonialsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.testimonial.findMany({
    select: { id: true },
  });
  const existingIds = new Set(existing.map((t) => t.id));
  const requestedIds = new Set(parsed.data.orderedIds);

  if (
    requestedIds.size !== existingIds.size ||
    ![...existingIds].every((id) => requestedIds.has(id))
  ) {
    return NextResponse.json(
      { error: "orderedIds must include every testimonial exactly once." },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    for (let i = 0; i < parsed.data.orderedIds.length; i += 1) {
      await tx.testimonial.update({
        where: { id: parsed.data.orderedIds[i] },
        data: { sortOrder: i + 1, updatedById: user.id },
      });
    }

    return tx.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { updatedBy: { select: { id: true, name: true } } },
    });
  });

  revalidateHomepageTags([HOMEPAGE_CACHE_TAGS.TESTIMONIALS]);

  return NextResponse.json(
    { testimonials: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
