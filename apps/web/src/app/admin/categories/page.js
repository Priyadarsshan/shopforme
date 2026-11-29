"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";

const emptyForm = { name: "", description: "", isFeatured: false, isActive: true, metaTitle: "", metaDescription: "", focusKeyword: "", excludeFromSitemap: false };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  const load = () => api.get("/api/categories/admin/all").then(({ data }) => setCategories(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (c) => { setForm({ name: c.name, description: c.description || "", isFeatured: c.isFeatured, isActive: c.isActive, metaTitle: c.metaTitle || "", metaDescription: c.metaDescription || "", focusKeyword: c.focusKeyword || "", excludeFromSitemap: c.excludeFromSitemap || false }); setEditing(c); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let categoryId = editing.id;
      if (editing.id) await api.patch(`/api/categories/${editing.id}`, form);
      else { const { data } = await api.post("/api/categories", form); categoryId = data.data.id; }

      if (imageFile && categoryId) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("altText", form.name);
        await api.post(`/api/categories/${categoryId}/image`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      }

      toast.success(editing.id ? "Category updated" : "Category created");
      setEditing(null); setImageFile(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this category?")) return;
    await api.delete(`/api/categories/${id}`);
    toast.success("Category deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((c) => (
          <div key={c.id} className={`border border-gray-100 rounded-xl overflow-hidden ${!c.isActive ? "opacity-50" : ""}`}>
            <img src={imageUrl(c.imageUrl)} alt="" className="w-full aspect-video object-cover bg-gray-50" />
            <div className="p-3">
              <p className="font-medium text-sm mb-2">{c.name} {!c.isActive && <span className="text-xs text-gray-400">(inactive)</span>}</p>
              <div className="flex gap-2">
                <button onClick={() => openEdit(c)} className="text-gray-400 hover:text-brand-600"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(c.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit Category" : "New Category"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Category name" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <textarea placeholder="Description" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (visible on the live site)</label>

              <input placeholder="Meta title" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
              <input placeholder="Meta description" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
              <input placeholder="Focus keyword" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.excludeFromSitemap} onChange={(e) => setForm({ ...form, excludeFromSitemap: e.target.checked })} /> Exclude from sitemap</label>

              {editing.id && !imageFile && editing.imageUrl && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img src={imageUrl(editing.imageUrl)} alt="Current" className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                  Current image — choose a new file below to replace it.
                </div>
              )}
              <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-3 cursor-pointer">
                <Upload size={16} /> {imageFile ? imageFile.name : "Choose image (400×400px)..."}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
              </label>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create Category"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
