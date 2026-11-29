"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState({ url: "", priority: "0.5", changefreq: "weekly", label: "" });

  useEffect(() => {
    api.get("/api/settings").then(({ data }) => setForm(data.data));
    loadEntries();
  }, []);

  const loadEntries = () => api.get("/api/admin/sitemap-entries").then(({ data }) => setEntries(data.data));

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.patch("/api/admin/settings", form);
      toast.success("Settings updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    if (!newEntry.url.startsWith("/")) return toast.error("URL must start with / (e.g. /spring-sale)");
    try {
      await api.post("/api/admin/sitemap-entries", newEntry);
      toast.success("Sitemap entry added");
      setNewEntry({ url: "", priority: "0.5", changefreq: "weekly", label: "" });
      loadEntries();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add entry");
    }
  };

  const handleDeleteEntry = async (id) => {
    await api.delete(`/api/admin/sitemap-entries/${id}`);
    toast.success("Entry removed");
    loadEntries();
  };

  if (!form) return <p className="text-gray-500 text-sm">Loading settings...</p>;

  return (
    <div className="max-w-2xl space-y-12">
      <div>
        <h1 className="text-2xl font-bold mb-6">Site Settings</h1>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Site Name</label>
            <input value={form.siteName || ""} onChange={(e) => setForm({ ...form, siteName: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Contact Email</label>
            <input value={form.contactEmail || ""} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Contact Phone</label>
            <input value={form.contactPhone || ""} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Address</label>
            <input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="Facebook URL" value={form.facebookUrl || ""} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Instagram URL" value={form.instagramUrl || ""} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Twitter URL" value={form.twitterUrl || ""} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="border-t border-gray-100 pt-4">
            <label className="text-sm font-medium mb-1.5 block">Default Meta Title</label>
            <input value={form.defaultMetaTitle || ""} onChange={(e) => setForm({ ...form, defaultMetaTitle: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3" />
            <label className="text-sm font-medium mb-1.5 block">Default Meta Description</label>
            <textarea value={form.defaultMetaDescription || ""} onChange={(e) => setForm({ ...form, defaultMetaDescription: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-lg">Save Settings</button>
        </form>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold">Sitemap</h2>
          <a href={`${process.env.NEXT_PUBLIC_API_URL}/sitemap.xml`} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-700 font-medium hover:underline">
            View live sitemap.xml →
          </a>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Products, categories, blog posts, and pages are added automatically. Use this to add extra URLs
          (e.g. a campaign landing page) that aren&apos;t covered by those.
        </p>

        <div className="border border-gray-100 rounded-xl p-4 mb-6 space-y-3">
          <p className="text-sm font-semibold">Sitemap Mode</p>
          <div className="space-y-2 text-sm">
            <label className="flex items-start gap-2">
              <input type="radio" className="mt-1" checked={form.sitemapMode === "AUTO" || !form.sitemapMode} onChange={() => setForm({ ...form, sitemapMode: "AUTO" })} />
              <span><span className="font-medium">Automatic</span> — built from your products, categories, blogs, and pages (recommended, updates itself).</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="radio" className="mt-1" checked={form.sitemapMode === "CUSTOM"} onChange={() => setForm({ ...form, sitemapMode: "CUSTOM" })} />
              <span><span className="font-medium">Custom</span> — upload or paste your own sitemap.xml. It's served exactly as-is; nothing is added automatically.</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="radio" className="mt-1" checked={form.sitemapMode === "DISABLED"} onChange={() => setForm({ ...form, sitemapMode: "DISABLED" })} />
              <span><span className="font-medium">Disabled</span> — sitemap.xml returns empty. Use if you don't want search engines to see one.</span>
            </label>
          </div>

          {form.sitemapMode === "CUSTOM" && (
            <div className="pt-2">
              <label className="inline-flex items-center gap-2 text-sm border border-gray-200 rounded-lg px-3 py-2 cursor-pointer mb-2">
                Upload sitemap.xml file
                <input
                  type="file" accept=".xml,text/xml" className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => setForm({ ...form, customSitemapXml: ev.target.result });
                    reader.readAsText(file);
                  }}
                />
              </label>
              <textarea
                placeholder="<?xml version=&quot;1.0&quot;...?>...paste your sitemap.xml content here"
                rows={6}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono"
                value={form.customSitemapXml || ""}
                onChange={(e) => setForm({ ...form, customSitemapXml: e.target.value })}
              />
            </div>
          )}

          <button
            onClick={async () => {
              try {
                await api.patch("/api/admin/settings", { sitemapMode: form.sitemapMode || "AUTO", customSitemapXml: form.customSitemapXml });
                toast.success("Sitemap mode saved");
              } catch (err) {
                toast.error(err.response?.data?.message || "Save failed");
              }
            }}
            className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            Save Sitemap Mode
          </button>
        </div>

        {(form.sitemapMode === "AUTO" || !form.sitemapMode) && (
          <>
            <div className="space-y-2 mb-5">
              {entries.length === 0 && <p className="text-sm text-gray-400">No manual entries yet.</p>}
              {entries.map((e) => (
                <div key={e.id} className="flex items-center justify-between border border-gray-100 rounded-lg px-3 py-2 text-sm">
                  <div>
                    <span className="font-mono">{e.url}</span>
                    {e.label && <span className="text-gray-400 ml-2">— {e.label}</span>}
                    <span className="text-xs text-gray-400 ml-2">(priority {e.priority}, {e.changefreq})</span>
                  </div>
                  <button onClick={() => handleDeleteEntry(e.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddEntry} className="grid grid-cols-2 gap-3 border border-gray-100 rounded-xl p-4">
              <input placeholder="/url-path" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                value={newEntry.url} onChange={(e) => setNewEntry({ ...newEntry, url: e.target.value })} />
              <input placeholder="Label (optional, for your reference)" className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                value={newEntry.label} onChange={(e) => setNewEntry({ ...newEntry, label: e.target.value })} />
              <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={newEntry.priority} onChange={(e) => setNewEntry({ ...newEntry, priority: e.target.value })}>
                <option value="1.0">Priority: Highest (1.0)</option>
                <option value="0.8">Priority: High (0.8)</option>
                <option value="0.5">Priority: Medium (0.5)</option>
                <option value="0.2">Priority: Low (0.2)</option>
              </select>
              <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={newEntry.changefreq} onChange={(e) => setNewEntry({ ...newEntry, changefreq: e.target.value })}>
                <option value="daily">Changes: Daily</option>
                <option value="weekly">Changes: Weekly</option>
                <option value="monthly">Changes: Monthly</option>
              </select>
              <button type="submit" className="col-span-2 flex items-center justify-center gap-1.5 bg-gray-900 text-white text-sm font-semibold py-2 rounded-lg">
                <Plus size={15} /> Add to Sitemap
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
