import { redirect } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import HomepageDraftPreview from "@/components/admin/HomepageDraftPreview";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePreviewPage() {
  noStore();

  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin/login");
  }

  const homepage = await prisma.page.findFirst({
    where: { isHomepage: true },
    include: {
      sections: {
        where: { isEnabled: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  const [articles, testimonials, comfortableBoatsSetting] = await Promise.all([
    prisma.journalArticle.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      include: {
        featuredImage: { select: { url: true } },
      },
    }),
    prisma.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.websiteSetting.findUnique({
      where: { key: "comfortable_boats" },
      select: { draftValue: true, publishedValue: true },
    }),
  ]);

  const comfortableBoats =
    comfortableBoatsSetting?.draftValue ||
    comfortableBoatsSetting?.publishedValue ||
    null;

  return (
    <HomepageDraftPreview
      sections={homepage?.sections || []}
      articles={articles}
      testimonials={testimonials}
      comfortableBoats={comfortableBoats}
      isHomepagePreview={true}
    />
  );
}
