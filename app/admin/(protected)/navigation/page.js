import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import { getNavigationPublishStatus } from "@/lib/cms/navigation";
import NavigationManagerClient from "@/components/admin/NavigationManagerClient";

export default async function AdminNavigationPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.NAVIGATION_MANAGE)) {
    redirect("/admin");
  }

  const [menus, pages, logos, revisions, publishStatus] = await Promise.all([
    prisma.navigationMenu.findMany({
      orderBy: { location: "asc" },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          include: {
            page: { select: { id: true, title: true, slug: true, status: true } },
            logoMedia: { select: { id: true, filename: true, url: true, altText: true } },
          },
        },
      },
    }),
    prisma.page.findMany({
      orderBy: [{ isHomepage: "desc" }, { title: "asc" }],
      select: { id: true, title: true, slug: true, isHomepage: true, status: true },
    }),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
    prisma.contentRevision.findMany({
      where: { entityType: { in: ["NAVIGATION_ITEM", "NAVIGATION_MENU"] } },
      take: 25,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    getNavigationPublishStatus(prisma),
  ]);

  return (
    <NavigationManagerClient
      initialMenus={menus}
      pages={pages}
      logos={logos}
      initialRevisions={revisions}
      initialPublishStatus={publishStatus}
    />
  );
}
