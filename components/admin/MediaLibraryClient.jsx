"use client";

import { useState, useCallback } from "react";
import {
  Search,
  Upload,
  Film,
  Trash2,
  Save,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibraryClient({
  user,
  initialMedia,
  initialPagination,
}) {
  const [items, setItems] = useState(initialMedia);
  const [pagination, setPagination] = useState(initialPagination);
  const [search, setSearch] = useState("");
  const [mediaType, setMediaType] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploading, setUploading] = useState(false);

  const [selected, setSelected] = useState(null);
  const [references, setReferences] = useState([]);
  const [editTitle, setEditTitle] = useState("");
  const [editAlt, setEditAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const canUpload = hasPermission(user, "media.upload");
  const canDelete = hasPermission(user, "media.delete");

  const loadMedia = useCallback(
    async ({ nextPage = 1, nextSearch = search, nextType = mediaType } = {}) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          search: nextSearch,
          mediaType: nextType,
          page: String(nextPage),
          limit: "18",
        });
        const res = await fetch(`/api/admin/media?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setItems(data.media || []);
          setPagination(data.pagination);
        }
      } finally {
        setLoading(false);
      }
    },
    [search, mediaType]
  );

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!canUpload || !uploadFile || uploading) return;

    setUploading(true);
    setFeedback({ type: "", message: "" });
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      if (uploadTitle.trim()) fd.append("title", uploadTitle.trim());
      if (uploadAlt.trim()) fd.append("altText", uploadAlt.trim());

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Upload failed." });
      } else {
        setUploadFile(null);
        setUploadTitle("");
        setUploadAlt("");
        const fileEl = document.getElementById("media-upload-input");
        if (fileEl) fileEl.value = "";
        setFeedback({
          type: "success",
          message: `Uploaded "${data.media.filename}" successfully.`,
        });
        await loadMedia({ nextPage: 1 });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error during upload." });
    } finally {
      setUploading(false);
    }
  };

  const openDetails = async (item) => {
    setSelected(item);
    setEditTitle(item.title || "");
    setEditAlt(item.altText || "");
    setReferences([]);
    setFeedback({ type: "", message: "" });
    const res = await fetch(`/api/admin/media/${item.id}`);
    if (res.ok) {
      const data = await res.json();
      setSelected(data.media);
      setReferences(data.references || []);
    }
  };

  const handleSaveMeta = async (e) => {
    e.preventDefault();
    if (!selected || !canUpload || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/media/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim() || null,
          altText: editAlt.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Update failed." });
      } else {
        setSelected(data.media);
        setItems((prev) =>
          prev.map((m) => (m.id === data.media.id ? data.media : m))
        );
        setFeedback({ type: "success", message: "Media metadata updated." });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selected || !canUpload || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/media/${selected.id}/replace`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Replacement failed." });
      } else {
        setSelected(data.media);
        setItems((prev) =>
          prev.map((m) => (m.id === data.media.id ? data.media : m))
        );
        setFeedback({
          type: "success",
          message: "Media file replaced and references updated safely.",
        });
      }
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleDelete = async () => {
    if (!selected || !canDelete || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/media/${selected.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Cannot delete media.",
        });
        if (data.references) setReferences(data.references);
      } else {
        setItems((prev) => prev.filter((m) => m.id !== selected.id));
        setSelected(null);
        setFeedback({ type: "success", message: "Media asset deleted." });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
          Centralized Assets
        </p>
        <h1 className="text-2xl font-light text-[#202020] mt-1">
          Media Library
        </h1>
        <p className="text-xs text-[#777777] mt-1">
          Manage images and videos stored locally under <code>public/uploads/YYYY/MM/</code> and existing site media.
        </p>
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
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {canUpload && (
        <form
          onSubmit={handleUploadSubmit}
          className="bg-white border border-[#E5E5E5] p-6 space-y-4"
        >
          <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
            Upload Image or Video
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                File (JPG, PNG, WebP, SVG, MP4, WebM)
              </label>
              <input
                id="media-upload-input"
                type="file"
                required
                accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full bg-white border border-[#E5E5E5] px-3 py-2 text-xs text-[#202020]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Optional display title"
                className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Alt Text
              </label>
              <input
                type="text"
                value={uploadAlt}
                onChange={(e) => setUploadAlt(e.target.value)}
                placeholder="Descriptive alt text"
                className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={uploading || !uploadFile}
            className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? "Uploading..." : "Upload Media"}</span>
          </button>
        </form>
      )}

      {/* Search & Filter */}
      <div className="bg-white border border-[#E5E5E5] p-4 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                setSearch(val);
                loadMedia({ nextPage: 1, nextSearch: val });
              }}
              placeholder="Search filename, title, alt text, or URL..."
              className="w-full bg-white border border-[#E5E5E5] pl-8 pr-3 py-2 text-xs focus:border-[#202020] focus:outline-none"
            />
          </div>
          <select
            value={mediaType}
            onChange={(e) => {
              const val = e.target.value;
              setMediaType(val);
              loadMedia({ nextPage: 1, nextType: val });
            }}
            className="bg-white border border-[#E5E5E5] px-3 py-2 text-xs uppercase tracking-wider"
          >
            <option value="ALL">All Types</option>
            <option value="IMAGE">Images</option>
            <option value="VIDEO">Videos</option>
          </select>
        </div>

        <span className="text-xs text-[#777777] font-mono">
          {pagination.total} Assets
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {loading ? (
          <p className="text-xs text-[#777777] col-span-full">Loading media...</p>
        ) : items.length === 0 ? (
          <p className="text-xs text-[#777777] col-span-full">
            No media assets found.
          </p>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openDetails(item)}
              className="bg-white border border-[#E5E5E5] hover:border-[#202020] text-left flex flex-col overflow-hidden transition-colors"
            >
              <div className="relative aspect-[4/3] w-full bg-[#F4F4F2] flex items-center justify-center overflow-hidden">
                {item.mediaType === "VIDEO" ? (
                  <div className="flex flex-col items-center gap-1.5 text-[#777777]">
                    <Film className="w-8 h-8" />
                    <span className="text-[10px] font-mono uppercase">
                      {item.mimeType}
                    </span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.altText || item.filename}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-3.5 space-y-1">
                <p className="text-xs font-medium text-[#202020] truncate">
                  {item.title || item.filename}
                </p>
                <p className="text-[10px] font-mono text-[#777777] truncate">
                  {item.url}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[#777777] pt-1">
                  <span>{item.mediaType}</span>
                  <span>{formatBytes(item.sizeBytes)}</span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white border border-[#E5E5E5] px-5 py-3 text-xs">
          <span className="text-[#777777]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => loadMedia({ nextPage: pagination.page - 1 })}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadMedia({ nextPage: pagination.page + 1 })}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Details & Edit Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E5] w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Media Details
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 border border-[#E5E5E5] hover:border-[#202020]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="aspect-[4/3] bg-[#F4F4F2] border border-[#E5E5E5] flex items-center justify-center overflow-hidden">
                  {selected.mediaType === "VIDEO" ? (
                    <video
                      src={selected.url}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selected.url}
                      alt={selected.altText || selected.filename}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <div className="text-[11px] font-mono text-[#777777] space-y-1">
                  <p className="break-all">URL: {selected.url}</p>
                  <p>Type: {selected.mimeType}</p>
                  <p>Size: {formatBytes(selected.sizeBytes)}</p>
                </div>

                <div className="p-3 bg-[#F4F4F2] border border-[#E5E5E5] text-xs">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#202020] mb-1">
                    Active References ({references.length})
                  </p>
                  {references.length === 0 ? (
                    <p className="text-[#777777]">Not referenced by any CMS content.</p>
                  ) : (
                    <ul className="space-y-1 text-[#777777]">
                      {references.map((ref, idx) => (
                        <li key={idx}>• {ref.label}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                <form onSubmit={handleSaveMeta} className="space-y-4">
                  <div>
                    <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                      Title
                    </label>
                    <input
                      type="text"
                      disabled={!canUpload}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                      Alt Text
                    </label>
                    <input
                      type="text"
                      disabled={!canUpload}
                      value={editAlt}
                      onChange={(e) => setEditAlt(e.target.value)}
                      className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020]"
                    />
                  </div>
                  {canUpload && (
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-4 py-2.5 text-xs uppercase tracking-[0.18em] font-medium"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Metadata</span>
                    </button>
                  )}
                </form>

                {canUpload && (
                  <div className="pt-4 border-t border-[#E5E5E5] space-y-2">
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#777777]">
                      Replace File (Preserves References)
                    </p>
                    <label className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#F4F4F2] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Choose Replacement ({selected.mediaType})</span>
                      <input
                        type="file"
                        disabled={busy}
                        accept={
                          selected.mediaType === "VIDEO"
                            ? "video/mp4,video/webm"
                            : "image/jpeg,image/png,image/webp,image/svg+xml"
                        }
                        onChange={handleReplaceFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {canDelete && (
                  <div className="pt-4 border-t border-[#E5E5E5]">
                    <button
                      type="button"
                      disabled={busy || references.length > 0}
                      onClick={handleDelete}
                      className="inline-flex items-center gap-2 border border-[#E5E5E5] text-[#202020] hover:border-[#202020] px-4 py-2 text-xs uppercase tracking-wider disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>
                        {references.length > 0
                          ? "In Use — Cannot Delete"
                          : "Delete Asset"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
