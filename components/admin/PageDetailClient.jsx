"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  EyeOff,
  Trash2,
  RotateCcw,
  AlertCircle,
  ExternalLink,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
} from "lucide-react";
import SectionFieldsForm from "./SectionFieldsForm";
import {
  getCompatibleSectionTypes,
  getSectionRegistryEntry,
} from "@/lib/cms/sectionRegistry";
import { cloneSectionData } from "@/lib/cms/pageSections";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

export default function PageDetailClient({
  user,
  initialPage,
  initialMediaAssets = [],
}) {
  const router = useRouter();
  const [page, setPage] = useState(initialPage);
  const [title, setTitle] = useState(initialPage.title);
  const [slug, setSlug] = useState(initialPage.slug);
  const [template, setTemplate] = useState(initialPage.template);
  const [changeNote, setChangeNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [sections, setSections] = useState(initialPage.sections || []);
  const [activeSectionId, setActiveSectionId] = useState(
    initialPage.sections?.[0]?.id || ""
  );
  const [sectionFormData, setSectionFormData] = useState(
    initialPage.sections?.[0]?.draftData || {}
  );
  const [sectionEnabled, setSectionEnabled] = useState(
    initialPage.sections?.[0]?.isEnabled ?? true
  );
  const [sectionChangeNote, setSectionChangeNote] = useState("");
  const [addSectionType, setAddSectionType] = useState("");
  const [mediaAssets, setMediaAssets] = useState(initialMediaAssets);

  const canWrite = hasPermission(user, "pages.write");
  const canPublish = hasPermission(user, "pages.publish");
  const canDelete = hasPermission(user, "pages.delete");
  const canManageSections = hasPermission(user, "sections.manage");
  const canUploadMedia = hasPermission(user, "media.upload");
  const activeSection =
    sections.find((section) => section.id === activeSectionId) || null;
  const compatibleTypes = getCompatibleSectionTypes(template, page.isHomepage);

  const reloadPage = async () => {
    const res = await fetch(`/api/admin/pages/${page.id}`);
    if (res.ok) {
      const data = await res.json();
      setPage(data.page);
      setTitle(data.page.title);
      setSlug(data.page.slug);
      setTemplate(data.page.template);
      setSections(data.page.sections || []);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canWrite || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          ...(page.isHomepage ? {} : { slug, template }),
          changeNote: changeNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Update failed." });
      } else {
        setChangeNote("");
        await reloadPage();
        setFeedback({ type: "success", message: "Page updated and revision snapshot saved." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const handleStatusAction = async (action) => {
    if (!canPublish || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/pages/${page.id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Action failed." });
      } else {
        await reloadPage();
        setFeedback({
          type: "success",
          message:
            action === "publish"
              ? page.status === "PUBLISHED"
                ? "Page updates published."
                : "Page published."
              : `Page status set to ${data.page.status}.`,
        });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!canDelete || busy || page.isHomepage) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/pages");
        router.refresh();
      } else {
        const data = await res.json();
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (revId) => {
    if (!canWrite || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/revisions/${revId}/restore`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Restore failed." });
      } else {
        await reloadPage();
        setFeedback({ type: "success", message: "Page revision restored." });
      }
    } finally {
      setBusy(false);
    }
  };

  const selectSection = (section) => {
    setActiveSectionId(section.id);
    setSectionFormData(section.draftData || {});
    setSectionEnabled(section.isEnabled);
    setSectionChangeNote("");
  };

  const handleAddSection = async () => {
    if (!canManageSections || busy || !addSectionType || page.isHomepage) return;
    const entry = getSectionRegistryEntry(addSectionType);
    if (!entry) return;

    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/pages/${page.id}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionType: addSectionType,
          draftData: cloneSectionData(entry.defaultData),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Add section failed." });
      } else {
        setSections((prev) => [...prev, data.section]);
        setActiveSectionId(data.section.id);
        setSectionFormData(data.section.draftData || {});
        setSectionEnabled(data.section.isEnabled);
        setAddSectionType("");
        setFeedback({ type: "success", message: "Draft section added." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error adding section." });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSection = async () => {
    if (!canManageSections || busy || !activeSection) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(
        `/api/admin/pages/${page.id}/sections/${activeSection.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isEnabled: sectionEnabled,
            draftData: sectionFormData,
            changeNote: sectionChangeNote.trim() || undefined,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Failed to save section draft.",
        });
      } else {
        setSections((prev) =>
          prev.map((section) =>
            section.id === activeSection.id ? data.section : section
          )
        );
        setSectionChangeNote("");
        setFeedback({
          type: "success",
          message: "Section draft saved. Published content is unchanged.",
        });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error saving section." });
    } finally {
      setBusy(false);
    }
  };

  const handleReorderSection = async (index, direction) => {
    const targetIndex = index + direction;
    if (
      !canManageSections ||
      busy ||
      targetIndex < 0 ||
      targetIndex >= sections.length
    ) {
      return;
    }

    const reordered = [...sections];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(
        `/api/admin/pages/${page.id}/sections/reorder`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderedIds: reordered.map((section) => section.id) }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Reorder failed." });
      } else {
        setSections(data.sections);
        setFeedback({ type: "success", message: "Section order updated." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error reordering sections." });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSection = async (section) => {
    if (
      !canManageSections ||
      busy ||
      !window.confirm(`Delete section "${section.sectionKey}"? It can be recovered from Revision History.`)
    ) {
      return;
    }

    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(
        `/api/admin/pages/${page.id}/sections/${section.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      } else {
        const remaining = sections.filter((item) => item.id !== section.id);
        setSections(remaining);
        if (activeSectionId === section.id) {
          setActiveSectionId(remaining[0]?.id || "");
          setSectionFormData(remaining[0]?.draftData || {});
          setSectionEnabled(remaining[0]?.isEnabled ?? true);
        }
        setFeedback({
          type: "success",
          message: "Section deleted. A recovery snapshot was recorded.",
        });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error deleting section." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/pages"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#777777] hover:text-[#202020]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Pages</span>
        </Link>
        <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#202020] text-white font-mono">
          {page.status}
        </span>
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

      <form onSubmit={handleSave} className="bg-white border border-[#E5E5E5] p-6 space-y-5">
        <h1 className="text-xl font-light text-[#202020]">
          Edit Page: {page.title}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Page Title
            </label>
            <input
              type="text"
              required
              disabled={!canWrite}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020]"
            />
          </div>
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Template
            </label>
            <select
              disabled={!canWrite || page.isHomepage}
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2.5 text-sm text-[#202020] disabled:bg-[#F4F4F2]"
            >
              {page.isHomepage && <option value="HOME">HOME</option>}
              <option value="STANDARD">STANDARD</option>
              <option value="LANDING">LANDING</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              URL Slug
            </label>
            <input
              type="text"
              required
              disabled={!canWrite || page.isHomepage}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono text-[#202020] disabled:bg-[#F4F4F2]"
            />
          </div>
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Revision Note
            </label>
            <input
              type="text"
              disabled={!canWrite}
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="Optional change description"
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {canWrite && (
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          )}
          {canPublish && (page.status !== "PUBLISHED" || !page.isHomepage) && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatusAction("publish")}
              className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{page.status === "PUBLISHED" ? "Publish Changes" : "Publish"}</span>
            </button>
          )}
          {canPublish && page.status === "PUBLISHED" && !page.isHomepage && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatusAction("unpublish")}
              className="inline-flex items-center gap-2 border border-[#E5E5E5] text-[#777777] hover:border-[#202020] hover:text-[#202020] px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Unpublish</span>
            </button>
          )}
          <Link
            href={
              page.isHomepage
                ? "/admin/preview/homepage"
                : `/admin/preview/pages/${page.id}`
            }
            target="_blank"
            className="inline-flex items-center gap-2 border border-[#E5E5E5] text-[#202020] hover:border-[#202020] px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Draft</span>
          </Link>
          {canDelete && !page.isHomepage && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="inline-flex items-center gap-2 border border-[#E5E5E5] text-[#777777] hover:border-[#202020] hover:text-[#202020] px-4 py-2.5 text-xs uppercase tracking-[0.2em] ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </form>

      {!page.isHomepage && (
        <div className="bg-white border border-[#E5E5E5] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#777777]">
                Page Sections
              </p>
              <h2 className="text-xl font-light text-[#202020] mt-1">
                Dynamic Section Builder
              </h2>
            </div>
            {canManageSections && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={addSectionType}
                  onChange={(e) => setAddSectionType(e.target.value)}
                  className="bg-white border border-[#E5E5E5] px-3 py-2 text-xs text-[#202020]"
                >
                  <option value="">Select section type</option>
                  {compatibleTypes.map((type) => {
                    const entry = getSectionRegistryEntry(type);
                    return (
                      <option key={type} value={type}>
                        {entry?.label || type}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  disabled={busy || !addSectionType}
                  onClick={handleAddSection}
                  className="inline-flex items-center gap-2 bg-[#202020] text-white px-4 py-2 text-xs uppercase tracking-wider disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </button>
              </div>
            )}
          </div>

          {sections.length === 0 ? (
            <p className="text-xs text-[#777777]">
              This page has no sections yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
                {sections.map((section, index) => (
                  <div
                    key={section.id}
                    className={`p-3 flex items-center justify-between gap-2 ${
                      activeSectionId === section.id ? "bg-[#F4F4F2]" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectSection(section)}
                      className="flex-1 text-left min-w-0"
                    >
                      <span className="block text-xs font-semibold uppercase tracking-wider truncate">
                        {section.sectionKey}
                      </span>
                      <span className="text-[10px] text-[#777777]">
                        {section.sectionType} ·{" "}
                        {section.isEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </button>
                    {canManageSections && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busy || index === 0}
                          onClick={() => handleReorderSection(index, -1)}
                          aria-label={`Move ${section.sectionKey} up`}
                          className="p-1.5 border border-[#E5E5E5] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busy || index === sections.length - 1}
                          onClick={() => handleReorderSection(index, 1)}
                          aria-label={`Move ${section.sectionKey} down`}
                          className="p-1.5 border border-[#E5E5E5] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteSection(section)}
                          aria-label={`Delete ${section.sectionKey}`}
                          className="p-1.5 border border-[#E5E5E5] text-[#777777] hover:text-[#202020]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {activeSection && (
                <div className="lg:col-span-8 border border-[#E5E5E5] p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase text-[#777777]">
                        {activeSection.sectionType}
                      </p>
                      <h3 className="text-sm font-semibold uppercase tracking-wider">
                        {activeSection.sectionKey}
                      </h3>
                    </div>
                    {canManageSections && (
                      <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
                        <input
                          type="checkbox"
                          checked={sectionEnabled}
                          onChange={(e) => setSectionEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[#202020]"
                        />
                        <span>Enabled</span>
                      </label>
                    )}
                  </div>

                  <SectionFieldsForm
                    sectionType={activeSection.sectionType}
                    data={sectionFormData}
                    onChange={setSectionFormData}
                    mediaAssets={mediaAssets}
                    canUploadMedia={canUploadMedia}
                    onMediaUploaded={(uploaded) =>
                      setMediaAssets((prev) => [uploaded, ...prev])
                    }
                  />

                  {canManageSections && (
                    <div className="space-y-3 border-t border-[#E5E5E5] pt-4">
                      <input
                        type="text"
                        value={sectionChangeNote}
                        onChange={(e) => setSectionChangeNote(e.target.value)}
                        placeholder="Optional revision note"
                        className="w-full border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleSaveSection}
                        className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] px-5 py-2.5 text-xs uppercase tracking-wider disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Draft</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-[#E5E5E5] p-6 space-y-3">
        <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
          Page Revisions ({(page.revisions || []).filter((r) => r.entityType === "PAGE").length})
        </h2>
        {(page.revisions || [])
          .filter((r) => r.entityType === "PAGE")
          .map((rev) => (
            <div
              key={rev.id}
              className="p-3 bg-[#F4F4F2] border border-[#E5E5E5] flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <span className="font-mono font-semibold">v{rev.version}</span>
                <span className="mx-2 text-[#777777]">·</span>
                <span>{rev.changeNote || "Snapshot"}</span>
                <span className="block text-[11px] text-[#777777]">
                  {rev.createdBy?.name || "System"} ·{" "}
                  {new Date(rev.createdAt).toLocaleString()}
                </span>
              </div>
              {canWrite && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRestore(rev.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#E5E5E5] hover:border-[#202020] text-[11px] uppercase tracking-wider"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore</span>
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
