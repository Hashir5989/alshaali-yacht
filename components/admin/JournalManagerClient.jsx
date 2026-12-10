"use client";

import { useState, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

const EMPTY_ARTICLE = {
  title: "",
  slug: "",
  category: "New Build",
  dateLabel: "",
  readTime: "4 Min Read",
  excerpt: "",
  content: "",
  featuredImageId: "",
  status: "DRAFT",
  sortOrder: 0,
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  changeNote: "",
};

export default function JournalManagerClient({
  initialArticles,
  initialPagination,
  initialImages,
  canUploadMedia,
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [pagination, setPagination] = useState(initialPagination);
  const [images, setImages] = useState(initialImages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadArticles = useCallback(
    async ({
      nextPage = 1,
      nextSearch = search,
      nextStatus = statusFilter,
    } = {}) => {
      const params = new URLSearchParams({
        search: nextSearch,
        status: nextStatus,
        page: String(nextPage),
        limit: "12",
      });
      const res = await fetch(`/api/admin/journal?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
        setPagination(data.pagination);
      }
    },
    [search, statusFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_ARTICLE);
    setCreating(true);
    setFeedback({ type: "", message: "" });
  };

  const openEdit = (article) => {
    setCreating(false);
    setEditing(article);
    setForm({
      title: article.title || "",
      slug: article.slug || "",
      category: article.category || "",
      dateLabel: article.dateLabel || "",
      readTime: article.readTime || "",
      excerpt: article.excerpt || "",
      content: article.content || "",
      featuredImageId: article.featuredImageId || "",
      status: article.status || "DRAFT",
      sortOrder: article.sortOrder ?? 0,
      seoTitle: article.seoTitle || "",
      seoDescription: article.seoDescription || "",
      seoKeywords: article.seoKeywords || "",
      changeNote: "",
    });
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const payload = {
        ...form,
        featuredImageId: form.featuredImageId || null,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
        seoKeywords: form.seoKeywords || null,
        changeNote: form.changeNote || null,
      };
      const url = editing
        ? `/api/admin/journal/${editing.id}`
        : "/api/admin/journal";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Save failed." });
      } else {
        setCreating(false);
        setEditing(null);
        await loadArticles({ nextPage: pagination.page });
        setFeedback({
          type: "success",
          message: editing
            ? `Updated "${data.article.title}" (revision recorded).`
            : `Created "${data.article.title}".`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStatusToggle = async (article, nextStatus) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/journal/${article.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          changeNote: `Status changed to ${nextStatus}`,
        }),
      });
      if (res.ok) {
        await loadArticles({ nextPage: pagination.page });
        setFeedback({
          type: "success",
          message: `"${article.title}" is now ${nextStatus}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (article) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/journal/${article.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadArticles({ nextPage: 1 });
        setFeedback({
          type: "success",
          message: `Deleted "${article.title}".`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const isModalOpen = creating || Boolean(editing);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            The Logbook · Dispatches
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Journal Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Article</span>
        </button>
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

      {/* Search & Filter */}
      <div className="bg-white border border-[#E5E5E5] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                const v = e.target.value;
                setSearch(v);
                loadArticles({ nextPage: 1, nextSearch: v });
              }}
              placeholder="Search title, slug, category..."
              className="w-full border border-[#E5E5E5] pl-8 pr-3 py-2 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              const v = e.target.value;
              setStatusFilter(v);
              loadArticles({ nextPage: 1, nextStatus: v });
            }}
            className="border border-[#E5E5E5] px-3 py-2 text-xs uppercase tracking-wider"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="UNPUBLISHED">Unpublished</option>
          </select>
        </div>
        <span className="text-xs font-mono text-[#777777]">
          {pagination.total} Articles
        </span>
      </div>

      {/* Articles Table */}
      <div className="bg-white border border-[#E5E5E5] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#F4F4F2] text-[10px] uppercase tracking-wider text-[#777777]">
              <th className="py-3 px-4">Article</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-[#777777]">
                  No journal articles found.
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr key={article.id} className="border-b border-[#E5E5E5]">
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-[#202020] block">
                      {article.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#777777]">
                      /news/{article.slug}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">{article.category}</td>
                  <td className="py-3.5 px-4 text-[#777777]">
                    {article.dateLabel}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                        article.status === "PUBLISHED"
                          ? "bg-[#202020] text-white border-[#202020]"
                          : "bg-[#F4F4F2] text-[#777777] border-[#E5E5E5]"
                      }`}
                    >
                      {article.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(article)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020]"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {article.status !== "PUBLISHED" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusToggle(article, "PUBLISHED")}
                          className="px-2.5 py-1.5 bg-[#202020] text-white"
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleStatusToggle(article, "UNPUBLISHED")
                          }
                          className="px-2.5 py-1.5 border border-[#E5E5E5] text-[#777777] hover:border-[#202020]"
                        >
                          Unpublish
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(article)}
                        className="p-1.5 border border-[#E5E5E5] hover:border-[#202020]"
                        aria-label={`Delete ${article.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white border border-[#E5E5E5] px-5 py-3 text-xs">
          <span className="text-[#777777]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => loadArticles({ nextPage: pagination.page - 1 })}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadArticles({ nextPage: pagination.page + 1 })}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5E5E5] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                {editing ? `Edit: ${editing.title}` : "New Journal Article"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="p-1.5 border border-[#E5E5E5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: val,
                      ...(creating && !prev.slug
                        ? {
                            slug: val
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/^-|-$/g, ""),
                          }
                        : {}),
                    }));
                  }}
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Slug
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Category
                </label>
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Date Label
                </label>
                <input
                  type="text"
                  required
                  value={form.dateLabel}
                  onChange={(e) =>
                    setForm({ ...form, dateLabel: e.target.value })
                  }
                  placeholder="November 2026"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Read Time
                </label>
                <input
                  type="text"
                  required
                  value={form.readTime}
                  onChange={(e) =>
                    setForm({ ...form, readTime: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="UNPUBLISHED">UNPUBLISHED</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Featured Image
              </label>
              <div className="flex gap-2">
                <select
                  value={form.featuredImageId}
                  onChange={(e) =>
                    setForm({ ...form, featuredImageId: e.target.value })
                  }
                  className="flex-1 border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {images.map((img) => (
                    <option key={img.id} value={img.id}>
                      {img.title || img.filename} ({img.url})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-2 border border-[#202020] text-xs inline-flex items-center gap-1"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Library</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Excerpt
              </label>
              <textarea
                rows={2}
                required
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Article Content
              </label>
              <textarea
                rows={6}
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5E5E5]">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) =>
                    setForm({ ...form, seoTitle: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  SEO Description
                </label>
                <input
                  type="text"
                  value={form.seoDescription}
                  onChange={(e) =>
                    setForm({ ...form, seoDescription: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  SEO Keywords
                </label>
                <input
                  type="text"
                  value={form.seoKeywords}
                  onChange={(e) =>
                    setForm({ ...form, seoKeywords: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Revision Note (Optional)
                </label>
                <input
                  type="text"
                  value={form.changeNote}
                  onChange={(e) =>
                    setForm({ ...form, changeNote: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="px-4 py-2 border border-[#E5E5E5] text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 bg-[#202020] text-white px-5 py-2 text-xs uppercase tracking-wider"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Article</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        mediaType="IMAGE"
        canUpload={canUploadMedia}
        onUploaded={(m) => setImages((prev) => [m, ...prev])}
        onSelect={(_url, mediaItem) => {
          if (mediaItem?.id) {
            setForm((prev) => ({ ...prev, featuredImageId: mediaItem.id }));
          }
        }}
      />
    </div>
  );
}
