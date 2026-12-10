import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { mediaMetadataSchema, mediaQuerySchema } from "@/lib/validators/media";
import { validateUploadedFile } from "@/lib/storage/mediaValidation";
import { saveLocalMediaFile } from "@/lib/storage/mediaStorage";
import { serializeMedia } from "@/lib/media/references";

export async function GET(request) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.MEDIA_READ);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const parsed = mediaQuerySchema.safeParse({
    search: searchParams.get("search") || "",
    mediaType: searchParams.get("mediaType") || "ALL",
    page: searchParams.get("page") || 1,
    limit: searchParams.get("limit") || 18,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters." },
      { status: 400 }
    );
  }

  const { search, mediaType, page, limit } = parsed.data;
  const skip = (page - 1) * limit;

  const where = {
    ...(mediaType !== "ALL" ? { mediaType } : {}),
    ...(search
      ? {
          OR: [
            { filename: { contains: search, mode: "insensitive" } },
            { originalName: { contains: search, mode: "insensitive" } },
            { title: { contains: search, mode: "insensitive" } },
            { altText: { contains: search, mode: "insensitive" } },
            { url: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.media.count({ where }),
  ]);

  return NextResponse.json(
    {
      media: items.map(serializeMedia),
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
    PERMISSIONS.MEDIA_UPLOAD
  );
  if (errorResponse) return errorResponse;

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "File is required." }, { status: 400 });
  }

  const metaParsed = mediaMetadataSchema.safeParse({
    title: formData.get("title") ? String(formData.get("title")) : null,
    altText: formData.get("altText") ? String(formData.get("altText")) : null,
  });

  if (!metaParsed.success) {
    return NextResponse.json(
      { error: "Invalid metadata.", details: metaParsed.error.flatten() },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const validation = validateUploadedFile({ file, buffer });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const saved = await saveLocalMediaFile({
    buffer,
    originalName: file.name,
    extension: validation.extension,
  });

  const record = await prisma.media.create({
    data: {
      filename: saved.filename,
      originalName: file.name,
      mimeType: validation.mimeType,
      mediaType: validation.mediaType,
      sizeBytes: validation.sizeBytes,
      url: saved.url,
      storageKey: saved.storageKey,
      storageProvider: saved.storageProvider,
      title: metaParsed.data.title || file.name,
      altText: metaParsed.data.altText || null,
      uploadedById: user.id,
    },
    include: {
      uploadedBy: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(
    { media: serializeMedia(record) },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
