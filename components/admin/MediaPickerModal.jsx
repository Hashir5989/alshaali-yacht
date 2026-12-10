"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Search, Upload, Film, Check, AlertCircle } from "lucide-react";

export default function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  onUploaded,
  mediaType = "ALL",
  canUpload = false,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState(mediaType);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        mediaType: typeFilter,
        page: String(page),
        limit: "12",
      });
      const res = await fetch(`/api/admin/media?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.media || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, page]);

  useEffect(() => {
    if (isOpen) {
      setTypeFilter(mediaType);
      setPage(1);
    }
  }, [isOpen, mediaType]);

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
    }
  }, [isOpen, fetchMedia]);

  if (!isOpen) return null;

  const handleQuickUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", file.name);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed.");
      } else {
        if (onUploaded) onUploaded(data.media);
        await fetchMedia();
      }
    } catch {
      setUploadError("Network error uploading file.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E5E5E5] w-full max-w-4xl max-h-[85vh] flex flex-col text-[#202020]">
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#777777]">
              Media Library
            </p>
            <h3 className="text-lg font-light">Select or Upload Media</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="p-2 border border-[#E5E5E5] hover:border-[#202020]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 bg-[#F4F4F2] border-b border-[#E5E5E5] flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by title, filename, alt text..."
                className="w-full bg-white border border-[#E5E5E5] pl-8 pr-3 py-2 text-xs focus:border-[#202020] focus:outline-none"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-white border border-[#E5E5E5] px-3 py-2 text-xs uppercase tracking-wider"
            >
              <option value="ALL">All</option>
              <option value="IMAGE">Images</option>
              <option value="VIDEO">Videos</option>
            </select>
          </div>

          {canUpload && (
            <label className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-4 py-2 text-[11px] uppercase tracking-[0.18em] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "Uploading..." : "Upload File"}</span>
              <input
                type="file"
                disabled={uploading}
                accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm"
                onChange={handleQuickUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {uploadError && (
          <div className="mx-6 mt-3 p-3 bg-[#202020] text-white text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-xs text-[#777777]">Loading media...</p>
          ) : items.length === 0 ? (
            <p className="text-xs text-[#777777]">No media assets matched your query.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.url, item);
                    onClose();
                  }}
                  className="group border border-[#E5E5E5] hover:border-[#202020] bg-[#F4F4F2] text-left flex flex-col overflow-hidden transition-colors"
                >
                  <div className="relative aspect-[4/3] w-full bg-white flex items-center justify-center overflow-hidden">
                    {item.mediaType === "VIDEO" ? (
                      <div className="flex flex-col items-center gap-1 text-[#777777]">
                        <Film className="w-7 h-7" />
                        <span className="text-[10px] font-mono uppercase">VIDEO</span>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.altText || item.filename}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-[#202020] text-white p-1">
                      <Check className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-[11px] font-medium text-[#202020] truncate">
                      {item.title || item.filename}
                    </p>
                    <p className="text-[10px] font-mono text-[#777777] truncate">
                      {item.url}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
          <span className="text-[#777777]">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 border border-[#E5E5E5] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
