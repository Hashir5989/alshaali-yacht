import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import SeoManagerClient from "@/components/admin/SeoManagerClient";

export default async function AdminSeoPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.SEO_MANAGE)) {
    redirect("/admin");
  }

  const [pages, imageAssets] = await Promise.all([
    prisma.page.findMany({
      orderBy: [{ isHomepage: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        isHomepage: true,
        status: true,
        seoMetadata: true,
      },
    }),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
  ]);

  return (
    <SeoManagerClient
      initialPages={pages}
      initialImages={imageAssets}
      canUploadMedia={hasPermission(user, PERMISSIONS.MEDIA_UPLOAD)}
    />
  );
}
