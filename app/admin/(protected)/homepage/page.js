import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import HomepageEditorClient from "@/components/admin/HomepageEditorClient";
import { DEFAULT_COMFORTABLE_BOATS } from "@/lib/cms/homepage";

export default async function AdminHomepagePage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin");
  }

  const homepage = await prisma.page.findFirst({
    where: { isHomepage: true },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
        include: {
          updatedBy: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  const [mediaAssets, revisions, comfortableBoatsSetting] = await Promise.all([
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        filename: true,
        mediaType: true,
        url: true,
        altText: true,
        title: true,
      },
    }),
    prisma.contentRevision.findMany({
      where: { entityType: "PAGE_SECTION", pageId: homepage?.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.websiteSetting.findUnique({
      where: { key: "comfortable_boats" },
      select: {
        id: true,
        draftValue: true,
        publishedValue: true,
      },
    }),
  ]);

  const initialComfortableBoats = {
    draftValue:
      comfortableBoatsSetting?.draftValue ||
      comfortableBoatsSetting?.publishedValue ||
      DEFAULT_COMFORTABLE_BOATS,
    publishedValue:
      comfortableBoatsSetting?.publishedValue || DEFAULT_COMFORTABLE_BOATS,
  };

  return (
    <HomepageEditorClient
      user={user}
      initialSections={homepage?.sections || []}
      mediaAssets={mediaAssets}
      initialRevisions={revisions}
      initialComfortableBoats={initialComfortableBoats}
    />
  );
}
