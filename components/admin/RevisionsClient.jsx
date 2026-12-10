"use client";

import { useState } from "react";
import { RotateCcw, Eye, CheckCircle2, AlertCircle } from "lucide-react";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

export default function RevisionsClient({ user, initialRevisions }) {
  const [revisions, setRevisions] = useState(initialRevisions);
  const [filterType, setFilterType] = useState("ALL");
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const canRestoreSection = hasPermission(user, "sections.manage");
  const canRestorePage = hasPermission(user, "pages.write");
  const canRestoreNav = hasPermission(user, "navigation.manage");
  const canRestoreSettings = hasPermission(user, "settings.manage");
  const canRestoreJournal = hasPermission(user, "journal.manage");
  const canRestoreTestimonials = hasPermission(user, "testimonials.manage");
  const canRestoreYachts = hasPermission(user, "pages.write");

  const filtered =
    filterType === "ALL"
      ? revisions
      : revisions.filter((r) => r.entityType === filterType);

  const handleRestore = async (rev) => {
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/revisions/${rev.id}/restore`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Restore failed." });
      } else {
        setFeedback({
          type: "success",
          message: `Restored ${rev.entityType} v${rev.version} safely to draft.`,
        });
        const listRes = await fetch("/api/admin/revisions?limit=50");
        if (listRes.ok) {
          const listData = await listRes.json();
          setRevisions(listData.revisions || []);
        }
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            Audit & Version Control
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Content Revision History
          </h1>
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="bg-white border border-[#E5E5E5] px-3.5 py-2 text-xs uppercase tracking-wider text-[#202020]"
        >
          <option value="ALL">All Types</option>
          <option value="PAGE_SECTION">Page Sections</option>
          <option value="PAGE">Pages</option>
          <option value="NAVIGATION_ITEM">Navigation Items</option>
          <option value="WEBSITE_SETTING">Website Settings</option>
          <option value="JOURNAL_ARTICLE">Journal Articles</option>
          <option value="TESTIMONIAL">Testimonials</option>
          <option value="YACHT_CATEGORY">Yacht Categories</option>
          <option value="YACHT">Yachts</option>
        </select>
      </div>

      {feedback.message && (
        <div
          role="status"
          className={`p-3.5 text-xs flex items-center gap-2 border ${
            feedback.type === "error"
              ? "bg-[#202020] text-white border-[#202020]"
              : "bg-white text-[#202020] border-[#202020]"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="bg-white border border-[#E5E5E5] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E5E5] text-[#777777] uppercase tracking-wider text-[10px] bg-[#F4F4F2]">
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Version</th>
              <th className="py-3 px-4">Change Note</th>
              <th className="py-3 px-4">Author</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 px-4 text-center text-[#777777]">
                  No revisions recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((rev) => {
                const canRestore =
                  (rev.entityType === "PAGE_SECTION" && canRestoreSection) ||
                  (rev.entityType === "PAGE" && canRestorePage) ||
                  (rev.entityType === "NAVIGATION_ITEM" && canRestoreNav) ||
                  (rev.entityType === "WEBSITE_SETTING" && canRestoreSettings) ||
                  (rev.entityType === "JOURNAL_ARTICLE" && canRestoreJournal) ||
                  (rev.entityType === "TESTIMONIAL" && canRestoreTestimonials) ||
                  (rev.entityType === "YACHT_CATEGORY" && canRestoreYachts) ||
                  (rev.entityType === "YACHT" && canRestoreYachts);
                return (
                  <tr key={rev.id} className="border-b border-[#E5E5E5]">
                    <td className="py-3 px-4">
                      <span className="font-medium text-[#202020] block">
                        {rev.pageSection?.sectionKey || rev.page?.title || rev.entityId}
                      </span>
                      <span className="text-[10px] font-mono text-[#777777]">
                        {rev.entityType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">v{rev.version}</td>
                    <td className="py-3 px-4 text-[#777777]">
                      {rev.changeNote || "—"}
                    </td>
                    <td className="py-3 px-4">
                      {rev.createdBy?.name || "System"}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#777777]">
                      {new Date(rev.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSnapshot(rev)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020]"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                        {canRestore && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRestore(rev)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#202020] text-white hover:bg-black"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedSnapshot && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E5] max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Snapshot v{selectedSnapshot.version} · {selectedSnapshot.entityType}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSnapshot(null)}
                className="text-xs px-3 py-1 border border-[#E5E5E5] hover:border-[#202020]"
              >
                Close
              </button>
            </div>
            <pre className="p-4 text-xs font-mono overflow-auto bg-[#F4F4F2] text-[#202020]">
              {JSON.stringify(selectedSnapshot.snapshot, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
