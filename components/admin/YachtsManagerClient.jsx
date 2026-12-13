"use client";

import { useState } from "react";
import { Plus, Save, Trash2, CheckCircle2, AlertCircle, Edit3, Image as ImageIcon } from "lucide-react";
import MediaPickerModal from "./MediaPickerModal";

function hasPermission(user, key) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(key);
}

export default function YachtsManagerClient({ user, initialYachts, initialCategories }) {
  const [yachts, setYachts] = useState(initialYachts || []);
  const [categories, setCategories] = useState(initialCategories || []);
  const [mediaTarget, setMediaTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [categoryForm, setCategoryForm] = useState({
    id: "",
    name: "",
    slug: "",
    sourceUrl: "",
    description: "",
    featuredImageUrl: "",
    status: "DRAFT",
  });
  const [yachtForm, setYachtForm] = useState({
    id: "",
    name: "",
    slug: "",
    sourceUrl: "",
    categoryId: "",
    shortDescription: "",
    description: "",
    featuredImageUrl: "",
    brochureUrl: "",
    lengthMeters: "",
    lengthFeet: "",
    beam: "",
    draft: "",
    fuelCapacity: "",
    gallery: [],
    specifications: [],
    status: "DRAFT",
  });

  const canWrite = hasPermission(user, "pages.write");
  const canDelete = hasPermission(user, "pages.delete");

  const resetCategory = () =>
    setCategoryForm({ id: "", name: "", slug: "", sourceUrl: "", description: "", featuredImageUrl: "", status: "DRAFT" });

  const resetYacht = () =>
    setYachtForm({
      id: "", name: "", slug: "", sourceUrl: "", categoryId: "", shortDescription: "",
      description: "", featuredImageUrl: "", brochureUrl: "", lengthMeters: "", lengthFeet: "",
      beam: "", draft: "", fuelCapacity: "", gallery: [], specifications: [], status: "DRAFT",
    });

  const saveCategory = async (event) => {
    event.preventDefault();
    if (!canWrite || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const method = categoryForm.id ? "PATCH" : "POST";
      const url = categoryForm.id
        ? `/api/admin/yachts/categories/${categoryForm.id}`
        : "/api/admin/yachts/categories";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...categoryForm,
          sourceUrl: categoryForm.sourceUrl || null,
          description: categoryForm.description || null,
          featuredImageUrl: categoryForm.featuredImageUrl || null,
          sortOrder: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Category save failed." });
      } else {
        setCategories((prev) =>
          categoryForm.id
            ? prev.map((item) => item.id === data.category.id ? data.category : item)
            : [...prev, data.category]
        );
        resetCategory();
        setFeedback({ type: "success", message: "Yacht category saved." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!canDelete || busy) return;
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/yachts/categories/${category.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      } else {
        setCategories((prev) => prev.filter((item) => item.id !== category.id));
        setFeedback({ type: "success", message: "Yacht category deleted." });
      }
    } finally {
      setBusy(false);
    }
  };

  const editCategory = (category) =>
    setCategoryForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      sourceUrl: category.sourceUrl || "",
      description: category.description || "",
      featuredImageUrl: category.featuredImageUrl || "",
      status: category.status,
    });

  const saveYacht = async (event) => {
    event.preventDefault();
    if (!canWrite || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const payload = {
        ...yachtForm,
        sourceUrl: yachtForm.sourceUrl || null,
        categoryId: yachtForm.categoryId || null,
        shortDescription: yachtForm.shortDescription || null,
        description: yachtForm.description || null,
        featuredImageUrl: yachtForm.featuredImageUrl || null,
        brochureUrl: yachtForm.brochureUrl || null,
        lengthMeters: yachtForm.lengthMeters === "" ? null : Number(yachtForm.lengthMeters),
        lengthFeet: yachtForm.lengthFeet === "" ? null : Number(yachtForm.lengthFeet),
        beam: yachtForm.beam || null,
        draft: yachtForm.draft || null,
        fuelCapacity: yachtForm.fuelCapacity || null,
        gallery: yachtForm.gallery,
        specifications: yachtForm.specifications,
      };
      const method = yachtForm.id ? "PATCH" : "POST";
      const url = yachtForm.id ? `/api/admin/yachts/${yachtForm.id}` : "/api/admin/yachts";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Yacht save failed." });
      } else {
        setYachts((prev) =>
          yachtForm.id
            ? prev.map((item) => item.id === data.yacht.id ? data.yacht : item)
            : [...prev, data.yacht]
        );
        resetYacht();
        setFeedback({ type: "success", message: "Yacht saved." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const editYacht = (yacht) =>
    setYachtForm({
      id: yacht.id,
      name: yacht.name,
      slug: yacht.slug,
      sourceUrl: yacht.sourceUrl || "",
      categoryId: yacht.categoryId || "",
      shortDescription: yacht.shortDescription || "",
      description: yacht.description || "",
      featuredImageUrl: yacht.featuredImageUrl || "",
      brochureUrl: yacht.brochureUrl || "",
      lengthMeters: yacht.lengthMeters ?? "",
      lengthFeet: yacht.lengthFeet ?? "",
      beam: yacht.beam || "",
      draft: yacht.draft || "",
      fuelCapacity: yacht.fuelCapacity || "",
      gallery: Array.isArray(yacht.gallery) ? yacht.gallery : [],
      specifications: Array.isArray(yacht.specifications) ? yacht.specifications : [],
      status: yacht.status,
    });

  const deleteYacht = async (yacht) => {
    if (!canDelete || busy) return;
    if (!window.confirm(`Delete yacht "${yacht.name}"? A revision snapshot will be retained.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/yachts/${yacht.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Delete failed." });
      } else {
        setYachts((prev) => prev.filter((item) => item.id !== yacht.id));
        setFeedback({ type: "success", message: "Yacht deleted. Revision retained." });
      }
    } finally {
      setBusy(false);
    }
  };

  const updateGallery = (index, field, value) =>
    setYachtForm((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));

  const updateSpecification = (index, field, value) =>
    setYachtForm((prev) => ({
      ...prev,
      specifications: prev.specifications.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777]">Yacht CMS</p>
        <h1 className="text-2xl font-light mt-1">Yacht & Category Management</h1>
      </div>
      {feedback.message && (
        <div role="status" className="p-3.5 border border-[#202020] text-xs flex items-center gap-2">
          {feedback.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={saveCategory} className="bg-white border border-[#E5E5E5] p-5 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">{categoryForm.id ? "Edit Category" : "Add Category"}</h2>
          <input required placeholder="Category name" value={categoryForm.name} onChange={(e) => setCategoryForm((p) => ({ ...p, name: e.target.value, slug: p.id ? p.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }))} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input required placeholder="Slug" value={categoryForm.slug} onChange={(e) => setCategoryForm((p) => ({ ...p, slug: e.target.value }))} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm font-mono" />
          <input placeholder="Live source URL" value={categoryForm.sourceUrl} onChange={(e) => setCategoryForm((p) => ({ ...p, sourceUrl: e.target.value }))} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm" />
          <textarea placeholder="Description" value={categoryForm.description} onChange={(e) => setCategoryForm((p) => ({ ...p, description: e.target.value }))} rows={3} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <input placeholder="Featured image URL" value={categoryForm.featuredImageUrl} onChange={(e) => setCategoryForm((p) => ({ ...p, featuredImageUrl: e.target.value }))} className="flex-1 border border-[#E5E5E5] px-3 py-2 text-sm" />
            <button type="button" onClick={() => setMediaTarget({ type: "category" })} className="inline-flex items-center gap-1.5 border border-[#202020] px-3 py-2 text-xs uppercase tracking-wider hover:bg-[#202020] hover:text-white transition-colors flex-shrink-0"><ImageIcon className="w-3.5 h-3.5" /><span>Browse</span></button>
          </div>
          <select value={categoryForm.status} onChange={(e) => setCategoryForm((p) => ({ ...p, status: e.target.value }))} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm">
            <option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="UNPUBLISHED">Unpublished</option>
          </select>
          <div className="flex gap-2">
            <button type="submit" disabled={busy || !canWrite} className="inline-flex items-center gap-2 bg-[#202020] text-white px-4 py-2 text-xs uppercase tracking-wider"><Save className="w-3.5 h-3.5" />Save Category</button>
            {categoryForm.id && <button type="button" onClick={resetCategory} className="border border-[#E5E5E5] px-4 py-2 text-xs uppercase">Cancel</button>}
          </div>
        </form>

        <div className="bg-white border border-[#E5E5E5] p-5">
          <h2 className="text-xs uppercase tracking-[0.22em] font-semibold mb-3">Categories</h2>
          <div className="divide-y divide-[#E5E5E5]">
            {categories.map((category) => (
              <div key={category.id} className="py-3 flex items-center justify-between gap-3">
                <div><span className="text-sm font-medium block">{category.name}</span><span className="text-[11px] text-[#777777] font-mono">/{category.slug} · {category.status}</span></div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => editCategory(category)} className="p-1.5 border border-[#E5E5E5]" aria-label={`Edit ${category.name}`}><Edit3 className="w-3.5 h-3.5" /></button>
                  {canDelete && <button type="button" onClick={() => deleteCategory(category)} className="p-1.5 border border-[#E5E5E5]" aria-label={`Delete ${category.name}`}><Trash2 className="w-3.5 h-3.5" /></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={saveYacht} className="bg-white border border-[#E5E5E5] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">{yachtForm.id ? "Edit Yacht" : "Add Yacht"}</h2>
          {yachtForm.id && <button type="button" onClick={resetYacht} className="text-xs uppercase underline">Cancel Edit</button>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required placeholder="Yacht name" value={yachtForm.name} onChange={(e) => setYachtForm((p) => ({ ...p, name: e.target.value, slug: p.id ? p.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input required placeholder="Slug" value={yachtForm.slug} onChange={(e) => setYachtForm((p) => ({ ...p, slug: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm font-mono" />
          <input placeholder="Live source URL" value={yachtForm.sourceUrl} onChange={(e) => setYachtForm((p) => ({ ...p, sourceUrl: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <select value={yachtForm.categoryId} onChange={(e) => setYachtForm((p) => ({ ...p, categoryId: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm"><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        </div>
        <textarea placeholder="Short description" value={yachtForm.shortDescription} onChange={(e) => setYachtForm((p) => ({ ...p, shortDescription: e.target.value }))} rows={2} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm" />
        <textarea placeholder="Full description" value={yachtForm.description} onChange={(e) => setYachtForm((p) => ({ ...p, description: e.target.value }))} rows={5} className="w-full border border-[#E5E5E5] px-3 py-2 text-sm" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-2 items-start">
            <input placeholder="Featured image URL" value={yachtForm.featuredImageUrl} onChange={(e) => setYachtForm((p) => ({ ...p, featuredImageUrl: e.target.value }))} className="flex-1 border border-[#E5E5E5] px-3 py-2 text-sm" />
            <button type="button" onClick={() => setMediaTarget({ type: "yacht" })} className="inline-flex items-center gap-1.5 border border-[#202020] px-3 py-2 text-xs uppercase tracking-wider hover:bg-[#202020] hover:text-white transition-colors flex-shrink-0"><ImageIcon className="w-3.5 h-3.5" /><span>Browse</span></button>
          </div>
          <input placeholder="Brochure URL" value={yachtForm.brochureUrl} onChange={(e) => setYachtForm((p) => ({ ...p, brochureUrl: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <input type="number" step="0.1" placeholder="Length m" value={yachtForm.lengthMeters} onChange={(e) => setYachtForm((p) => ({ ...p, lengthMeters: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input type="number" step="0.1" placeholder="Length ft" value={yachtForm.lengthFeet} onChange={(e) => setYachtForm((p) => ({ ...p, lengthFeet: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input placeholder="Beam" value={yachtForm.beam} onChange={(e) => setYachtForm((p) => ({ ...p, beam: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input placeholder="Draft" value={yachtForm.draft} onChange={(e) => setYachtForm((p) => ({ ...p, draft: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
          <input placeholder="Fuel" value={yachtForm.fuelCapacity} onChange={(e) => setYachtForm((p) => ({ ...p, fuelCapacity: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><p className="text-[10px] uppercase tracking-wider text-[#777777]">Gallery</p><button type="button" onClick={() => setYachtForm((p) => ({ ...p, gallery: [...p.gallery, { url: "", title: "", alt: "" }] }))} className="text-xs border border-[#E5E5E5] px-3 py-1.5">Add Image</button></div>
          {yachtForm.gallery.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <div className="flex gap-2">
                <input placeholder="Image URL" value={item.url || ""} onChange={(e) => updateGallery(index, "url", e.target.value)} className="flex-1 border border-[#E5E5E5] px-3 py-2 text-sm" />
                <button type="button" onClick={() => setMediaTarget({ type: "gallery", index })} className="inline-flex items-center gap-1 border border-[#202020] px-2.5 py-2 text-[11px] uppercase tracking-wider hover:bg-[#202020] hover:text-white transition-colors flex-shrink-0"><ImageIcon className="w-3.5 h-3.5" /><span>Browse</span></button>
              </div>
              <input placeholder="Title" value={item.title || ""} onChange={(e) => updateGallery(index, "title", e.target.value)} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
              <input placeholder="Alt text" value={item.alt || ""} onChange={(e) => updateGallery(index, "alt", e.target.value)} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
              <button type="button" onClick={() => setYachtForm((p) => ({ ...p, gallery: p.gallery.filter((_, i) => i !== index) }))} className="border border-[#E5E5E5] text-[#777777]"><Trash2 className="w-4 h-4 mx-auto" /></button>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><p className="text-[10px] uppercase tracking-wider text-[#777777]">Specifications</p><button type="button" onClick={() => setYachtForm((p) => ({ ...p, specifications: [...p.specifications, { label: "", value: "" }] }))} className="text-xs border border-[#E5E5E5] px-3 py-1.5">Add Specification</button></div>
          {yachtForm.specifications.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input placeholder="Label" value={item.label || ""} onChange={(e) => updateSpecification(index, "label", e.target.value)} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
              <input placeholder="Value" value={item.value || ""} onChange={(e) => updateSpecification(index, "value", e.target.value)} className="border border-[#E5E5E5] px-3 py-2 text-sm" />
              <button type="button" onClick={() => setYachtForm((p) => ({ ...p, specifications: p.specifications.filter((_, i) => i !== index) }))} className="border border-[#E5E5E5] text-[#777777]"><Trash2 className="w-4 h-4 mx-auto" /></button>
            </div>
          ))}
        </div>
        <select value={yachtForm.status} onChange={(e) => setYachtForm((p) => ({ ...p, status: e.target.value }))} className="border border-[#E5E5E5] px-3 py-2 text-sm"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="UNPUBLISHED">Unpublished</option></select>
        <button type="submit" disabled={busy || !canWrite} className="inline-flex items-center gap-2 bg-[#202020] text-white px-5 py-2.5 text-xs uppercase tracking-wider"><Save className="w-3.5 h-3.5" />Save Yacht</button>
      </form>

      <div className="bg-white border border-[#E5E5E5] overflow-x-auto">
        <table className="w-full text-left text-xs"><thead><tr className="border-b border-[#E5E5E5] bg-[#F4F4F2]"><th className="p-3">Yacht</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody>{yachts.map((yacht) => (
            <tr key={yacht.id} className="border-b border-[#E5E5E5]">
              <td className="p-3"><span className="font-medium block">{yacht.name}</span><span className="text-[#777777] font-mono">/{yacht.slug}</span></td>
              <td className="p-3">{yacht.category?.name || "—"}</td><td className="p-3">{yacht.status}</td>
              <td className="p-3"><div className="flex justify-end gap-1"><button type="button" onClick={() => editYacht(yacht)} className="p-1.5 border border-[#E5E5E5]"><Edit3 className="w-3.5 h-3.5" /></button>{canDelete && <button type="button" onClick={() => deleteYacht(yacht)} className="p-1.5 border border-[#E5E5E5]"><Trash2 className="w-3.5 h-3.5" /></button>}</div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <MediaPickerModal
        isOpen={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (mediaTarget?.type === "category") {
            setCategoryForm((p) => ({ ...p, featuredImageUrl: url }));
          } else if (mediaTarget?.type === "yacht") {
            setYachtForm((p) => ({ ...p, featuredImageUrl: url }));
          } else if (mediaTarget?.type === "gallery") {
            updateGallery(mediaTarget.index, "url", url);
          }
          setMediaTarget(null);
        }}
        mediaType="IMAGE"
        canUpload={hasPermission(user, "media.upload")}
      />
    </div>
  );
}
