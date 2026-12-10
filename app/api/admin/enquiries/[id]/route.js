import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { enquiryUpdateSchema } from "@/lib/validators/yachts";

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_WRITE);
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.enquiry.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const enquiry = await prisma.enquiry.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      internalNotes: parsed.data.internalNotes || null,
    },
  });

  return NextResponse.json(
    { enquiry },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
