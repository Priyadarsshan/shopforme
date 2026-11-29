"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, X } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import RichTextEditor from "@/components/admin/RichTextEditor";

const emptyForm = { slug: "", title: "", content: "", status: "PUBLISHED", metaTitle: "", metaDescription: "", focusKeyword: "", excludeFromSitemap: false };

export default function AdminPagesPage() {
  const [pages, setPages] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => api.get("/api/admin/pages").then(({ data }) => setPages(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (p) => {
    setForm({ slug: p.slug, title: p.title, content: p.content || "", status: p.status, metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "", focusKeyword: p.focusKeyword || "", excludeFromSitemap: p.excludeFromSitemap || false });
    setEditing(p);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.slug || !form.title) return toast.error("Slug and title are required.");
    try {
      // backend upserts by slug — same endpoint creates or updates
      await api.post("/api/admin/pages", form);
      toast.success("Page saved");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Pages</h1>
          <p className="text-sm text-gray-500 mt-1">Edit content and SEO for About, Contact, or any custom page.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> New Page
        </button>
      </div>

      <div className="space-y-3">
        {pages.length === 0 && <p className="text-gray-500 text-sm">No pages yet. Create one — try slug &quot;about&quot; or &quot;contact&quot;.</p>}
        {pages.map((p) => (
          <div key={p.id} className="flex items-center justify-between border border-gray-100 rounded-xl p-4">
            <div>
              <p className="font-medium text-sm">{p.title} <span className="text-gray-400 font-normal">/{p.slug}</span></p>
              <p className="text-xs text-gray-500">{p.status === "PUBLISHED" ? "Published" : "Draft"}</p>
            </div>
            <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-brand-600"><Pencil size={16} /></button>
          </div>
        ))}
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit Page" : "New Page"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Slug (URL path)</label>
                  <input placeholder="about" required disabled={!!editing.id} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-400"
                    value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Page Title</label>
                  <input placeholder="About Us" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                    value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Content</label>
                <RichTextEditor value={form.content} onChange={(html) => setForm({ ...form, content: html })} />
                <p className="text-xs text-gray-400 mt-1">Select text and use the toolbar to make it a Heading 1/2/3, bold, add links or images.</p>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.status === "PUBLISHED"} onChange={(e) => setForm({ ...form, status: e.target.checked ? "PUBLISHED" : "DRAFT" })} />
                Published (visible on the live site)
              </label>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">SEO</p>
                <input placeholder="Meta title" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
                <textarea placeholder="Meta description" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
                <input placeholder="Focus keyword" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2"
                  value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.excludeFromSitemap} onChange={(e) => setForm({ ...form, excludeFromSitemap: e.target.checked })} /> Exclude from sitemap</label>
              </div>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                Save Page
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
