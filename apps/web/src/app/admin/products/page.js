"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { formatPrice, imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";
import RichTextEditor from "@/components/admin/RichTextEditor";

const emptyForm = { name: "", sku: "", price: "", compareAtPrice: "", stock: 0, shortDescription: "", description: "", categoryId: "", brandId: "", isFeatured: false, isOnSale: false, isActive: true, metaTitle: "", metaDescription: "", focusKeyword: "", excludeFromSitemap: false };

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  const load = () => api.get("/api/products/admin/all").then(({ data }) => setProducts(data.data));

  useEffect(() => {
    load();
    api.get("/api/categories").then(({ data }) => setCategories(data.data));
    api.get("/api/brands").then(({ data }) => setBrands(data.data));
  }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (p) => {
    setForm({
      name: p.name, sku: p.sku, price: p.price, compareAtPrice: p.compareAtPrice || "",
      stock: p.stock, shortDescription: p.shortDescription || "", description: p.description || "",
      categoryId: p.categoryId || "", brandId: p.brandId || "", isFeatured: p.isFeatured, isOnSale: p.isOnSale, isActive: p.isActive,
      metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "", focusKeyword: p.focusKeyword || "", excludeFromSitemap: p.excludeFromSitemap || false,
    });
    setEditing(p);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let productId = editing.id;
      if (editing.id) {
        await api.patch(`/api/products/${editing.id}`, form);
      } else {
        const { data } = await api.post("/api/products", form);
        productId = data.data.id;
      }

      if (imageFile && productId) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("isPrimary", "true");
        fd.append("altText", form.name);
        await api.post(`/api/products/${productId}/images`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      }

      toast.success(editing.id ? "Product updated" : "Product created");
      setEditing(null);
      setImageFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/api/products/${id}`);
    toast.success("Product deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Price</th>
              <th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3 flex items-center gap-3">
                  <img src={imageUrl(p.images?.[0]?.url)} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-50" />
                  <span className="font-medium line-clamp-1">{p.name}</span>
                </td>
                <td className="p-3 text-gray-500">{p.sku}</td>
                <td className="p-3">{formatPrice(p.price)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">{!p.isActive && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full mr-1">Unpublished</span>}{p.isFeatured && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full mr-1">Featured</span>}{p.isOnSale && <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">Sale</span>}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-brand-600"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit Product" : "New Product"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
              <input placeholder="Product name" required className="col-span-2 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input placeholder="SKU" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              <input placeholder="Stock" type="number" className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
              <input placeholder="Price" type="number" step="0.01" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input placeholder="Compare at price" type="number" step="0.01" className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />

              <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
                <option value="">Select brand</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>

              <textarea placeholder="Short description" className="col-span-2 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-500 mb-1 block">Full Description</label>
                <RichTextEditor value={form.description} onChange={(html) => setForm({ ...form, description: html })} />
              </div>

              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isOnSale} onChange={(e) => setForm({ ...form, isOnSale: e.target.checked })} /> On Sale</label>
              <label className="flex items-center gap-2 text-sm col-span-2"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Published (visible on the live site)</label>

              <div className="col-span-2 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">SEO</p>
                <input placeholder="Meta title" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
                <input placeholder="Meta description" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
                <input placeholder="Focus keyword" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.excludeFromSitemap} onChange={(e) => setForm({ ...form, excludeFromSitemap: e.target.checked })} /> Exclude this product from the sitemap</label>
              </div>

              <div className="col-span-2 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Product Image (800×800px, auto-resized)</p>
                {editing.id && !imageFile && editing.images?.[0]?.url && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <img src={imageUrl(editing.images[0].url)} alt="Current" className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                    Current image — uploading a new one adds it as primary; old images stay in the gallery.
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-3 cursor-pointer">
                  <Upload size={16} />
                  {imageFile ? imageFile.name : "Choose image..."}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
                </label>
              </div>

              <button type="submit" className="col-span-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
