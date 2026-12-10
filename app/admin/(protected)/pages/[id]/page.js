import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import PageDetailClient from "@/components/admin/PageDetailClient";

export default async function AdminPageDetailPage({ params }) {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin");
  }

  const page = await prisma.page.findUnique({
    where: { id: params.id },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
      seoMetadata: true,
      revisions: {
        take: 25,
        orderBy: { createdAt: "desc" },
        include: { createdBy: { select: { id: true, name: true, email: true } } },
      },
    },
  });

  if (!page) {
    notFound();
  }

  const mediaAssets = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      filename: true,
      mediaType: true,
      url: true,
      altText: true,
      title: true,
    },
  });

  return (
    <PageDetailClient
      user={user}
      initialPage={page}
      initialMediaAssets={mediaAssets}
    />
  );
}
