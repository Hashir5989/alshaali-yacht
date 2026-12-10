import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import JournalManagerClient from "@/components/admin/JournalManagerClient";

export default async function AdminJournalPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.JOURNAL_MANAGE)) {
    redirect("/admin");
  }

  const limit = 12;
  const [articles, total, imageAssets] = await Promise.all([
    prisma.journalArticle.findMany({
      take: limit,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        featuredImage: { select: { id: true, filename: true, url: true, altText: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.journalArticle.count(),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
  ]);

  return (
    <JournalManagerClient
      initialArticles={articles}
      initialPagination={{
        page: 1,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
      initialImages={imageAssets}
      canUploadMedia={hasPermission(user, PERMISSIONS.MEDIA_UPLOAD)}
    />
  );
}
