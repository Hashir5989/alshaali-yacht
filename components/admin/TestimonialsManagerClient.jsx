"use client";

import { useState, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const EMPTY_TESTIMONIAL = {
  clientType: "",
  vessel: "",
  location: "",
  rating: 5,
  iconName: "Anchor",
  message: "",
  highlight: "",
  status: "DRAFT",
  changeNote: "",
};

export default function TestimonialsManagerClient({
  initialTestimonials,
  initialPagination,
}) {
  const [items, setItems] = useState(initialTestimonials);
  const [pagination, setPagination] = useState(initialPagination);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_TESTIMONIAL);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadTestimonials = useCallback(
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
      const res = await fetch(`/api/admin/testimonials?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.testimonials || []);
        setPagination(data.pagination);
      }
    },
    [search, statusFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_TESTIMONIAL);
    setCreating(true);
    setFeedback({ type: "", message: "" });
  };

  const openEdit = (item) => {
    setCreating(false);
    setEditing(item);
    setForm({
      clientType: item.clientType || "",
      vessel: item.vessel || "",
      location: item.location || "",
      rating: item.rating ?? 5,
      iconName: item.iconName || "Anchor",
      message: item.message || "",
      highlight: item.highlight || "",
      status: item.status || "DRAFT",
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
        rating: Number(form.rating) || 5,
        changeNote: form.changeNote || null,
      };
      const url = editing
        ? `/api/admin/testimonials/${editing.id}`
        : "/api/admin/testimonials";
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
        await loadTestimonials({ nextPage: pagination.page });
        setFeedback({
          type: "success",
          message: editing
            ? `Updated testimonial (${data.testimonial.vessel}).`
            : `Created testimonial (${data.testimonial.vessel}).`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStatusToggle = async (item, nextStatus) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          changeNote: `Status changed to ${nextStatus}`,
        }),
      });
      if (res.ok) {
        await loadTestimonials({ nextPage: pagination.page });
        setFeedback({
          type: "success",
          message: `Testimonial for "${item.vessel}" is now ${nextStatus}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReorder = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length || busy) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    try {
      const res = await fetch("/api/admin/testimonials/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((t) => t.id) }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.testimonials || reordered);
        setFeedback({ type: "success", message: "Testimonial order updated." });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadTestimonials({ nextPage: 1 });
        setFeedback({
          type: "success",
          message: `Deleted testimonial (${item.vessel}).`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const isModalOpen = creating || Boolean(editing);
  const canReorderAll = !search && statusFilter === "ALL" && pagination.totalPages === 1;

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            Owner & Captain Reviews
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Testimonials Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Testimonial</span>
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
                loadTestimonials({ nextPage: 1, nextSearch: v });
              }}
              placeholder="Search vessel, client type, location..."
              className="w-full border border-[#E5E5E5] pl-8 pr-3 py-2 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              const v = e.target.value;
              setStatusFilter(v);
              loadTestimonials({ nextPage: 1, nextStatus: v });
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
          {pagination.total} Testimonials
        </span>
      </div>

      {/* Testimonials List */}
      <div className="bg-white border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
        {items.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#777777]">
            No testimonials found.
          </p>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#202020]">
                    {item.clientType}
                  </span>
                  <span className="text-xs text-[#777777]">·</span>
                  <span className="text-xs font-medium text-[#202020]">
                    {item.vessel}
                  </span>
                  <span className="text-xs text-[#777777]">·</span>
                  <span className="text-xs text-[#777777]">{item.location}</span>
                  <span
                    className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                      item.status === "PUBLISHED"
                        ? "bg-[#202020] text-white border-[#202020]"
                        : "bg-[#F4F4F2] text-[#777777] border-[#E5E5E5]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-[#202020] line-clamp-2">
                  “{item.message}”
                </p>
                <p className="text-[11px] font-mono text-[#777777]">
                  Highlight: {item.highlight} · Rating: {item.rating}/5 · Icon:{" "}
                  {item.iconName}
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {canReorderAll && (
                  <>
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => handleReorder(idx, -1)}
                      className="p-1.5 border border-[#E5E5E5] disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || busy}
                      onClick={() => handleReorder(idx, 1)}
                      className="p-1.5 border border-[#E5E5E5] disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] text-xs"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                {item.status !== "PUBLISHED" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusToggle(item, "PUBLISHED")}
                    className="px-2.5 py-1.5 bg-[#202020] text-white text-xs"
                  >
                    Publish
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusToggle(item, "UNPUBLISHED")}
                    className="px-2.5 py-1.5 border border-[#E5E5E5] text-[#777777] text-xs"
                  >
                    Unpublish
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(item)}
                  className="p-1.5 border border-[#E5E5E5] hover:border-[#202020]"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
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
              onClick={() => loadTestimonials({ nextPage: pagination.page - 1 })}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadTestimonials({ nextPage: pagination.page + 1 })}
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
            className="bg-white border border-[#E5E5E5] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                {editing ? `Edit: ${editing.vessel}` : "New Testimonial"}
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
                  Client Type
                </label>
                <input
                  type="text"
                  required
                  value={form.clientType}
                  onChange={(e) =>
                    setForm({ ...form, clientType: e.target.value })
                  }
                  placeholder="Private Owner Commission"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Vessel
                </label>
                <input
                  type="text"
                  required
                  value={form.vessel}
                  onChange={(e) => setForm({ ...form, vessel: e.target.value })}
                  placeholder="AS 130 Tri-Deck Superyacht"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="Dubai & Mediterranean"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Icon
                </label>
                <select
                  value={form.iconName}
                  onChange={(e) =>
                    setForm({ ...form, iconName: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="Anchor">Anchor</option>
                  <option value="Compass">Compass</option>
                  <option value="Award">Award</option>
                  <option value="ShieldCheck">ShieldCheck</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Rating (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={form.rating}
                  onChange={(e) =>
                    setForm({ ...form, rating: Number(e.target.value) || 5 })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Testimonial Message
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Vessel Milestone Highlight
                </label>
                <input
                  type="text"
                  required
                  value={form.highlight}
                  onChange={(e) =>
                    setForm({ ...form, highlight: e.target.value })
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
                <span>Save Testimonial</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
