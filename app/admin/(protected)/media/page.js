import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import { serializeMedia } from "@/lib/media/references";
import MediaLibraryClient from "@/components/admin/MediaLibraryClient";

export default async function AdminMediaPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.MEDIA_READ)) {
    redirect("/admin");
  }

  const limit = 18;
  const [items, total] = await Promise.all([
    prisma.media.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.media.count(),
  ]);

  return (
    <MediaLibraryClient
      user={user}
      initialMedia={items.map(serializeMedia)}
      initialPagination={{
        page: 1,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
    />
  );
}
