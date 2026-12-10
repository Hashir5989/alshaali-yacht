"use client";

import { useState } from "react";
import { Save, CheckCircle2, AlertCircle, Image as ImageIcon } from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

export default function SeoManagerClient({
  initialPages,
  initialImages,
  canUploadMedia,
}) {
  const [pages, setPages] = useState(initialPages);
  const [images, setImages] = useState(initialImages);
  const [selectedPageId, setSelectedPageId] = useState(initialPages[0]?.id || "");
  const activePage = pages.find((p) => p.id === selectedPageId) || pages[0];

  const [form, setForm] = useState(() => ({
    metaTitle: activePage?.seoMetadata?.metaTitle || "",
    metaDescription: activePage?.seoMetadata?.metaDescription || "",
    metaKeywords: activePage?.seoMetadata?.metaKeywords || "",
    canonicalUrl: activePage?.seoMetadata?.canonicalUrl || "",
    ogTitle: activePage?.seoMetadata?.ogTitle || "",
    ogDescription: activePage?.seoMetadata?.ogDescription || "",
    ogImageMediaId: activePage?.seoMetadata?.ogImageMediaId || "",
    robotsIndex: activePage?.seoMetadata?.robotsIndex ?? true,
    robotsFollow: activePage?.seoMetadata?.robotsFollow ?? true,
    includeInSitemap: activePage?.seoMetadata?.includeInSitemap ?? true,
    changeNote: "",
  }));

  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const selectPage = (page) => {
    setSelectedPageId(page.id);
    setForm({
      metaTitle: page.seoMetadata?.metaTitle || "",
      metaDescription: page.seoMetadata?.metaDescription || "",
      metaKeywords: page.seoMetadata?.metaKeywords || "",
      canonicalUrl: page.seoMetadata?.canonicalUrl || "",
      ogTitle: page.seoMetadata?.ogTitle || "",
      ogDescription: page.seoMetadata?.ogDescription || "",
      ogImageMediaId: page.seoMetadata?.ogImageMediaId || "",
      robotsIndex: page.seoMetadata?.robotsIndex ?? true,
      robotsFollow: page.seoMetadata?.robotsFollow ?? true,
      includeInSitemap: page.seoMetadata?.includeInSitemap ?? true,
      changeNote: "",
    });
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activePage || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/seo/${activePage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
          metaKeywords: form.metaKeywords || null,
          canonicalUrl: form.canonicalUrl || null,
          ogTitle: form.ogTitle || null,
          ogDescription: form.ogDescription || null,
          ogImageMediaId: form.ogImageMediaId || null,
          robotsIndex: form.robotsIndex,
          robotsFollow: form.robotsFollow,
          includeInSitemap: form.includeInSitemap,
          changeNote: form.changeNote || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Save failed." });
      } else {
        setPages((prev) =>
          prev.map((p) =>
            p.id === activePage.id ? { ...p, seoMetadata: data.seoMetadata } : p
          )
        );
        setForm((f) => ({ ...f, changeNote: "" }));
        setFeedback({
          type: "success",
          message: `SEO metadata saved for "${activePage.title}".`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const selectedOgImage = images.find((img) => img.id === form.ogImageMediaId);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
          Search & Open Graph
        </p>
        <h1 className="text-2xl font-light text-[#202020] mt-1">
          SEO Management
        </h1>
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

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPage(p)}
            className={`px-4 py-2 text-xs uppercase tracking-wider border ${
              p.id === activePage?.id
                ? "bg-[#202020] text-white border-[#202020]"
                : "bg-white text-[#777777] border-[#E5E5E5] hover:border-[#202020]"
            }`}
          >
            {p.title} (/{p.isHomepage ? "" : p.slug})
          </button>
        ))}
      </div>

      {activePage && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E5E5E5] p-6 space-y-5"
        >
          {/* SERP Snippet Preview */}
          <div className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#777777]">
              Search Preview
            </p>
            <p className="text-base text-[#1a0dab] font-medium truncate">
              {form.metaTitle || activePage.title}
            </p>
            <p className="text-xs text-[#006621] font-mono truncate">
              {form.canonicalUrl ||
                `https://alshaalimarine.com/${activePage.isHomepage ? "" : activePage.slug}`}
            </p>
            <p className="text-xs text-[#545454] line-clamp-2">
              {form.metaDescription || "No meta description set."}
            </p>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Meta Title ({form.metaTitle.length}/160)
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="w-full border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Meta Description ({form.metaDescription.length}/360)
            </label>
            <textarea
              rows={3}
              required
              maxLength={360}
              value={form.metaDescription}
              onChange={(e) =>
                setForm({ ...form, metaDescription: e.target.value })
              }
              className="w-full border border-[#E5E5E5] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Meta Keywords
              </label>
              <input
                type="text"
                value={form.metaKeywords}
                onChange={(e) =>
                  setForm({ ...form, metaKeywords: e.target.value })
                }
                className="w-full border border-[#E5E5E5] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Canonical URL
              </label>
              <input
                type="text"
                value={form.canonicalUrl}
                onChange={(e) =>
                  setForm({ ...form, canonicalUrl: e.target.value })
                }
                placeholder="https://alshaalimarine.com/"
                className="w-full border border-[#E5E5E5] px-3.5 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Open Graph Title
              </label>
              <input
                type="text"
                value={form.ogTitle}
                onChange={(e) => setForm({ ...form, ogTitle: e.target.value })}
                className="w-full border border-[#E5E5E5] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
                Open Graph Image
              </label>
              <div className="flex gap-2">
                <select
                  value={form.ogImageMediaId}
                  onChange={(e) =>
                    setForm({ ...form, ogImageMediaId: e.target.value })
                  }
                  className="flex-1 border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {images.map((img) => (
                    <option key={img.id} value={img.id}>
                      {img.title || img.filename}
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
              {selectedOgImage && (
                <p className="text-[11px] font-mono text-[#777777] mt-1">
                  Selected: {selectedOgImage.url}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Open Graph Description
            </label>
            <textarea
              rows={2}
              value={form.ogDescription}
              onChange={(e) =>
                setForm({ ...form, ogDescription: e.target.value })
              }
              className="w-full border border-[#E5E5E5] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.robotsIndex}
                onChange={(e) =>
                  setForm({ ...form, robotsIndex: e.target.checked })
                }
              />
              <span>Robots Index</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.robotsFollow}
                onChange={(e) =>
                  setForm({ ...form, robotsFollow: e.target.checked })
                }
              />
              <span>Robots Follow</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.includeInSitemap}
                onChange={(e) =>
                  setForm({ ...form, includeInSitemap: e.target.checked })
                }
              />
              <span>Include in Sitemap</span>
            </label>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] mb-1.5">
              Revision Note (Optional)
            </label>
            <input
              type="text"
              value={form.changeNote}
              onChange={(e) =>
                setForm({ ...form, changeNote: e.target.value })
              }
              className="w-full border border-[#E5E5E5] px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save SEO Metadata</span>
          </button>
        </form>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        mediaType="IMAGE"
        canUpload={canUploadMedia}
        onUploaded={(m) => setImages((prev) => [m, ...prev])}
        onSelect={(_url, mediaItem) => {
          if (mediaItem?.id) {
            setForm((f) => ({ ...f, ogImageMediaId: mediaItem.id }));
          }
        }}
      />
    </div>
  );
}
