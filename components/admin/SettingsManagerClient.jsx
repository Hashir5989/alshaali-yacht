"use client";

import { useState } from "react";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

function Field({ label, value, onChange, multiline = false }) {
  return (
    <div>
      <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={3}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white border border-[#E5E5E5] px-3.5 py-2 text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
        />
      )}
    </div>
  );
}

export default function SettingsManagerClient({
  initialFooter,
  initialHeader,
  initialRevisions,
  canUploadMedia,
}) {
  const [activeKey, setActiveKey] = useState("footer");
  const [footerSetting, setFooterSetting] = useState(initialFooter);
  const [headerSetting, setHeaderSetting] = useState(initialHeader);
  const [footerDraft, setFooterDraft] = useState(initialFooter?.draftValue || {});
  const [headerDraft, setHeaderDraft] = useState(initialHeader?.draftValue || {});
  const [revisions, setRevisions] = useState(initialRevisions || []);
  const [changeNote, setChangeNote] = useState("");
  const [pickerTarget, setPickerTarget] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const activeSetting = activeKey === "footer" ? footerSetting : headerSetting;
  const activeDraft = activeKey === "footer" ? footerDraft : headerDraft;

  const isDirty =
    activeSetting &&
    JSON.stringify(activeDraft) !==
      JSON.stringify(activeSetting.publishedValue);

  const reloadSetting = async (key) => {
    const res = await fetch(`/api/admin/settings/${key}`);
    if (res.ok) {
      const data = await res.json();
      if (key === "footer") {
        setFooterSetting(data.setting);
        setFooterDraft(data.setting.draftValue);
      } else {
        setHeaderSetting(data.setting);
        setHeaderDraft(data.setting.draftValue);
      }
    }
    const revRes = await fetch(
      "/api/admin/revisions?entityType=WEBSITE_SETTING&limit=25"
    );
    if (revRes.ok) {
      const revData = await revRes.json();
      setRevisions(revData.revisions || []);
    }
  };

  const handleSaveDraft = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/settings/${activeKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftValue: activeDraft,
          changeNote: changeNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Failed to save settings draft.",
        });
      } else {
        setChangeNote("");
        await reloadSetting(activeKey);
        setFeedback({
          type: "success",
          message: `${activeKey.toUpperCase()} draft saved. Publish when ready.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/settings/${activeKey}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          changeNote: changeNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Publish failed." });
      } else {
        setChangeNote("");
        await reloadSetting(activeKey);
        setFeedback({
          type: "success",
          message: `${activeKey.toUpperCase()} settings published.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (revId) => {
    if (busy) return;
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
        await reloadSetting(data.setting?.key || activeKey);
        setFeedback({
          type: "success",
          message: "Settings revision restored safely to Draft.",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const activeRevisions = revisions.filter(
    (r) => r.entityId === activeSetting?.id || r.websiteSettingId === activeSetting?.id
  );

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            Global Configuration
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Header & Footer Settings
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#202020] hover:text-white px-4 py-2.5 text-xs uppercase tracking-wider transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{showPreview ? "Hide Draft Preview" : "Show Draft Preview"}</span>
        </button>
      </div>

      <div className="flex gap-2">
        {["footer", "header"].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActiveKey(key);
              setFeedback({ type: "", message: "" });
            }}
            className={`px-5 py-2.5 text-xs uppercase tracking-wider border ${
              activeKey === key
                ? "bg-[#202020] text-white border-[#202020]"
                : "bg-white text-[#777777] border-[#E5E5E5] hover:border-[#202020]"
            }`}
          >
            {key === "footer" ? "Footer Settings" : "Header Settings"}
          </button>
        ))}
      </div>

      {isDirty && (
        <div className="p-3 bg-white border border-[#202020] text-xs text-[#202020]">
          Unpublished draft changes exist for <strong>{activeKey}</strong>.
        </div>
      )}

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

      {/* Draft Preview */}
      {showPreview && activeKey === "footer" && (
        <div className="bg-black text-white p-8 border border-[#202020] space-y-6">
          <p className="text-[10px] font-mono uppercase tracking-widest text-white/60">
            Footer Draft Preview
          </p>
          <div className="border-b border-white/15 pb-6">
            <p className="text-[10px] tracking-[0.26em] uppercase text-white/60">
              {footerDraft.newsletter?.tagline}
            </p>
            <h3 className="text-2xl font-light mt-1">
              {footerDraft.newsletter?.title}
            </h3>
            <p className="text-xs text-white/70 mt-1">
              {footerDraft.newsletter?.description}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div>
              <p className="text-white/70">{footerDraft.brand?.description}</p>
              <p className="font-mono mt-2">{footerDraft.brand?.establishedText}</p>
            </div>
            <div>
              <p className="uppercase tracking-widest font-semibold mb-2">
                {footerDraft.columns?.navigationTitle} / {footerDraft.columns?.brandsTitle}
              </p>
              <p className="text-white/70">{footerDraft.contact?.email}</p>
              <p className="text-white/70">{footerDraft.contact?.phone}</p>
            </div>
            <div className="text-white/60">
              <p>{footerDraft.bottomBar?.copyright}</p>
              <p className="font-mono mt-1">{footerDraft.bottomBar?.locations}</p>
            </div>
          </div>
        </div>
      )}

      {showPreview && activeKey === "header" && (
        <div className="bg-white border border-[#E5E5E5] p-6 space-y-2 text-xs">
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#777777]">
            Header Draft Preview
          </p>
          <p>
            <strong>Brands Dropdown Title:</strong>{" "}
            {headerDraft.brandsDropdownTitle} ({headerDraft.brandsFooterCtaLabel})
          </p>
          <p>
            <strong>More Dropdown Title:</strong> {headerDraft.moreDropdownTitle}
          </p>
          <p>
            <strong>Sound Labels:</strong> {headerDraft.soundAmbience?.onLabel} /{" "}
            {headerDraft.soundAmbience?.offLabel}
          </p>
        </div>
      )}

      {/* Forms */}
      <div className="bg-white border border-[#E5E5E5] p-6 space-y-6">
        {activeKey === "footer" ? (
          <>
            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-[0.22em] font-semibold border-b border-[#E5E5E5] pb-2">
                Newsletter Block
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Tagline"
                  value={footerDraft.newsletter?.tagline}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: { ...footerDraft.newsletter, tagline: v },
                    })
                  }
                />
                <Field
                  label="Title"
                  value={footerDraft.newsletter?.title}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: { ...footerDraft.newsletter, title: v },
                    })
                  }
                />
              </div>
              <Field
                label="Description"
                multiline
                value={footerDraft.newsletter?.description}
                onChange={(v) =>
                  setFooterDraft({
                    ...footerDraft,
                    newsletter: { ...footerDraft.newsletter, description: v },
                  })
                }
              />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Field
                  label="Input Placeholder"
                  value={footerDraft.newsletter?.placeholder}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: { ...footerDraft.newsletter, placeholder: v },
                    })
                  }
                />
                <Field
                  label="Button Label"
                  value={footerDraft.newsletter?.buttonLabel}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: { ...footerDraft.newsletter, buttonLabel: v },
                    })
                  }
                />
                <Field
                  label="Success Message"
                  value={footerDraft.newsletter?.successMessage}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: {
                        ...footerDraft.newsletter,
                        successMessage: v,
                      },
                    })
                  }
                />
                <Field
                  label="Privacy Note"
                  value={footerDraft.newsletter?.privacyNote}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      newsletter: { ...footerDraft.newsletter, privacyNote: v },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-[0.22em] font-semibold border-b border-[#E5E5E5] pb-2">
                Brand & Contact Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
                    Footer Logo URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={footerDraft.brand?.logoUrl ?? ""}
                      onChange={(e) =>
                        setFooterDraft({
                          ...footerDraft,
                          brand: { ...footerDraft.brand, logoUrl: e.target.value },
                        })
                      }
                      className="flex-1 bg-white border border-[#E5E5E5] px-3 py-2 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget("footerLogo")}
                      className="px-3 py-2 border border-[#202020] text-xs inline-flex items-center gap-1"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Library</span>
                    </button>
                  </div>
                </div>
                <Field
                  label="Established Label"
                  value={footerDraft.brand?.establishedText}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      brand: { ...footerDraft.brand, establishedText: v },
                    })
                  }
                />
              </div>
              <Field
                label="Brand Description"
                multiline
                value={footerDraft.brand?.description}
                onChange={(v) =>
                  setFooterDraft({
                    ...footerDraft,
                    brand: { ...footerDraft.brand, description: v },
                  })
                }
              />
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Field
                  label="Column 1 Heading"
                  value={footerDraft.columns?.navigationTitle}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      columns: { ...footerDraft.columns, navigationTitle: v },
                    })
                  }
                />
                <Field
                  label="Column 2 Heading"
                  value={footerDraft.columns?.brandsTitle}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      columns: { ...footerDraft.columns, brandsTitle: v },
                    })
                  }
                />
                <Field
                  label="Column 3 Heading"
                  value={footerDraft.columns?.contactTitle}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      columns: { ...footerDraft.columns, contactTitle: v },
                    })
                  }
                />
                <Field
                  label="Contact Email"
                  value={footerDraft.contact?.email}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      contact: { ...footerDraft.contact, email: v },
                    })
                  }
                />
                <Field
                  label="Contact Phone"
                  value={footerDraft.contact?.phone}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      contact: { ...footerDraft.contact, phone: v },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xs uppercase tracking-[0.22em] font-semibold border-b border-[#E5E5E5] pb-2">
                Bottom Bar & Environmental Note
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Copyright Text"
                  value={footerDraft.bottomBar?.copyright}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      bottomBar: { ...footerDraft.bottomBar, copyright: v },
                    })
                  }
                />
                <Field
                  label="Locations"
                  value={footerDraft.bottomBar?.locations}
                  onChange={(v) =>
                    setFooterDraft({
                      ...footerDraft,
                      bottomBar: { ...footerDraft.bottomBar, locations: v },
                    })
                  }
                />
              </div>
              <Field
                label="Environmental Statement"
                multiline
                value={footerDraft.bottomBar?.environmentalNote}
                onChange={(v) =>
                  setFooterDraft({
                    ...footerDraft,
                    bottomBar: {
                      ...footerDraft.bottomBar,
                      environmentalNote: v,
                    },
                  })
                }
              />
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.22em] font-semibold border-b border-[#E5E5E5] pb-2">
              Header Logos, Dropdown Labels & Sound Toggle
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
                  Light Logo URL (Over Hero)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={headerDraft.lightLogoUrl ?? ""}
                    onChange={(e) =>
                      setHeaderDraft({
                        ...headerDraft,
                        lightLogoUrl: e.target.value,
                      })
                    }
                    className="flex-1 bg-white border border-[#E5E5E5] px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("headerLight")}
                    className="px-3 py-2 border border-[#202020] text-xs inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Library</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.22em] uppercase text-[#777777] font-medium mb-1.5">
                  Dark Logo URL (Scrolled Header)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={headerDraft.darkLogoUrl ?? ""}
                    onChange={(e) =>
                      setHeaderDraft({
                        ...headerDraft,
                        darkLogoUrl: e.target.value,
                      })
                    }
                    className="flex-1 bg-white border border-[#E5E5E5] px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("headerDark")}
                    className="px-3 py-2 border border-[#202020] text-xs inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Library</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Logo Alt Text"
                value={headerDraft.logoAlt}
                onChange={(v) =>
                  setHeaderDraft({ ...headerDraft, logoAlt: v })
                }
              />
              <Field
                label="Brands Dropdown Title"
                value={headerDraft.brandsDropdownTitle}
                onChange={(v) =>
                  setHeaderDraft({ ...headerDraft, brandsDropdownTitle: v })
                }
              />
              <Field
                label="Brands Footer CTA Label"
                value={headerDraft.brandsFooterCtaLabel}
                onChange={(v) =>
                  setHeaderDraft({ ...headerDraft, brandsFooterCtaLabel: v })
                }
              />
              <Field
                label="More Dropdown Title"
                value={headerDraft.moreDropdownTitle}
                onChange={(v) =>
                  setHeaderDraft({ ...headerDraft, moreDropdownTitle: v })
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Field
                label="Sound ON Label"
                value={headerDraft.soundAmbience?.onLabel}
                onChange={(v) =>
                  setHeaderDraft({
                    ...headerDraft,
                    soundAmbience: { ...headerDraft.soundAmbience, onLabel: v },
                  })
                }
              />
              <Field
                label="Sound OFF Label"
                value={headerDraft.soundAmbience?.offLabel}
                onChange={(v) =>
                  setHeaderDraft({
                    ...headerDraft,
                    soundAmbience: {
                      ...headerDraft.soundAmbience,
                      offLabel: v,
                    },
                  })
                }
              />
              <Field
                label="Mute Tooltip"
                value={headerDraft.soundAmbience?.muteTitle}
                onChange={(v) =>
                  setHeaderDraft({
                    ...headerDraft,
                    soundAmbience: {
                      ...headerDraft.soundAmbience,
                      muteTitle: v,
                    },
                  })
                }
              />
              <Field
                label="Enable Tooltip"
                value={headerDraft.soundAmbience?.enableTitle}
                onChange={(v) =>
                  setHeaderDraft({
                    ...headerDraft,
                    soundAmbience: {
                      ...headerDraft.soundAmbience,
                      enableTitle: v,
                    },
                  })
                }
              />
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
          <Field
            label="Revision Note (Optional)"
            value={changeNote}
            onChange={setChangeNote}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-2 border border-[#202020] text-[#202020] hover:bg-[#F4F4F2] px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Publish Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Revisions */}
      <div className="bg-white border border-[#E5E5E5] p-6 space-y-3">
        <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
          Settings Revisions ({activeRevisions.length})
        </h2>
        {activeRevisions.length === 0 ? (
          <p className="text-xs text-[#777777]">No revisions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {activeRevisions.map((rev) => (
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
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRestore(rev.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#E5E5E5] hover:border-[#202020] text-[11px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore to Draft</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaPickerModal
        isOpen={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        mediaType="IMAGE"
        canUpload={canUploadMedia}
        onSelect={(url) => {
          if (pickerTarget === "footerLogo") {
            setFooterDraft({
              ...footerDraft,
              brand: { ...footerDraft.brand, logoUrl: url },
            });
          } else if (pickerTarget === "headerLight") {
            setHeaderDraft({ ...headerDraft, lightLogoUrl: url });
          } else if (pickerTarget === "headerDark") {
            setHeaderDraft({ ...headerDraft, darkLogoUrl: url });
          }
        }}
      />
    </div>
  );
}
