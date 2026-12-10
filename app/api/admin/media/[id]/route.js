import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { mediaMetadataSchema } from "@/lib/validators/media";
import { findMediaReferences, serializeMedia } from "@/lib/media/references";
import { deleteManagedLocalFile } from "@/lib/storage/mediaStorage";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.MEDIA_READ);
  if (errorResponse) return errorResponse;

  const media = await prisma.media.findUnique({
    where: { id: params.id },
    include: {
      uploadedBy: { select: { id: true, name: true } },
    },
  });

  if (!media) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

  const references = await findMediaReferences(media);

  return NextResponse.json(
    {
      media: serializeMedia(media),
      references,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.MEDIA_UPLOAD
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = mediaMetadataSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.media.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

  const updated = await prisma.media.update({
    where: { id: existing.id },
    data: {
      title:
        parsed.data.title !== undefined ? parsed.data.title : existing.title,
      altText:
        parsed.data.altText !== undefined
          ? parsed.data.altText
          : existing.altText,
    },
    include: {
      uploadedBy: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(
    { media: serializeMedia(updated) },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.MEDIA_DELETE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.media.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

  const references = await findMediaReferences(existing);
  if (references.length > 0) {
    return NextResponse.json(
      {
        error:
          "Cannot delete media while it is referenced by existing CMS content.",
        references,
      },
      { status: 409 }
    );
  }

  await prisma.media.delete({ where: { id: existing.id } });

  // Only remove managed uploads under public/uploads/; never touch public/assets/ or public/media/
  await deleteManagedLocalFile(existing.storageKey);

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
