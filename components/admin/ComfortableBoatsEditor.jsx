"use client";

import { useState } from "react";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

const INPUT_CLASS =
  "w-full bg-white border border-[#E5E5E5] px-3 py-2 text-sm text-[#202020] focus:border-[#202020] focus:outline-none";
const LABEL_CLASS =
  "block text-[10px] tracking-[0.2em] uppercase text-[#777777] font-medium mb-1";

export default function ComfortableBoatsEditor({
  data = {},
  onChange,
  disabled = false,
  canUploadMedia = true,
}) {
  const [pickerIndex, setPickerIndex] = useState(null);
  const boats = Array.isArray(data.boats) ? data.boats : [];

  const updateField = (key, value) => {
    onChange({ ...data, [key]: value });
  };

  const updateBoat = (index, key, value) => {
    const nextBoats = boats.map((boat, i) =>
      i === index ? { ...boat, [key]: value } : boat
    );
    onChange({ ...data, boats: nextBoats });
  };

  const addBoat = () => {
    const nextBoats = [
      ...boats,
      {
        id: `boat-${Date.now()}`,
        slug: "",
        name: "New Vessel",
        division: "Al Shaali Marine",
        badge: "Yacht",
        lengthLabel: "50 FT",
        description: "",
        imageUrl: "/media/yachts/asmaraty-77.jpg",
        imageAlt: "New Vessel",
        href: "/yachts",
        sourceUrl: "",
      },
    ];
    onChange({ ...data, boats: nextBoats });
  };

  const removeBoat = (index) => {
    const nextBoats = boats.filter((_, i) => i !== index);
    onChange({ ...data, boats: nextBoats });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Tagline / Eyebrow</label>
          <input
            type="text"
            disabled={disabled}
            value={data.tagline || ""}
            onChange={(e) => updateField("tagline", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Section Title</label>
          <input
            type="text"
            disabled={disabled}
            value={data.title || ""}
            onChange={(e) => updateField("title", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Subtitle</label>
        <textarea
          rows={3}
          disabled={disabled}
          value={data.subtitle || ""}
          onChange={(e) => updateField("subtitle", e.target.value)}
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>View All Button Label</label>
          <input
            type="text"
            disabled={disabled}
            value={data.viewAllLabel || ""}
            onChange={(e) => updateField("viewAllLabel", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>View All Button Link</label>
          <input
            type="text"
            disabled={disabled}
            value={data.viewAllHref || ""}
            onChange={(e) => updateField("viewAllHref", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#202020]">
            Boat Cards ({boats.length})
          </h3>
          {!disabled && (
            <button
              type="button"
              onClick={addBoat}
              className="inline-flex items-center gap-1.5 border border-[#202020] px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#202020] hover:bg-[#202020] hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Boat</span>
            </button>
          )}
        </div>

        <div className="space-y-4">
          {boats.map((boat, index) => (
            <div
              key={boat.id || index}
              className="border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#202020]">
                  0{index + 1} · {boat.name || "Untitled Boat"}
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeBoat(index)}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#777777] hover:text-black"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Name</label>
                  <input
                    type="text"
                    disabled={disabled}
                    value={boat.name || ""}
                    onChange={(e) => updateBoat(index, "name", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Division</label>
                  <input
                    type="text"
                    disabled={disabled}
                    value={boat.division || ""}
                    onChange={(e) => updateBoat(index, "division", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Badge</label>
                  <input
                    type="text"
                    disabled={disabled}
                    value={boat.badge || ""}
                    onChange={(e) => updateBoat(index, "badge", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Length Label</label>
                  <input
                    type="text"
                    disabled={disabled}
                    value={boat.lengthLabel || ""}
                    onChange={(e) => updateBoat(index, "lengthLabel", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={disabled}
                      value={boat.imageUrl || ""}
                      onChange={(e) => updateBoat(index, "imageUrl", e.target.value)}
                      className={`${INPUT_CLASS} flex-1`}
                    />
                    {!disabled && (
                      <button
                        type="button"
                        onClick={() => setPickerIndex(index)}
                        className="inline-flex items-center gap-1.5 border border-[#202020] px-3 py-2 text-[11px] uppercase tracking-wider text-[#202020] hover:bg-[#202020] hover:text-white transition-colors flex-shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Browse</span>
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Link (href)</label>
                  <input
                    type="text"
                    disabled={disabled}
                    value={boat.href || ""}
                    onChange={(e) => updateBoat(index, "href", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={2}
                  disabled={disabled}
                  value={boat.description || ""}
                  onChange={(e) => updateBoat(index, "description", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        isOpen={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={(url) => {
          if (pickerIndex !== null) {
            updateBoat(pickerIndex, "imageUrl", url);
          }
          setPickerIndex(null);
        }}
        mediaType="IMAGE"
        canUpload={canUploadMedia}
      />
    </div>
  );
}
