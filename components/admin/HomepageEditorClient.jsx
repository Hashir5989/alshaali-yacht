"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowDown,
  Save,
  CheckCircle2,
  EyeOff,
  Eye,
  History,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import SectionFieldsForm from "./SectionFieldsForm";
import ComfortableBoatsEditor from "./ComfortableBoatsEditor";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

export default function HomepageEditorClient({
  user,
  initialSections,
  mediaAssets: initialMediaAssets,
  initialRevisions,
  initialComfortableBoats,
}) {
  const [sections, setSections] = useState(initialSections);
  const [mediaAssets, setMediaAssets] = useState(initialMediaAssets || []);
  const [selectedId, setSelectedId] = useState(initialSections[0]?.id || "");
  const [formData, setFormData] = useState(initialSections[0]?.draftData || {});
  const [isEnabled, setIsEnabled] = useState(
    initialSections[0]?.isEnabled ?? true
  );
  const [comfortableBoatsState, setComfortableBoatsState] = useState(
    initialComfortableBoats || { draftValue: {}, publishedValue: {} }
  );
  const [comfortableFormData, setComfortableFormData] = useState(
    initialComfortableBoats?.draftValue || {}
  );
  const [changeNote, setChangeNote] = useState("");
  const [revisions, setRevisions] = useState(initialRevisions || []);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const canManageSections = hasPermission(user, "sections.manage");
  const canPublishSections = hasPermission(user, "sections.publish");
  const canUploadMedia = hasPermission(user, "media.upload");

  const isComfortableSelected = selectedId === "comfortable_boats";
  const activeSection = isComfortableSelected
    ? null
    : sections.find((s) => s.id === selectedId) || sections[0];

  const selectSection = (section) => {
    setSelectedId(section.id);
    setFormData(section.draftData);
    setIsEnabled(section.isEnabled);
    setChangeNote("");
    setFeedback({ type: "", message: "" });
  };

  const selectComfortableBoats = () => {
    setSelectedId("comfortable_boats");
    setComfortableFormData(comfortableBoatsState.draftValue || {});
    setChangeNote("");
    setFeedback({ type: "", message: "" });
  };

  const handleSaveComfortableDraft = async () => {
    if (!canManageSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/admin/homepage/comfortable-boats", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftValue: comfortableFormData }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Failed to save draft." });
      } else {
        setComfortableBoatsState({
          draftValue: data.setting.draftValue,
          publishedValue: data.setting.publishedValue,
        });
        setComfortableFormData(data.setting.draftValue);
        setFeedback({ type: "success", message: "The Most Comfortable Boats draft saved." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error saving draft." });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishComfortable = async () => {
    if (!canPublishSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/admin/homepage/comfortable-boats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftValue: comfortableFormData }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Publish failed." });
      } else {
        setComfortableBoatsState({
          draftValue: data.setting.draftValue,
          publishedValue: data.setting.publishedValue,
        });
        setComfortableFormData(data.setting.draftValue);
        setFeedback({ type: "success", message: "The Most Comfortable Boats published live." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error publishing." });
    } finally {
      setBusy(false);
    }
  };

  const refreshRevisions = async () => {
    const res = await fetch("/api/admin/revisions?entityType=PAGE_SECTION&limit=25");
    if (res.ok) {
      const data = await res.json();
      setRevisions(data.revisions || []);
    }
  };

  const handleReorder = async (index, direction) => {
    if (!canManageSections || busy) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const reordered = [...sections];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/admin/homepage/sections/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Reorder failed." });
      } else {
        setSections(data.sections);
        setFeedback({
          type: "success",
          message: "Section order updated.",
        });
        await refreshRevisions();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error during reorder." });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!activeSection || !canManageSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/sections/${activeSection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isEnabled,
          draftData: formData,
          changeNote: changeNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Failed to save draft.",
        });
      } else {
        setSections((prev) =>
          prev.map((s) => (s.id === activeSection.id ? data.section : s))
        );
        setChangeNote("");
        setFeedback({
          type: "success",
          message:
            "Draft saved. Public website remains unchanged until you publish.",
        });
        await refreshRevisions();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error saving draft." });
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    if (!activeSection || !canPublishSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/sections/${activeSection.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          changeNote: changeNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Publish failed.",
        });
      } else {
        setSections((prev) =>
          prev.map((s) => (s.id === activeSection.id ? data.section : s))
        );
        setChangeNote("");
        setFeedback({
          type: "success",
          message: "Section published and snapshot recorded.",
        });
        await refreshRevisions();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error publishing." });
    } finally {
      setBusy(false);
    }
  };

  const handleUnpublish = async () => {
    if (!activeSection || !canPublishSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(
        `/api/admin/sections/${activeSection.id}/unpublish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Unpublish failed.",
        });
      } else {
        setSections((prev) =>
          prev.map((s) => (s.id === activeSection.id ? data.section : s))
        );
        setFeedback({
          type: "success",
          message: "Section marked as UNPUBLISHED.",
        });
        await refreshRevisions();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error unpublishing." });
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreRevision = async (revId) => {
    if (!canManageSections || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/revisions/${revId}/restore`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Restore failed.",
        });
      } else if (data.section) {
        setSections((prev) =>
          prev.map((s) => (s.id === data.section.id ? data.section : s))
        );
        if (data.section.id === activeSection?.id) {
          setFormData(data.section.draftData);
          setIsEnabled(data.section.isEnabled);
        }
        setFeedback({
          type: "success",
          message:
            "Revision restored safely to Draft. Preview and publish when ready.",
        });
        await refreshRevisions();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error restoring revision." });
    } finally {
      setBusy(false);
    }
  };

  const activeSectionRevisions = revisions.filter(
    (r) => r.pageSectionId === activeSection?.id || r.entityId === activeSection?.id
  );

  const hasUnpublishedChanges =
    activeSection &&
    JSON.stringify(activeSection.draftData) !==
      JSON.stringify(activeSection.publishedData);

  return (
    <div className="max-w-7xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            Homepage CMS · 8 Approved Sections
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Homepage Content & Section Manager
          </h1>
        </div>
        <Link
          href="/admin/preview/homepage"
          target="_blank"
          className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium transition-colors self-start sm:self-auto"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Preview Draft Homepage</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section List + Reordering (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-[#E5E5E5]">
          <div className="px-5 py-4 border-b border-[#E5E5E5]">
            <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
              Homepage Sections ({sections.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E5E5E5]">
            {sections.map((sec, idx) => {
              const isSelected = sec.id === activeSection?.id;
              const isDirty =
                JSON.stringify(sec.draftData) !==
                JSON.stringify(sec.publishedData);
              return (
                <div
                  key={sec.id}
                  className={`p-4 flex items-center justify-between gap-2 transition-colors ${
                    isSelected ? "bg-[#F4F4F2]" : "hover:bg-[#F4F4F2]/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectSection(sec)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-[#777777]">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#202020] truncate">
                        {sec.sectionKey}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span
                        className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 border ${
                          sec.status === "PUBLISHED"
                            ? "bg-[#202020] text-white border-[#202020]"
                            : "bg-white text-[#777777] border-[#E5E5E5]"
                        }`}
                      >
                        {sec.status}
                      </span>
                      {!sec.isEnabled && (
                        <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 border border-[#E5E5E5] bg-white text-[#777777]">
                          Disabled
                        </span>
                      )}
                      {isDirty && (
                        <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 border border-[#202020] text-[#202020] bg-white">
                          Draft Diff
                        </span>
                      )}
                    </div>
                  </button>

                  {canManageSections && (
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || busy}
                        onClick={() => handleReorder(idx, -1)}
                        aria-label={`Move ${sec.sectionKey} up`}
                        className="p-1 border border-[#E5E5E5] bg-white hover:border-[#202020] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1 || busy}
                        onClick={() => handleReorder(idx, 1)}
                        aria-label={`Move ${sec.sectionKey} down`}
                        className="p-1 border border-[#E5E5E5] bg-white hover:border-[#202020] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            <div
              className={`p-4 flex items-center justify-between gap-2 transition-colors ${
                isComfortableSelected ? "bg-[#F4F4F2]" : "hover:bg-[#F4F4F2]/60"
              }`}
            >
              <button
                type="button"
                onClick={selectComfortableBoats}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-[#777777]">
                    0{sections.length + 1}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#202020] truncate">
                    comfortable_boats
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 border bg-[#202020] text-white border-[#202020]">
                    {comfortableFormData?.isEnabled === false ? "DISABLED" : "PUBLISHED"}
                  </span>
                  {JSON.stringify(comfortableBoatsState.draftValue) !==
                    JSON.stringify(comfortableBoatsState.publishedValue) && (
                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 border border-[#202020] text-[#202020] bg-white">
                      Draft Diff
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Active Section Editor (8 cols) */}
        {isComfortableSelected && (
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-[#E5E5E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#777777]">
                    SIGNATURE FLEET SELECTION
                  </span>
                  <h2 className="text-xl font-light text-[#202020] uppercase tracking-wide">
                    The Most Comfortable Boats
                  </h2>
                </div>

                <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={comfortableFormData?.isEnabled !== false}
                    disabled={!canManageSections}
                    onChange={(e) =>
                      setComfortableFormData({
                        ...comfortableFormData,
                        isEnabled: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#202020]"
                  />
                  <span>Section Enabled</span>
                </label>
              </div>

              {feedback.message && (
                <div
                  role="status"
                  className={`p-3.5 text-xs flex items-center gap-2 border ${
                    feedback.type === "error"
                      ? "bg-[#202020] text-white border-[#202020]"
                      : "bg-[#F4F4F2] text-[#202020] border-[#202020]"
                  }`}
                >
                  {feedback.type === "error" ? (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <ComfortableBoatsEditor
                data={comfortableFormData}
                onChange={setComfortableFormData}
                disabled={!canManageSections}
                canUploadMedia={canUploadMedia}
              />

              <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-3">
                {canManageSections && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveComfortableDraft}
                    className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#F4F4F2] px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Draft</span>
                  </button>
                )}

                {canPublishSections && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePublishComfortable}
                    className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Publish</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {activeSection && (
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-[#E5E5E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#777777]">
                    {activeSection.sectionType}
                  </span>
                  <h2 className="text-xl font-light text-[#202020] uppercase tracking-wide">
                    {activeSection.sectionKey}
                  </h2>
                </div>

                <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    disabled={!canManageSections}
                    onChange={(e) => setIsEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#202020]"
                  />
                  <span>Section Enabled</span>
                </label>
              </div>

              {hasUnpublishedChanges && (
                <div className="p-3 bg-[#F4F4F2] border border-[#202020] text-xs text-[#202020]">
                  This section has saved draft changes that are not yet published to the live website.
                </div>
              )}

              {feedback.message && (
                <div
                  role="status"
                  className={`p-3.5 text-xs flex items-center gap-2 border ${
                    feedback.type === "error"
                      ? "bg-[#202020] text-white border-[#202020]"
                      : "bg-[#F4F4F2] text-[#202020] border-[#202020]"
                  }`}
                >
                  {feedback.type === "error" ? (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <SectionFieldsForm
                sectionType={activeSection.sectionType}
                data={formData}
                onChange={setFormData}
                mediaAssets={mediaAssets}
                canUploadMedia={canUploadMedia}
                onMediaUploaded={(uploaded) =>
                  setMediaAssets((prev) => [uploaded, ...prev])
                }
              />

              <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
                <div>
                  <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
                    Revision Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={changeNote}
                    onChange={(e) => setChangeNote(e.target.value)}
                    placeholder="Describe this update for revision history..."
                    className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {canManageSections && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSaveDraft}
                      className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#F4F4F2] px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Draft</span>
                    </button>
                  )}

                  {canPublishSections && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handlePublish}
                      className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-3 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </button>
                  )}

                  {canPublishSections && activeSection.status === "PUBLISHED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleUnpublish}
                      className="inline-flex items-center gap-2 border border-[#E5E5E5] text-[#777777] hover:border-[#202020] hover:text-[#202020] px-4 py-3 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Section Revision History */}
            <div className="bg-white border border-[#E5E5E5] p-6">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-[#202020]" />
                <h3 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
                  Section Revisions ({activeSectionRevisions.length})
                </h3>
              </div>

              {activeSectionRevisions.length === 0 ? (
                <p className="text-xs text-[#777777]">
                  No revisions recorded for this section yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {activeSectionRevisions.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 bg-[#F4F4F2] border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#202020]">
                          v{rev.version}
                        </span>
                        <span className="mx-2 text-[#777777]">·</span>
                        <span className="text-[#202020]">
                          {rev.changeNote || "Snapshot"}
                        </span>
                        <span className="block text-[11px] text-[#777777] mt-0.5">
                          {rev.createdBy?.name || "System"} ·{" "}
                          {new Date(rev.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {canManageSections && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRestoreRevision(rev.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E5E5E5] hover:border-[#202020] text-[11px] uppercase tracking-wider text-[#202020]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore to Draft</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
