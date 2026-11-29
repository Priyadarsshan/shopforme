"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import api from "@/lib/api";
import { imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";
import RichTextEditor from "@/components/admin/RichTextEditor";

const emptyForm = { title: "", excerpt: "", content: "", authorName: "MyStore Team", isPublished: true, metaTitle: "", metaDescription: "", focusKeyword: "", excludeFromSitemap: false };

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  const load = () => api.get("/api/admin/blogs").then(({ data }) => setBlogs(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (b) => {
    setForm({ title: b.title, excerpt: b.excerpt || "", content: b.content || "", authorName: b.authorName || "", isPublished: b.isPublished, metaTitle: b.metaTitle || "", metaDescription: b.metaDescription || "", focusKeyword: b.focusKeyword || "", excludeFromSitemap: b.excludeFromSitemap || false });
    setEditing(b);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let blogId = editing.id;
      if (editing.id) await api.patch(`/api/admin/blogs/${editing.id}`, form);
      else { const { data } = await api.post("/api/admin/blogs", form); blogId = data.data.id; }

      if (imageFile && blogId) {
        const fd = new FormData();
        fd.append("image", imageFile);
        fd.append("altText", form.title);
        await api.post(`/api/admin/blogs/${blogId}/cover`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      }
      toast.success(editing.id ? "Blog updated" : "Blog created");
      setEditing(null); setImageFile(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this blog post?")) return;
    await api.delete(`/api/admin/blogs/${id}`);
    toast.success("Blog deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Blog Posts</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Post
        </button>
      </div>

      <div className="space-y-3">
        {blogs.map((b) => (
          <div key={b.id} className="flex items-center gap-4 border border-gray-100 rounded-xl p-3">
            <img src={imageUrl(b.coverImageUrl)} alt="" className="w-24 h-16 object-cover rounded-lg bg-gray-50" />
            <div className="flex-1">
              <p className="font-medium text-sm">{b.title}</p>
              <p className="text-xs text-gray-500">{b.isPublished ? "Published" : "Draft"}</p>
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
              <h2 className="font-bold text-lg">{editing.id ? "Edit Post" : "New Post"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Title" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input placeholder="Excerpt" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Content</label>
                <RichTextEditor value={form.content} onChange={(html) => setForm({ ...form, content: html })} />
              </div>
              <input placeholder="Author name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> Published</label>

              <input placeholder="Meta title" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
              <input placeholder="Meta description" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
              <input placeholder="Focus keyword" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.excludeFromSitemap} onChange={(e) => setForm({ ...form, excludeFromSitemap: e.target.checked })} /> Exclude from sitemap</label>

              {editing.id && !imageFile && editing.coverImageUrl && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img src={imageUrl(editing.coverImageUrl)} alt="Current" className="w-20 h-12 object-cover rounded-lg border border-gray-200" />
                  Current cover — choose a new file below to replace it.
                </div>
              )}
              <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-3 cursor-pointer">
                <Upload size={16} /> {imageFile ? imageFile.name : "Choose cover image (1200×630px)..."}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
              </label>

              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create Post"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
