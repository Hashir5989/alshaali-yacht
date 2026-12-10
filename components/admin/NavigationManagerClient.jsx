"use client";

import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  X,
  RotateCcw,
  Globe,
} from "lucide-react";

const EMPTY_FORM = {
  parentId: "",
  pageId: "",
  label: "",
  actionType: "LINK",
  href: "",
  modalTarget: "",
  description: "",
  badge: "",
  iconName: "",
  logoMediaId: "",
  isEnabled: true,
  showOnDesktop: true,
  showOnMobile: true,
  openInNewTab: false,
  changeNote: "",
};

export default function NavigationManagerClient({
  initialMenus,
  pages,
  logos,
  initialRevisions,
  initialPublishStatus,
}) {
  const [menus, setMenus] = useState(initialMenus);
  const [activeMenuId, setActiveMenuId] = useState(initialMenus[0]?.id || "");
  const [revisions, setRevisions] = useState(initialRevisions || []);
  const [publishStatus, setPublishStatus] = useState(
    initialPublishStatus || { hasUnpublishedChanges: false }
  );
  const [editingItem, setEditingItem] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const activeMenu = menus.find((m) => m.id === activeMenuId) || menus[0];
  const allItems = activeMenu?.items || [];
  const topLevelItems = allItems
    .filter((i) => !i.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const getChildren = (parentId) =>
    allItems
      .filter((i) => i.parentId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder);

  const reloadAll = async () => {
    const res = await fetch("/api/admin/navigation");
    if (res.ok) {
      const data = await res.json();
      setMenus(data.menus || []);
      setRevisions(data.revisions || []);
      if (data.publishStatus) setPublishStatus(data.publishStatus);
    }
  };

  const handlePublishNavigation = async () => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/admin/navigation/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Publish failed." });
      } else {
        await reloadAll();
        setFeedback({
          type: "success",
          message: "Navigation menus published to the live website.",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const openCreateModal = (parentId = "") => {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, parentId });
    setShowCreate(true);
    setFeedback({ type: "", message: "" });
  };

  const openEditModal = (item) => {
    setShowCreate(false);
    setEditingItem(item);
    setForm({
      parentId: item.parentId || "",
      pageId: item.pageId || "",
      label: item.label || "",
      actionType: item.actionType || "LINK",
      href: item.href || "",
      modalTarget: item.modalTarget || "",
      description: item.description || "",
      badge: item.badge || "",
      iconName: item.iconName || "",
      logoMediaId: item.logoMediaId || "",
      isEnabled: item.isEnabled,
      showOnDesktop: item.showOnDesktop,
      showOnMobile: item.showOnMobile,
      openInNewTab: item.openInNewTab,
      changeNote: "",
    });
    setFeedback({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeMenu || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });

    try {
      const payload = {
        ...form,
        menuId: activeMenu.id,
        parentId: form.parentId || null,
        pageId: form.pageId || null,
        href: form.href || null,
        modalTarget: form.modalTarget || null,
        description: form.description || null,
        badge: form.badge || null,
        iconName: form.iconName || null,
        logoMediaId: form.logoMediaId || null,
        changeNote: form.changeNote || null,
      };

      const url = editingItem
        ? `/api/admin/navigation/items/${editingItem.id}`
        : "/api/admin/navigation/items";
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Save failed." });
      } else {
        setEditingItem(null);
        setShowCreate(false);
        await reloadAll();
        setFeedback({
          type: "success",
          message: editingItem
            ? `Updated "${data.item.label}" and saved revision.`
            : `Created "${data.item.label}".`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReorder = async (siblings, index, direction, parentId = null) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= siblings.length || busy) return;
    const reordered = [...siblings];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/admin/navigation/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menuId: activeMenu.id,
          parentId,
          orderedIds: reordered.map((i) => i.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Reorder failed." });
      } else {
        await reloadAll();
        setFeedback({ type: "success", message: "Menu order updated." });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    if (busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/navigation/items/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      } else {
        await reloadAll();
        setFeedback({ type: "success", message: `Deleted "${item.label}".` });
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
        await reloadAll();
        setFeedback({ type: "success", message: "Navigation item revision restored." });
      }
    } finally {
      setBusy(false);
    }
  };

  const isModalOpen = showCreate || Boolean(editingItem);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777] font-medium">
            Header & Footer Menus
          </p>
          <h1 className="text-2xl font-light text-[#202020] mt-1">
            Navigation Management
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handlePublishNavigation}
            disabled={busy}
            className="inline-flex items-center gap-2 border border-[#202020] bg-white text-[#202020] hover:bg-[#F4F4F2] px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium disabled:opacity-50"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>
              {publishStatus.hasUnpublishedChanges
                ? "Publish Changes"
                : "Publish Navigation"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal("")}
            className="inline-flex items-center gap-2 bg-[#202020] text-white hover:bg-black px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        </div>
      </div>

      {publishStatus.hasUnpublishedChanges && (
        <div className="bg-[#F4F4F2] border border-[#202020] px-4 py-3 text-xs text-[#202020] flex items-center justify-between gap-4">
          <span>
            You have unpublished draft navigation edits. The public site continues showing the last published menus until you click Publish Changes.
          </span>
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

      {/* Menu Tabs */}
      <div className="flex flex-wrap gap-2">
        {menus.map((menu) => (
          <button
            key={menu.id}
            type="button"
            onClick={() => setActiveMenuId(menu.id)}
            className={`px-4 py-2.5 text-xs uppercase tracking-wider border transition-colors ${
              menu.id === activeMenu?.id
                ? "bg-[#202020] text-white border-[#202020]"
                : "bg-white text-[#777777] border-[#E5E5E5] hover:border-[#202020] hover:text-[#202020]"
            }`}
          >
            {menu.title} ({menu.items.length})
          </button>
        ))}
      </div>

      {/* Menu Tree */}
      <div className="bg-white border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
        {topLevelItems.length === 0 ? (
          <p className="p-6 text-xs text-[#777777]">No items in this menu yet.</p>
        ) : (
          topLevelItems.map((item, idx) => {
            const children = getChildren(item.id);
            return (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[#202020]">
                        {item.label}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-[#F4F4F2] border border-[#E5E5E5]">
                        {item.actionType}
                      </span>
                      {item.badge && (
                        <span className="text-[10px] px-2 py-0.5 bg-[#202020] text-white">
                          {item.badge}
                        </span>
                      )}
                      {!item.isEnabled && (
                        <span className="text-[10px] px-2 py-0.5 border border-[#E5E5E5] text-[#777777]">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-[#777777] mt-1">
                      {item.actionType === "MODAL"
                        ? `Modal: "${item.modalTarget}"`
                        : item.href || "No URL"}
                      {activeMenu.location === "HEADER" &&
                        ` · Desktop: ${item.showOnDesktop ? "Yes" : "No"} · Mobile: ${
                          item.showOnMobile ? "Yes" : "No"
                        }`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeMenu.location === "HEADER" && (
                      <button
                        type="button"
                        onClick={() => openCreateModal(item.id)}
                        className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] text-[11px]"
                      >
                        + Submenu
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => handleReorder(topLevelItems, idx, -1, null)}
                      className="p-1.5 border border-[#E5E5E5] hover:border-[#202020] disabled:opacity-30"
                      aria-label={`Move ${item.label} up`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === topLevelItems.length - 1 || busy}
                      onClick={() => handleReorder(topLevelItems, idx, 1, null)}
                      className="p-1.5 border border-[#E5E5E5] hover:border-[#202020] disabled:opacity-30"
                      aria-label={`Move ${item.label} down`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#202020] text-xs"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy || children.length > 0}
                      onClick={() => handleDelete(item)}
                      title={
                        children.length > 0
                          ? "Delete submenu items first"
                          : "Delete item"
                      }
                      className="p-1.5 border border-[#E5E5E5] hover:border-[#202020] disabled:opacity-35"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {children.length > 0 && (
                  <div className="pl-6 border-l-2 border-[#E5E5E5] space-y-2">
                    {children.map((child, cIdx) => (
                      <div
                        key={child.id}
                        className="p-3 bg-[#F4F4F2] border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#202020]">
                              {child.label}
                            </span>
                            {child.badge && (
                              <span className="text-[9px] uppercase px-1.5 py-0.5 bg-white border border-[#E5E5E5]">
                                {child.badge}
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-[#777777]">
                              {child.actionType}
                            </span>
                          </div>
                          {child.description && (
                            <p className="text-[11px] text-[#777777] mt-0.5">
                              {child.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={cIdx === 0 || busy}
                            onClick={() =>
                              handleReorder(children, cIdx, -1, item.id)
                            }
                            className="p-1 bg-white border border-[#E5E5E5] disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={cIdx === children.length - 1 || busy}
                            onClick={() =>
                              handleReorder(children, cIdx, 1, item.id)
                            }
                            className="p-1 bg-white border border-[#E5E5E5] disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(child)}
                            className="px-2 py-1 bg-white border border-[#E5E5E5] hover:border-[#202020] text-[11px]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(child)}
                            className="p-1 bg-white border border-[#E5E5E5] hover:border-[#202020]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Revisions */}
      <div className="bg-white border border-[#E5E5E5] p-6 space-y-3">
        <h2 className="text-xs tracking-[0.22em] uppercase font-semibold text-[#202020]">
          Navigation Revisions ({revisions.length})
        </h2>
        {revisions.length === 0 ? (
          <p className="text-xs text-[#777777]">No navigation revisions yet.</p>
        ) : (
          <div className="space-y-2">
            {revisions.slice(0, 10).map((rev) => (
              <div
                key={rev.id}
                className="p-3 bg-[#F4F4F2] border border-[#E5E5E5] flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold">v{rev.version}</span>
                  <span className="mx-2 text-[#777777]">·</span>
                  <span>{rev.changeNote || rev.entityType}</span>
                  <span className="block text-[11px] text-[#777777]">
                    {rev.createdBy?.name || "System"} ·{" "}
                    {new Date(rev.createdAt).toLocaleString()}
                  </span>
                </div>
                {rev.entityType === "NAVIGATION_ITEM" && rev.navigationItemId && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRestore(rev.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#E5E5E5] hover:border-[#202020] text-[11px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5E5E5] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                {editingItem ? `Edit: ${editingItem.label}` : "New Navigation Item"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setShowCreate(false);
                }}
                className="p-1.5 border border-[#E5E5E5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Label
                </label>
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Action Type
                </label>
                <select
                  value={form.actionType}
                  onChange={(e) =>
                    setForm({ ...form, actionType: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="LINK">LINK (URL / Page)</option>
                  <option value="MODAL">MODAL (Under Construction)</option>
                  <option value="ANCHOR">ANCHOR (Section Hash)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {form.actionType === "MODAL" ? (
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                    Modal Target Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.modalTarget}
                    onChange={(e) =>
                      setForm({ ...form, modalTarget: e.target.value })
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                    Destination URL / Anchor
                  </label>
                  <input
                    type="text"
                    value={form.href}
                    onChange={(e) => setForm({ ...form, href: e.target.value })}
                    placeholder="/contact or #about-us or https://..."
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Link to CMS Page (Optional)
                </label>
                <select
                  value={form.pageId}
                  onChange={(e) => setForm({ ...form, pageId: e.target.value })}
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (/{p.isHomepage ? "" : p.slug})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeMenu?.location === "HEADER" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                    Parent Item (Submenu Nesting)
                  </label>
                  <select
                    value={form.parentId}
                    onChange={(e) =>
                      setForm({ ...form, parentId: e.target.value })
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                  >
                    <option value="">Top-Level Item</option>
                    {topLevelItems
                      .filter((t) => t.id !== editingItem?.id)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                    Submenu Logo (Optional)
                  </label>
                  <select
                    value={form.logoMediaId}
                    onChange={(e) =>
                      setForm({ ...form, logoMediaId: e.target.value })
                    }
                    className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {logos.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title || l.filename}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Badge
                </label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g. Flagship, Hiring"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Icon Name
                </label>
                <input
                  type="text"
                  value={form.iconName}
                  onChange={(e) =>
                    setForm({ ...form, iconName: e.target.value })
                  }
                  placeholder="Newspaper / Calendar / Phone"
                  className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                  Revision Note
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

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#777777] mb-1">
                Dropdown Description
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-xs pt-1">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) =>
                    setForm({ ...form, isEnabled: e.target.checked })
                  }
                />
                <span>Enabled</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.showOnDesktop}
                  onChange={(e) =>
                    setForm({ ...form, showOnDesktop: e.target.checked })
                  }
                />
                <span>Desktop</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.showOnMobile}
                  onChange={(e) =>
                    setForm({ ...form, showOnMobile: e.target.checked })
                  }
                />
                <span>Mobile</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.openInNewTab}
                  onChange={(e) =>
                    setForm({ ...form, openInNewTab: e.target.checked })
                  }
                />
                <span>Open in New Tab</span>
              </label>
            </div>

            <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setShowCreate(false);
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
                <span>Save Item</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
