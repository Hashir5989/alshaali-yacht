import { notFound, redirect } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import HomepageDraftPreview from "@/components/admin/HomepageDraftPreview";

export const dynamic = "force-dynamic";

export default async function AdminPageDraftPreviewPage({ params }) {
  noStore();

  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin/login");
  }

  const page = await prisma.page.findUnique({
    where: { id: params.id },
    include: {
      sections: {
        where: { isEnabled: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!page) {
    notFound();
  }

  const [articles, testimonials] = await Promise.all([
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
  ]);

  return (
    <HomepageDraftPreview
      sections={page.sections || []}
      articles={articles}
      testimonials={testimonials}
      pageTitle={page.title}
      pageSlug={page.slug}
      backHref={page.isHomepage ? "/admin/homepage" : `/admin/pages/${page.id}`}
      backLabel={
        page.isHomepage ? "Back to Homepage Editor" : "Back to Page Editor"
      }
    />
  );
}
