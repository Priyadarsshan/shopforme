"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const load = () => api.get("/api/brands").then(({ data }) => setBrands(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setName(""); setEditing({}); };
  const openEdit = (b) => { setName(b.name); setEditing(b); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let brandId = editing.id;
      if (editing.id) await api.patch(`/api/brands/${editing.id}`, { name });
      else { const { data } = await api.post("/api/brands", { name }); brandId = data.data.id; }

      if (imageFile && brandId) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("altText", name);
        await api.post(`/api/brands/${brandId}/logo`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      }
      toast.success(editing.id ? "Brand updated" : "Brand created");
      setEditing(null); setImageFile(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this brand?")) return;
    await api.delete(`/api/brands/${id}`);
    toast.success("Brand deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Brands</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Brand
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {brands.map((b) => (
          <div key={b.id} className="border border-gray-100 rounded-xl p-4 text-center">
            <img src={imageUrl(b.logoUrl)} alt="" className="w-full h-16 object-contain mb-2" />
            <p className="font-medium text-sm mb-2">{b.name}</p>
            <div className="flex justify-center gap-2">
              <button onClick={() => openEdit(b)} className="text-gray-400 hover:text-brand-600"><Pencil size={14} /></button>
              <button onClick={() => handleDelete(b.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit Brand" : "New Brand"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Brand name" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={name} onChange={(e) => setName(e.target.value)} />
              {editing.id && !imageFile && editing.logoUrl && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img src={imageUrl(editing.logoUrl)} alt="Current" className="w-20 h-10 object-contain rounded-lg border border-gray-200 bg-gray-50" />
                  Current logo — choose a new file below to replace it.
                </div>
              )}
              <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-3 cursor-pointer">
                <Upload size={16} /> {imageFile ? imageFile.name : "Choose logo (300×150px)..."}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
              </label>
              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create Brand"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
