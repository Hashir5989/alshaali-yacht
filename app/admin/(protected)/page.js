import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentAdminUser, hasPermission, PERMISSIONS } from "@/lib/auth/rbac";
import { Home, FileText, Eye, History, ArrowRight } from "lucide-react";

export default async function AdminDashboardPage() {
  const user = await getCurrentAdminUser();

  const [
    totalPages,
    publishedPages,
    draftPages,
    totalSections,
    publishedSections,
    enabledSections,
    mediaCount,
    journalCount,
    publishedJournalCount,
    testimonialCount,
    publishedTestimonialCount,
    userCount,
    revisionCount,
    recentRevisions,
  ] = await Promise.all([
    prisma.page.count(),
    prisma.page.count({ where: { status: "PUBLISHED" } }),
    prisma.page.count({ where: { status: { not: "PUBLISHED" } } }),
    prisma.pageSection.count(),
    prisma.pageSection.count({ where: { status: "PUBLISHED" } }),
    prisma.pageSection.count({ where: { isEnabled: true } }),
    prisma.media.count(),
    prisma.journalArticle.count(),
    prisma.journalArticle.count({ where: { status: "PUBLISHED" } }),
    prisma.testimonial.count(),
    prisma.testimonial.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
    prisma.contentRevision.count(),
    prisma.contentRevision.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { name: true, email: true } },
        page: { select: { title: true, slug: true } },
        pageSection: { select: { sectionKey: true } },
      },
    }),
  ]);

  const cards = [
    {
      label: "Pages",
      value: totalPages,
      sub: `${publishedPages} Published · ${draftPages} Draft/Unpublished`,
    },
    {
      label: "Homepage Sections",
      value: totalSections,
      sub: `${publishedSections} Published · ${enabledSections} Enabled`,
    },
    {
      label: "Media Assets",
      value: mediaCount,
      sub: "Images & Video",
    },
    {
      label: "Journal Articles",
      value: journalCount,
      sub: `${publishedJournalCount} Published`,
    },
    {
      label: "Testimonials",
      value: testimonialCount,
      sub: `${publishedTestimonialCount} Published`,
    },
    {
      label: "Content Revisions",
      value: revisionCount,
      sub: `${userCount} Admin Account(s)`,
    },
  ];

  const canReadPages = hasPermission(user, PERMISSIONS.PAGES_READ);

  return (
    <div className="max-w-6xl space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E5E5E5] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#777777] font-medium">
            CMS Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-light text-[#202020] mt-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-[#777777] mt-1.5">
            Signed in as <strong className="text-[#202020] font-medium">{user?.role}</strong>. Draft edits are isolated from live public content until published.
          </p>
        </div>

        {canReadPages && (
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/homepage"
              className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Edit Homepage</span>
            </Link>
            <Link
              href="/admin/preview/homepage"
              target="_blank"
              className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Draft</span>
            </Link>
          </div>
        )}
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-[#E5E5E5] p-6 flex flex-col justify-between"
          >
            <span className="text-[10px] tracking-[0.24em] uppercase text-[#777777] font-medium">
              {card.label}
            </span>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-light text-[#202020]">
                {card.value}
              </span>
              <span className="text-xs text-[#777777] text-right">{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Shortcuts */}
      {canReadPages && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/admin/homepage"
            className="bg-white border border-[#E5E5E5] hover:border-[#202020] p-5 transition-colors flex items-center justify-between group"
          >
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#202020]">
                Homepage Sections
              </p>
              <p className="text-xs text-[#777777] mt-1">
                Manage all 8 homepage sections, drafts & publishing
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#777777] group-hover:text-[#202020]" />
          </Link>

          <Link
            href="/admin/pages"
            className="bg-white border border-[#E5E5E5] hover:border-[#202020] p-5 transition-colors flex items-center justify-between group"
          >
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#202020]">
                Pages Directory
              </p>
              <p className="text-xs text-[#777777] mt-1">
                Create, configure, publish & unpublish pages
              </p>
            </div>
            <FileText className="w-4 h-4 text-[#777777] group-hover:text-[#202020]" />
          </Link>

          <Link
            href="/admin/revisions"
            className="bg-white border border-[#E5E5E5] hover:border-[#202020] p-5 transition-colors flex items-center justify-between group"
          >
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#202020]">
                Revision History
              </p>
              <p className="text-xs text-[#777777] mt-1">
                Inspect snapshots and restore previous versions
              </p>
            </div>
            <History className="w-4 h-4 text-[#777777] group-hover:text-[#202020]" />
          </Link>
        </div>
      )}

      {/* Recent Revisions Activity */}
      <div className="bg-white border border-[#E5E5E5] p-6 sm:p-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xs tracking-[0.24em] uppercase text-[#202020] font-semibold">
            Recent Content Revisions
          </h2>
          {canReadPages && (
            <Link
              href="/admin/revisions"
              className="text-xs text-[#777777] hover:text-[#202020] underline"
            >
              View All
            </Link>
          )}
        </div>

        {recentRevisions.length === 0 ? (
          <p className="text-sm text-[#777777]">
            No content revisions recorded yet. Editing or publishing a page or section will record a versioned snapshot here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[#777777] uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 pr-4">Target</th>
                  <th className="py-2.5 pr-4">Version</th>
                  <th className="py-2.5 pr-4">Change Note</th>
                  <th className="py-2.5 pr-4">Author</th>
                  <th className="py-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentRevisions.map((rev) => (
                  <tr key={rev.id} className="border-b border-[#E5E5E5]/60">
                    <td className="py-3 pr-4 font-medium text-[#202020]">
                      {rev.pageSection?.sectionKey ||
                        rev.page?.title ||
                        rev.entityType}
                      <span className="block text-[10px] font-mono text-[#777777]">
                        {rev.entityType}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono">v{rev.version}</td>
                    <td className="py-3 pr-4 text-[#777777]">
                      {rev.changeNote || "—"}
                    </td>
                    <td className="py-3 pr-4 text-[#202020]">
                      {rev.createdBy?.name || "System"}
                    </td>
                    <td className="py-3 text-[#777777] font-mono">
                      {new Date(rev.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
