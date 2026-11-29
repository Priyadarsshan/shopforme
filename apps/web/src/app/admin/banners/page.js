"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";

const emptyForm = { title: "", subtitle: "", buttonText: "", linkUrl: "", isActive: true };

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  const load = () => api.get("/api/admin/banners").then(({ data }) => setBanners(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (b) => { setForm({ title: b.title || "", subtitle: b.subtitle || "", buttonText: b.buttonText || "", linkUrl: b.linkUrl || "", isActive: b.isActive }); setEditing(b); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.id && !imageFile) return toast.error("Banner image is required.");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append("image", imageFile);

      if (editing.id) await api.patch(`/api/admin/banners/${editing.id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      else await api.post("/api/admin/banners", fd, { headers: { "Content-Type": "multipart/form-data" } });

      toast.success(editing.id ? "Banner updated" : "Banner created");
      setEditing(null); setImageFile(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this banner?")) return;
    await api.delete(`/api/admin/banners/${id}`);
    toast.success("Banner deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Homepage Banners</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Banner
        </button>
      </div>

      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b.id} className="flex items-center gap-4 border border-gray-100 rounded-xl p-3">
            <img src={imageUrl(b.imageUrl)} alt="" className="w-32 h-16 object-cover rounded-lg bg-gray-50" />
            <div className="flex-1">
              <p className="font-medium text-sm">{b.title}</p>
              <p className="text-xs text-gray-500">{b.subtitle}</p>
              {!b.isActive && <span className="text-xs text-red-500">Inactive</span>}
            </div>
            <button onClick={() => openEdit(b)} className="text-gray-400 hover:text-brand-600"><Pencil size={15} /></button>
            <button onClick={() => handleDelete(b.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit Banner" : "New Banner"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Title" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input placeholder="Subtitle" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
              <input placeholder="Button text (e.g. Shop Now)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.buttonText} onChange={(e) => setForm({ ...form, buttonText: e.target.value })} />
              <input placeholder="Link URL (e.g. /products?onSale=true)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>

              {editing.id && !imageFile && editing.imageUrl && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img src={imageUrl(editing.imageUrl)} alt="Current" className="w-20 h-10 object-cover rounded-lg border border-gray-200" />
                  Current image — choose a new file below to replace it.
                </div>
              )}
              <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-3 cursor-pointer">
                <Upload size={16} /> {imageFile ? imageFile.name : "Choose banner image (1920×800px)..."}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
              </label>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create Banner"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
