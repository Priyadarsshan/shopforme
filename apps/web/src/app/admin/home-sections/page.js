"use client";

import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, ChevronDown, Check } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import ItemPicker from "@/components/admin/ItemPicker";

const TYPE_LABELS = {
  BANNER: "Hero Banner Slider",
  CATEGORIES: "Category Grid",
  NEW_ARRIVALS: "New Arrivals",
  ON_SALE: "On Sale Products",
  FEATURED: "Featured Products",
  BRANDS: "Brands Slider",
  REVIEWS: "Customer Reviews",
  BLOGS: "Blog Posts",
};

// Which config key + data source each section type's item picker uses.
const PICKER_CONFIG = {
  CATEGORIES: { key: "categoryIds", fetchUrl: "/api/categories", displayField: "name" },
  NEW_ARRIVALS: { key: "productIds", fetchUrl: "/api/products?limit=100", displayField: "name" },
  ON_SALE: { key: "productIds", fetchUrl: "/api/products?limit=100", displayField: "name" },
  FEATURED: { key: "productIds", fetchUrl: "/api/products?limit=100", displayField: "name" },
  BRANDS: { key: "brandIds", fetchUrl: "/api/brands", displayField: "name" },
  BLOGS: { key: "blogIds", fetchUrl: "/api/blogs?limit=50", displayField: "title" },
};

export default function AdminHomeSectionsPage() {
  const [sections, setSections] = useState([]);
  const [drafts, setDrafts] = useState({}); // local unsaved edits, keyed by section id
  const [expanded, setExpanded] = useState(null); // which section's picker is open

  const load = () => api.get("/api/admin/home-sections").then(({ data }) => {
    const sorted = data.data.sort((a, b) => a.sortOrder - b.sortOrder);
    setSections(sorted);
    const initialDrafts = {};
    sorted.forEach((s) => (initialDrafts[s.id] = { title: s.title || "", subtitle: s.subtitle || "", config: s.config || {} }));
    setDrafts(initialDrafts);
  });
  useEffect(() => { load(); }, []);

  const updateDraft = (id, changes) => setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...changes } }));

  const handleToggleActive = async (section) => {
    await api.patch(`/api/admin/home-sections/${section.id}`, { isActive: !section.isActive });
    load();
  };

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const reordered = [...sections];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    reordered.forEach((s, i) => (s.sortOrder = i));
    setSections(reordered);
    await Promise.all(reordered.map((s) => api.patch(`/api/admin/home-sections/${s.id}`, { sortOrder: s.sortOrder })));
  };

  const handleSave = async (section) => {
    const draft = drafts[section.id];
    await api.patch(`/api/admin/home-sections/${section.id}`, { title: draft.title, subtitle: draft.subtitle, config: draft.config });
    toast.success("Section saved");
    load();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">Home Page Sections</h1>
      <p className="text-sm text-gray-500 mb-6">Control order, titles, visibility — and optionally hand-pick exactly which items show in each section.</p>

      <div className="space-y-3">
        {sections.map((s, i) => {
          const draft = drafts[s.id] || { title: "", subtitle: "", config: {} };
          const picker = PICKER_CONFIG[s.type];
          const isOpen = expanded === s.id;

          return (
            <div key={s.id} className={`border rounded-xl p-4 ${s.isActive ? "border-gray-100" : "border-gray-100 bg-gray-50 opacity-70"}`}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-sm">{TYPE_LABELS[s.type] || s.type}</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30"><ArrowUp size={15} /></button>
                  <button onClick={() => move(i, 1)} disabled={i === sections.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30"><ArrowDown size={15} /></button>
                  <button onClick={() => handleToggleActive(s)} className={s.isActive ? "text-green-600" : "text-gray-400"}>
                    {s.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>

              {picker && (
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <input
                    placeholder="Section title" value={draft.title}
                    onChange={(e) => updateDraft(s.id, { title: e.target.value })}
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                  />
                  <input
                    placeholder="Subtitle (optional)" value={draft.subtitle}
                    onChange={(e) => updateDraft(s.id, { subtitle: e.target.value })}
                    className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>
              )}

              {picker && (
                <div className="mb-3">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : s.id)}
                    className="flex items-center gap-1.5 text-sm text-gray-600 font-medium"
                  >
                    <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    Choose specific items {draft.config?.[picker.key]?.length ? `(${draft.config[picker.key].length} selected)` : "(optional)"}
                  </button>
                  {isOpen && (
                    <div className="mt-2">
                      <ItemPicker
                        fetchUrl={picker.fetchUrl}
                        displayField={picker.displayField}
                        selectedIds={draft.config?.[picker.key] || []}
                        onChange={(ids) => updateDraft(s.id, { config: { ...draft.config, [picker.key]: ids } })}
                      />
                    </div>
                  )}
                </div>
              )}

              {picker && (
                <button
                  onClick={() => handleSave(s)}
                  className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                >
                  <Check size={13} /> Save Section
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
