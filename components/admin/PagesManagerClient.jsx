"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  EyeOff,
  AlertCircle,
  Home,
} from "lucide-react";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

export default function PagesManagerClient({ user, initialPages }) {
  const [pages, setPages] = useState(initialPages);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [template, setTemplate] = useState("STANDARD");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const canWrite = hasPermission(user, "pages.write");
  const canPublish = hasPermission(user, "pages.publish");
  const canDelete = hasPermission(user, "pages.delete");

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slug || slug === title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      );
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!canWrite || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });

    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug, template }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Failed to create page." });
      } else {
        setPages((prev) => [...prev, data.page]);
        setTitle("");
        setSlug("");
        setTemplate("STANDARD");
        setFeedback({ type: "success", message: `Draft page "${data.page.title}" created.` });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error creating page." });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishToggle = async (page, action) => {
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
        setPages((prev) =>
          prev.map((p) => (p.id === page.id ? { ...p, ...data.page } : p))
        );
        setFeedback({
          type: "success",
          message: `Page "${page.title}" is now ${data.page.status}.`,
        });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (page) => {
    if (!canDelete || busy || page.isHomepage) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      } else {
        setPages((prev) => prev.filter((p) => p.id !== page.id));
        setFeedback({ type: "success", message: `Deleted page "${page.title}".` });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
          CMS Pages
        </p>
        <h1 className="text-2xl font-light text-[#202020] mt-1">
          Page Management
        </h1>
        <p className="text-xs text-[#777777] mt-1">
          Manage the primary homepage and prepare additional pages based on confirmed navigation structure.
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

      {canWrite && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E5E5E5] p-6 space-y-4"
        >
          <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
            Create New Draft Page
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Page Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. About Us"
                className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="about-us"
                className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm font-mono text-[#202020] focus:border-[#202020] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Template
              </label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full bg-white border border-[#E5E5E5] px-3 py-2.5 text-sm text-[#202020]"
              >
                <option value="STANDARD">STANDARD</option>
                <option value="LANDING">LANDING</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Draft Page</span>
          </button>
        </form>
      )}

      <div className="bg-white border border-[#E5E5E5] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E5E5E5] text-[#777777] uppercase tracking-wider text-[10px] bg-[#F4F4F2]">
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Slug</th>
              <th className="py-3 px-4">Template</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Sections</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((page) => (
              <tr key={page.id} className="border-b border-[#E5E5E5]">
                <td className="py-3.5 px-4 font-medium text-[#202020]">
                  <div className="flex items-center gap-2">
                    {page.isHomepage && <Home className="w-3.5 h-3.5 text-[#202020]" />}
                    <span>{page.title}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono text-[#777777]">
                  /{page.isHomepage ? "" : page.slug}
                </td>
                <td className="py-3.5 px-4 font-mono">{page.template}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                      page.status === "PUBLISHED"
                        ? "bg-[#202020] text-white border-[#202020]"
                        : "bg-[#F4F4F2] text-[#777777] border-[#E5E5E5]"
                    }`}
                  >
                    {page.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-mono">
                  {page._count?.sections ?? 0}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={page.isHomepage ? "/admin/homepage" : `/admin/pages/${page.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] text-[#202020]"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{page.isHomepage ? "Sections" : "Edit"}</span>
                    </Link>

                    {!page.isHomepage && (
                      <Link
                        href={`/admin/pages/${page.id}`}
                        className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] text-[#202020]"
                      >
                        Details
                      </Link>
                    )}

                    {canPublish && page.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePublishToggle(page, "publish")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#202020] text-white hover:bg-black"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Publish</span>
                      </button>
                    )}

                    {canPublish &&
                      page.status === "PUBLISHED" &&
                      !page.isHomepage && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handlePublishToggle(page, "unpublish")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] text-[#777777] hover:border-[#202020] hover:text-[#202020]"
                        >
                          <EyeOff className="w-3 h-3" />
                          <span>Unpublish</span>
                        </button>
                      )}

                    {canDelete && !page.isHomepage && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(page)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] text-[#777777] hover:border-[#202020] hover:text-[#202020]"
                        aria-label={`Delete ${page.title}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
