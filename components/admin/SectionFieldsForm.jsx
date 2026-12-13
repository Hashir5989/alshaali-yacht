"use client";

import { useState } from "react";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

function TextInput({ label, value, onChange, placeholder = "" }) {
  return (
    <div>
      <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
      />
    </div>
  );
}

function TextAreaInput({ label, value, onChange, rows = 3 }) {
  return (
    <div>
      <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
      />
    </div>
  );
}

function MediaField({
  label,
  value,
  onChange,
  mediaAssets = [],
  mediaType = "IMAGE",
  canUpload = false,
  onMediaUploaded,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const filtered = mediaAssets.filter((m) =>
    mediaType === "ALL" ? true : m.mediaType === mediaType
  );
  return (
    <div className="space-y-2">
      <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/media/..."
          className="flex-1 bg-white border border-[#E5E5E5] px-3.5 py-2 text-xs font-mono text-[#202020] focus:border-[#202020] focus:outline-none"
        />
        <select
          value={filtered.some((m) => m.url === value) ? value : ""}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="sm:w-52 bg-[#F4F4F2] border border-[#E5E5E5] px-3 py-2 text-xs text-[#202020] focus:border-[#202020] focus:outline-none"
        >
          <option value="">Quick select...</option>
          {filtered.map((m) => (
            <option key={m.id} value={m.url}>
              {m.title || m.filename} ({m.url})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white text-[11px] uppercase tracking-wider transition-colors flex-shrink-0"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Browse</span>
        </button>
      </div>
      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => onChange(url)}
        onUploaded={onMediaUploaded}
        mediaType={mediaType}
        canUpload={canUpload}
      />
    </div>
  );
}

export default function SectionFieldsForm({
  sectionType,
  data,
  onChange,
  mediaAssets = [],
  canUploadMedia = false,
  onMediaUploaded,
}) {
  const update = (patch) => onChange({ ...data, ...patch });

  if (sectionType === "ABOUT_EDITORIAL") {
    const items = data.items || [];
    return (
      <div className="space-y-5">
        <div>
          <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-[#777777]">
            Editorial Layout
          </label>
          <select
            value={data.layout || "SPLIT_LEFT"}
            onChange={(e) => update({ layout: e.target.value })}
            className="w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#202020]"
          >
            <option value="HERO">Cinematic Introduction</option>
            <option value="INTRO">Who We Are — Editorial Intro</option>
            <option value="HISTORY">Company History — Heading and Description</option>
            <option value="TIMELINE">Heritage Timeline</option>
            <option value="FOUNDER">Founder Editorial</option>
            <option value="SHIPYARD">Inside the Shipyard</option>
            <option value="MAP">Location Map</option>
            <option value="CONTACT">Contact Call to Action</option>
            <option value="SPLIT_LEFT">Editorial — Image Left</option>
            <option value="SPLIT_RIGHT">Editorial — Image Right</option>
            <option value="IMAGE_BLEED">Full-Bleed Image Story</option>
            <option value="CREDENTIALS">Awards & Certifications</option>
            <option value="REGIONS">International Regions</option>
            <option value="VALUES">Design Values</option>
            <option value="CLOSING">Closing Statement</option>
          </select>
        </div>
        <TextInput
          label="Eyebrow"
          value={data.eyebrow}
          onChange={(v) => update({ eyebrow: v })}
        />
        <TextInput
          label="Heading"
          value={data.title}
          onChange={(v) => update({ title: v })}
        />
        <TextAreaInput
          label="Description"
          value={data.body}
          onChange={(v) => update({ body: v })}
          rows={5}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Demo / Content Status"
            value={data.demoStatus}
            onChange={(v) => update({ demoStatus: v })}
          />
          <div>
            <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-[#777777]">
              Approval Status
            </label>
            <select
              value={data.approvalStatus || "IN_REVIEW"}
              onChange={(e) => update({ approvalStatus: e.target.value })}
              className="w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="DRAFT">Draft</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="APPROVED">Approved</option>
            </select>
          </div>
        </div>
        {data.layout === "FOUNDER" ? (
          <div className="space-y-4 border-l border-[#A88B5C] pl-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextInput
                label="Founder Name"
                value={data.founderName}
                onChange={(v) => update({ founderName: v })}
              />
              <TextInput
                label="Founder Role"
                value={data.founderRole}
                onChange={(v) => update({ founderRole: v })}
              />
            </div>
            <TextInput
              label="Pull-Quote Label"
              value={data.pullQuoteLabel}
              onChange={(v) => update({ pullQuoteLabel: v })}
            />
            <TextAreaInput
              label="Editorial Pull-Quote (not attributed to the founder)"
              value={data.pullQuote}
              onChange={(v) => update({ pullQuote: v })}
              rows={3}
            />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#777777]">
                  Leadership Profiles
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update({
                      profiles: [
                        ...(data.profiles || []),
                        {
                          name: "Demo Profile",
                          role: "Demo Role",
                          bio: "Demo content – awaiting client approval",
                          imageUrl: "",
                          imageAlt: "",
                          demoStatus: "Demo profile – not a current employee",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 border border-[#202020] px-3 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Profile
                </button>
              </div>
              {(data.profiles || []).map((profile, index) => (
                <div key={`${profile.name}-${index}`} className="space-y-3 border border-[#E5E5E5] p-3">
                  <TextInput
                    label="Profile Name"
                    value={profile.name}
                    onChange={(v) => {
                      const next = [...(data.profiles || [])];
                      next[index] = { ...profile, name: v };
                      update({ profiles: next });
                    }}
                  />
                  <TextInput
                    label="Profile Role"
                    value={profile.role}
                    onChange={(v) => {
                      const next = [...(data.profiles || [])];
                      next[index] = { ...profile, role: v };
                      update({ profiles: next });
                    }}
                  />
                  <TextAreaInput
                    label="Profile Biography"
                    value={profile.bio}
                    onChange={(v) => {
                      const next = [...(data.profiles || [])];
                      next[index] = { ...profile, bio: v };
                      update({ profiles: next });
                    }}
                    rows={3}
                  />
                  <MediaField
                    label="Profile Image"
                    value={profile.imageUrl}
                    onChange={(v) => {
                      const next = [...(data.profiles || [])];
                      next[index] = { ...profile, imageUrl: v };
                      update({ profiles: next });
                    }}
                    mediaAssets={mediaAssets}
                    mediaType="IMAGE"
                    canUpload={canUploadMedia}
                    onMediaUploaded={onMediaUploaded}
                  />
                  <TextInput
                    label="Profile Demo Label"
                    value={profile.demoStatus}
                    onChange={(v) => {
                      const next = [...(data.profiles || [])];
                      next[index] = { ...profile, demoStatus: v };
                      update({ profiles: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {data.layout === "REGIONS" ? (
          <TextInput
            label="Abstract Network Origin Label"
            value={data.mapOriginLabel}
            onChange={(v) => update({ mapOriginLabel: v })}
          />
        ) : null}
        {data.layout === "MAP" ? (
          <div className="grid grid-cols-1 gap-4 border-l border-[#A88B5C] pl-4 md:grid-cols-2">
            <TextInput
              label="Map Location Label"
              value={data.mapOriginLabel}
              onChange={(v) => update({ mapOriginLabel: v })}
              placeholder="Ajman, United Arab Emirates"
            />
            <TextInput
              label="Google Maps Embed URL"
              value={data.mapEmbedUrl}
              onChange={(v) => update({ mapEmbedUrl: v })}
              placeholder="https://www.google.com/maps?q=...&output=embed"
            />
          </div>
        ) : null}
        <TextInput
          label="Original Source URL (internal record)"
          value={data.sourceUrl}
          onChange={(v) => update({ sourceUrl: v })}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MediaField
            label="Section Image"
            value={data.imageUrl}
            onChange={(v) => update({ imageUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <TextInput
            label="Image Alt Text"
            value={data.imageAlt}
            onChange={(v) => update({ imageAlt: v })}
          />
        </div>
        <TextInput
          label="Image Focal Point (CSS object-position)"
          value={data.focalPoint}
          onChange={(v) => update({ focalPoint: v })}
          placeholder="50% 50%"
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MediaField
            label="Background Video URL"
            value={data.videoUrl}
            onChange={(v) => update({ videoUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="VIDEO"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <MediaField
            label="Video Poster Image"
            value={data.posterUrl}
            onChange={(v) => update({ posterUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
        </div>
        <TextAreaInput
          label="Client Content Placeholder (optional)"
          value={data.clientPlaceholder}
          onChange={(v) => update({ clientPlaceholder: v })}
          rows={2}
        />
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#777777]">
              Editorial Items ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                update({
                  items: [
                    ...items,
                    {
                      label: "Content required from client",
                      year: "",
                      description: "",
                      imageUrl: "",
                      imageAlt: "",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 border border-[#202020] px-3 py-1.5 text-xs text-[#202020] hover:bg-[#202020] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Item</span>
            </button>
          </div>
          {items.map((item, index) => (
            <div
              key={`${index}-${item.label}`}
              className="space-y-3 border border-[#E5E5E5] bg-[#F4F4F2] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Item {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update({ items: items.filter((_, itemIndex) => itemIndex !== index) })
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#777777] hover:text-[#202020]"
                  aria-label={`Remove editorial item ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
              <TextInput
                label="Item Heading"
                value={item.label}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, label: v };
                  update({ items: next });
                }}
              />
              {data.layout === "TIMELINE" ? (
                <TextInput
                  label="Year or Period (optional)"
                  value={item.year}
                  onChange={(v) => {
                    const next = [...items];
                    next[index] = { ...item, year: v };
                    update({ items: next });
                  }}
                />
              ) : null}
              <TextAreaInput
                label="Item Description"
                value={item.description}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, description: v };
                  update({ items: next });
                }}
                rows={2}
              />
              <MediaField
                label="Item Image (optional)"
                value={item.imageUrl}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, imageUrl: v };
                  update({ items: next });
                }}
                mediaAssets={mediaAssets}
                mediaType="IMAGE"
                canUpload={canUploadMedia}
                onMediaUploaded={onMediaUploaded}
              />
              <TextInput
                label="Item Image Alt Text"
                value={item.imageAlt}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, imageAlt: v };
                  update({ items: next });
                }}
              />
            </div>
          ))}
        </div>
        <div className="space-y-3 border-t border-[#E5E5E5] pt-4">
          <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
            <input
              type="checkbox"
              checked={Boolean(data.cta)}
              onChange={(e) =>
                update({
                  cta: e.target.checked
                    ? { label: "Contact us", href: "/contact" }
                    : undefined,
                })
              }
              className="h-4 w-4 accent-[#202020]"
            />
            <span>Show Button</span>
          </label>
          {data.cta ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextInput
                label="Button Label"
                value={data.cta.label}
                onChange={(v) => update({ cta: { ...data.cta, label: v } })}
              />
              <TextInput
                label="Button Destination"
                value={data.cta.href}
                onChange={(v) => update({ cta: { ...data.cta, href: v } })}
              />
            </div>
          ) : null}
          <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
            <input
              type="checkbox"
              checked={Boolean(data.secondaryCta)}
              onChange={(e) =>
                update({
                  secondaryCta: e.target.checked
                    ? { label: "Contact us", href: "/contact" }
                    : undefined,
                })
              }
              className="h-4 w-4 accent-[#202020]"
            />
            <span>Show Secondary Button</span>
          </label>
          {data.secondaryCta ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextInput
                label="Secondary Button Label"
                value={data.secondaryCta.label}
                onChange={(v) =>
                  update({
                    secondaryCta: { ...data.secondaryCta, label: v },
                  })
                }
              />
              <TextInput
                label="Secondary Button Destination"
                value={data.secondaryCta.href}
                onChange={(v) =>
                  update({
                    secondaryCta: { ...data.secondaryCta, href: v },
                  })
                }
              />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (sectionType === "HERO") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaField
            label="Background Video URL"
            value={data.videoUrl}
            onChange={(v) => update({ videoUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="VIDEO"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <MediaField
            label="Video Poster Image URL"
            value={data.posterUrl}
            onChange={(v) => update({ posterUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
        </div>
        <TextInput
          label="Eyebrow"
          value={data.eyebrow}
          onChange={(v) => update({ eyebrow: v })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Headline Line 1"
            value={data.titleLine1}
            onChange={(v) => update({ titleLine1: v })}
          />
          <TextInput
            label="Headline Line 2"
            value={data.titleLine2}
            onChange={(v) => update({ titleLine2: v })}
          />
        </div>
        <TextAreaInput
          label="Hero Narrative"
          value={data.body}
          onChange={(v) => update({ body: v })}
          rows={4}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5]">
          <TextInput
            label="Primary Button Label"
            value={data.primaryCta?.label}
            onChange={(v) =>
              update({ primaryCta: { ...data.primaryCta, label: v } })
            }
          />
          <TextInput
            label="Primary Button URL"
            value={data.primaryCta?.href}
            onChange={(v) =>
              update({ primaryCta: { ...data.primaryCta, href: v } })
            }
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5]">
          <TextInput
            label="Secondary Button Label"
            value={data.secondaryCta?.label}
            onChange={(v) =>
              update({ secondaryCta: { ...data.secondaryCta, label: v } })
            }
          />
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
              Secondary Action
            </label>
            <select
              value={data.secondaryCta?.action || "ENQUIRY_MODAL"}
              onChange={(e) =>
                update({
                  secondaryCta: { ...data.secondaryCta, action: e.target.value },
                })
              }
              className="w-full bg-white border border-[#E5E5E5] px-3 py-2.5 text-sm text-[#202020]"
            >
              <option value="ENQUIRY_MODAL">Open VIP Enquiry Modal</option>
              <option value="LINK">Navigate to URL</option>
            </select>
          </div>
          <TextInput
            label={
              data.secondaryCta?.action === "LINK"
                ? "Secondary Button URL"
                : "Preselected Yacht / Topic"
            }
            value={
              data.secondaryCta?.action === "LINK"
                ? data.secondaryCta?.href
                : data.secondaryCta?.preselectedYacht
            }
            onChange={(v) =>
              update({
                secondaryCta:
                  data.secondaryCta?.action === "LINK"
                    ? { ...data.secondaryCta, href: v }
                    : { ...data.secondaryCta, preselectedYacht: v },
              })
            }
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Location Stamp"
            value={data.locationStamp}
            onChange={(v) => update({ locationStamp: v })}
          />
          <TextInput
            label="Scroll Cue Label"
            value={data.scrollCueLabel}
            onChange={(v) => update({ scrollCueLabel: v })}
          />
        </div>
      </div>
    );
  }

  if (sectionType === "BRAND_DIVISIONS") {
    const subtitleLines = data.subtitleLines || [];
    const items = data.items || [];
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
            Subtitle Lines
          </label>
          {subtitleLines.map((line, idx) => (
            <input
              key={idx}
              type="text"
              value={line}
              onChange={(e) => {
                const next = [...subtitleLines];
                next[idx] = e.target.value;
                update({ subtitleLines: next });
              }}
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020]"
            />
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
              Brand Cards ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                update({
                  items: [
                    ...items,
                    {
                      id: `brand-${items.length + 1}`,
                      name: "New Brand",
                      division: "Division",
                      tagline: "Tagline",
                      badge: "Badge",
                      logoUrl: "/assets/brand-asmaraty.png",
                      href: "/",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Card</span>
            </button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {item.name || `Card #${idx + 1}`}
                </span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update({ items: items.filter((_, i) => i !== idx) })
                    }
                    className="text-xs text-[#777777] hover:text-[#202020] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextInput
                  label="Name"
                  value={item.name}
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, name: v };
                    update({ items: next });
                  }}
                />
                <TextInput
                  label="Division"
                  value={item.division}
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, division: v };
                    update({ items: next });
                  }}
                />
                <TextInput
                  label="Badge"
                  value={item.badge}
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, badge: v };
                    update({ items: next });
                  }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Tagline"
                  value={item.tagline}
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, tagline: v };
                    update({ items: next });
                  }}
                />
                <TextInput
                  label="Destination URL"
                  value={item.href}
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, href: v };
                    update({ items: next });
                  }}
                />
              </div>
              <MediaField
                label="Brand Logo URL"
                value={item.logoUrl}
                onChange={(v) => {
                  const next = [...items];
                  next[idx] = { ...item, logoUrl: v };
                  update({ items: next });
                }}
                mediaAssets={mediaAssets}
                mediaType="IMAGE"
                canUpload={canUploadMedia}
                onMediaUploaded={onMediaUploaded}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sectionType === "ABOUT_US") {
    const paragraphs = data.paragraphs || [];
    const pillars = data.pillars || [];
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>

        <div className="space-y-3">
          <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
            Narrative Paragraphs
          </label>
          {paragraphs.map((p, idx) => (
            <TextAreaInput
              key={idx}
              label={`Paragraph ${idx + 1}`}
              value={p}
              rows={3}
              onChange={(v) => {
                const next = [...paragraphs];
                next[idx] = v;
                update({ paragraphs: next });
              }}
            />
          ))}
        </div>

        <div className="space-y-3">
          <span className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
            Value Pillars
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pillars.map((pil, idx) => (
              <div key={idx} className="p-3.5 bg-[#F4F4F2] border border-[#E5E5E5] space-y-2.5">
                <TextInput
                  label={`Pillar ${idx + 1} Title`}
                  value={pil.title}
                  onChange={(v) => {
                    const next = [...pillars];
                    next[idx] = { ...pil, title: v };
                    update({ pillars: next });
                  }}
                />
                <TextInput
                  label="Description"
                  value={pil.desc}
                  onChange={(v) => {
                    const next = [...pillars];
                    next[idx] = { ...pil, desc: v };
                    update({ pillars: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5]">
          <TextInput
            label="CTA Label"
            value={data.cta?.label}
            onChange={(v) => update({ cta: { ...data.cta, label: v } })}
          />
          <TextInput
            label="CTA URL"
            value={data.cta?.href}
            onChange={(v) => update({ cta: { ...data.cta, href: v } })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaField
            label="Feature Image URL"
            value={data.featureImageUrl}
            onChange={(v) => update({ featureImageUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <MediaField
            label="Contour Map Background URL"
            value={data.backgroundImageUrl}
            onChange={(v) => update({ backgroundImageUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Feature Image Alt Text"
            value={data.featureImageAlt}
            onChange={(v) => update({ featureImageAlt: v })}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              label="Milestone Value"
              value={data.milestoneBadge?.value}
              onChange={(v) =>
                update({
                  milestoneBadge: { ...data.milestoneBadge, value: v },
                })
              }
            />
            <TextInput
              label="Milestone Label"
              value={data.milestoneBadge?.label}
              onChange={(v) =>
                update({
                  milestoneBadge: { ...data.milestoneBadge, label: v },
                })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#F4F4F2] border border-[#E5E5E5]">
          <TextInput
            label="Inscription Title"
            value={data.inscriptionBox?.title}
            onChange={(v) =>
              update({
                inscriptionBox: { ...data.inscriptionBox, title: v },
              })
            }
          />
          <TextInput
            label="Inscription Subtitle"
            value={data.inscriptionBox?.subtitle}
            onChange={(v) =>
              update({
                inscriptionBox: { ...data.inscriptionBox, subtitle: v },
              })
            }
          />
          <TextInput
            label="Stat Badge"
            value={data.inscriptionBox?.statBadge}
            onChange={(v) =>
              update({
                inscriptionBox: { ...data.inscriptionBox, statBadge: v },
              })
            }
          />
        </div>
      </div>
    );
  }

  if (sectionType === "SHIPYARD_REFIT") {
    const galleryImages = data.galleryImages || [];
    const capabilities = data.capabilities || [];
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>
        <TextAreaInput
          label="Subtitle"
          value={data.subtitle}
          onChange={(v) => update({ subtitle: v })}
          rows={3}
        />

        <div className="space-y-3">
          <span className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
            Shipyard Images
          </span>
          {galleryImages.map((img, idx) => (
            <div key={idx} className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] space-y-3">
              <MediaField
                label={`Image ${idx + 1} URL`}
                value={img.imageUrl}
                onChange={(v) => {
                  const next = [...galleryImages];
                  next[idx] = { ...img, imageUrl: v };
                  update({ galleryImages: next });
                }}
                mediaAssets={mediaAssets}
                mediaType="IMAGE"
                canUpload={canUploadMedia}
                onMediaUploaded={onMediaUploaded}
              />
              <TextInput
                label={`Image ${idx + 1} Alt Text`}
                value={img.alt}
                onChange={(v) => {
                  const next = [...galleryImages];
                  next[idx] = { ...img, alt: v };
                  update({ galleryImages: next });
                }}
              />
            </div>
          ))}
        </div>

        <TextInput
          label="Feature Heading"
          value={data.featureTitle}
          onChange={(v) => update({ featureTitle: v })}
        />
        <TextAreaInput
          label="Feature Description"
          value={data.featureDescription}
          onChange={(v) => update({ featureDescription: v })}
          rows={3}
        />

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium">
              Capabilities ({capabilities.length})
            </span>
            <div className="flex items-center gap-2">
              {capabilities.length > 0 && (
                <button
                  type="button"
                  onClick={() => update({ capabilities: [] })}
                  className="inline-flex items-center gap-1 border border-[#E5E5E5] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#777777] hover:border-[#202020] hover:text-[#202020]"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove All</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  update({
                    capabilities: [
                      ...capabilities,
                      { icon: "Anchor", title: "", desc: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 border border-[#202020] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#202020] hover:bg-[#202020] hover:text-white"
              >
                <Plus className="w-3 h-3" />
                <span>Add Capability</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {capabilities.map((cap, idx) => (
              <div key={idx} className="p-3.5 bg-[#F4F4F2] border border-[#E5E5E5] space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#E5E5E5]">
                  <span className="text-[10px] uppercase tracking-wider text-[#777777] font-mono">
                    Capability {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        capabilities: capabilities.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#777777] hover:text-black"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
                <TextInput
                  label={`Capability ${idx + 1} Title`}
                  value={cap.title}
                  onChange={(v) => {
                    const next = [...capabilities];
                    next[idx] = { ...cap, title: v };
                    update({ capabilities: next });
                  }}
                />
                <TextAreaInput
                  label="Description"
                  value={cap.desc}
                  rows={2}
                  onChange={(v) => {
                    const next = [...capabilities];
                    next[idx] = { ...cap, desc: v };
                    update({ capabilities: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] space-y-3">
            <TextInput
              label="Primary CTA Label"
              value={data.primaryCta?.label}
              onChange={(v) =>
                update({ primaryCta: { ...data.primaryCta, label: v } })
              }
            />
            <TextInput
              label="Primary CTA URL"
              value={data.primaryCta?.href}
              onChange={(v) =>
                update({ primaryCta: { ...data.primaryCta, href: v } })
              }
            />
          </div>
          <div className="p-4 bg-[#F4F4F2] border border-[#E5E5E5] space-y-3">
            <TextInput
              label="Secondary CTA Label"
              value={data.secondaryCta?.label}
              onChange={(v) =>
                update({ secondaryCta: { ...data.secondaryCta, label: v } })
              }
            />
            <TextInput
              label="Secondary Preselected Topic"
              value={data.secondaryCta?.preselectedYacht}
              onChange={(v) =>
                update({
                  secondaryCta: { ...data.secondaryCta, preselectedYacht: v },
                })
              }
            />
          </div>
        </div>
      </div>
    );
  }

  if (sectionType === "CHAIRMAN") {
    const leader = data.leader || {};
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Section Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Section Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Header Badge Label"
            value={data.headerBadge?.label}
            onChange={(v) =>
              update({ headerBadge: { ...data.headerBadge, label: v } })
            }
          />
          <TextInput
            label="Header Badge Year"
            value={data.headerBadge?.year}
            onChange={(v) =>
              update({ headerBadge: { ...data.headerBadge, year: v } })
            }
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput
            label="Leader Name"
            value={leader.name}
            onChange={(v) => update({ leader: { ...leader, name: v } })}
          />
          <TextInput
            label="Leader Role"
            value={leader.role}
            onChange={(v) => update({ leader: { ...leader, role: v } })}
          />
          <TextInput
            label="Leader Tagline"
            value={leader.tagline}
            onChange={(v) => update({ leader: { ...leader, tagline: v } })}
          />
        </div>
        <TextAreaInput
          label="Leadership Quote"
          value={leader.quote}
          onChange={(v) => update({ leader: { ...leader, quote: v } })}
          rows={4}
        />
        <TextAreaInput
          label="Biography"
          value={leader.bio}
          onChange={(v) => update({ leader: { ...leader, bio: v } })}
          rows={3}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaField
            label="Portrait Image URL"
            value={leader.imageUrl}
            onChange={(v) => update({ leader: { ...leader, imageUrl: v } })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <TextInput
            label="Portrait Alt Text"
            value={leader.imageAlt}
            onChange={(v) => update({ leader: { ...leader, imageAlt: v } })}
          />
        </div>
      </div>
    );
  }

  if (sectionType === "JOURNAL_HIGHLIGHTS") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>
        <TextAreaInput
          label="Subtitle"
          value={data.subtitle}
          onChange={(v) => update({ subtitle: v })}
          rows={3}
        />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <TextInput
            label="View All Label"
            value={data.viewAllLabel}
            onChange={(v) => update({ viewAllLabel: v })}
          />
          <TextInput
            label="View All URL"
            value={data.viewAllHref}
            onChange={(v) => update({ viewAllHref: v })}
          />
          <TextInput
            label="Read Article Label"
            value={data.readArticleLabel}
            onChange={(v) => update({ readArticleLabel: v })}
          />
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
              Max Articles
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={data.maxArticles ?? 3}
              onChange={(e) =>
                update({ maxArticles: Number(e.target.value) || 3 })
              }
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (sectionType === "TESTIMONIALS") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>
        <TextAreaInput
          label="Subtitle"
          value={data.subtitle}
          onChange={(v) => update({ subtitle: v })}
          rows={3}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput
            label="Verified Badge Label"
            value={data.verifiedBadgeLabel}
            onChange={(v) => update({ verifiedBadgeLabel: v })}
          />
          <TextInput
            label="Milestone Label"
            value={data.milestoneLabel}
            onChange={(v) => update({ milestoneLabel: v })}
          />
          <div>
            <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
              Autoplay Interval (ms)
            </label>
            <input
              type="number"
              min={1500}
              max={30000}
              step={500}
              value={data.autoplayDurationMs ?? 5000}
              onChange={(e) =>
                update({ autoplayDurationMs: Number(e.target.value) || 5000 })
              }
              className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#202020]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (sectionType === "CTA_VIDEO") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaField
            label="Background Video URL"
            value={data.videoUrl}
            onChange={(v) => update({ videoUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="VIDEO"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
          <MediaField
            label="Poster Image URL"
            value={data.posterUrl}
            onChange={(v) => update({ posterUrl: v })}
            mediaAssets={mediaAssets}
            mediaType="IMAGE"
            canUpload={canUploadMedia}
            onMediaUploaded={onMediaUploaded}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="Tagline"
            value={data.tagline}
            onChange={(v) => update({ tagline: v })}
          />
          <TextInput
            label="Title"
            value={data.title}
            onChange={(v) => update({ title: v })}
          />
        </div>
        <TextAreaInput
          label="Subtitle"
          value={data.subtitle}
          onChange={(v) => update({ subtitle: v })}
          rows={3}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput
            label="Primary CTA Label"
            value={data.primaryCta?.label}
            onChange={(v) =>
              update({ primaryCta: { ...data.primaryCta, label: v } })
            }
          />
          <TextInput
            label="Phone Display"
            value={data.phoneDisplay}
            onChange={(v) => update({ phoneDisplay: v })}
          />
          <TextInput
            label="Phone Link (tel:...)"
            value={data.phoneHref}
            onChange={(v) => update({ phoneHref: v })}
          />
        </div>
      </div>
    );
  }

  return null;
}
