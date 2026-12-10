import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { validateUploadedFile } from "@/lib/storage/mediaValidation";
import {
  deleteManagedLocalFile,
  saveLocalMediaFile,
} from "@/lib/storage/mediaStorage";
import {
  serializeMedia,
  updateMediaUrlReferences,
} from "@/lib/media/references";
import { revalidateHomepageTags, revalidateSiteChromeTags, revalidateJournalTags } from "@/lib/cms/revalidate";
import { HOMEPAGE_CACHE_TAGS } from "@/lib/cms/homepage";
import { SITE_CACHE_TAGS } from "@/lib/cms/site";

export async function POST(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.MEDIA_UPLOAD
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.media.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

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

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const validation = validateUploadedFile({ file, buffer });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  if (validation.mediaType !== existing.mediaType) {
    return NextResponse.json(
      {
        error: `Replacement file must match existing media type (${existing.mediaType}).`,
      },
      { status: 400 }
    );
  }

  // Always save new file under public/uploads/YYYY/MM/ so public/assets/ and public/media/ are never modified
  const saved = await saveLocalMediaFile({
    buffer,
    originalName: file.name,
    extension: validation.extension,
  });

  const oldUrl = existing.url;
  const oldStorageKey = existing.storageKey;

  let updated;
  try {
    updated = await prisma.$transaction(async (tx) => {
      const nextMedia = await tx.media.update({
        where: { id: existing.id },
        data: {
          filename: saved.filename,
          originalName: file.name,
          mimeType: validation.mimeType,
          mediaType: validation.mediaType,
          sizeBytes: validation.sizeBytes,
          url: saved.url,
          storageKey: saved.storageKey,
          storageProvider: saved.storageProvider,
          uploadedById: user.id,
        },
        include: {
          uploadedBy: { select: { id: true, name: true } },
        },
      });

      await updateMediaUrlReferences(tx, oldUrl, saved.url);
      return nextMedia;
    });
  } catch (err) {
    await deleteManagedLocalFile(saved.storageKey).catch(() => {});
    throw err;
  }

  // Remove prior managed upload if applicable (seeded public/assets & public/media stay untouched)
  await deleteManagedLocalFile(oldStorageKey).catch(() => {});

  revalidateHomepageTags([
    HOMEPAGE_CACHE_TAGS.SECTIONS,
    HOMEPAGE_CACHE_TAGS.JOURNAL,
    HOMEPAGE_CACHE_TAGS.COMFORTABLE_BOATS,
  ]);
  revalidateJournalTags([]);
  revalidateSiteChromeTags([
    SITE_CACHE_TAGS.NAVIGATION,
    SITE_CACHE_TAGS.SETTINGS,
  ]);

  return NextResponse.json(
    { media: serializeMedia(updated) },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
