"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import api from "@/lib/api";

// fetchUrl should return an array under data.data (e.g. "/api/products?limit=100")
export default function ItemPicker({ fetchUrl, selectedIds = [], onChange, displayField = "name" }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get(fetchUrl).then(({ data }) => setItems(data.data || []));
  }, [fetchUrl]);

  const toggle = (id) => {
    if (selectedIds.includes(id)) onChange(selectedIds.filter((x) => x !== id));
    else onChange([...selectedIds, id]);
  };

  const filtered = items.filter((i) => i[displayField]?.toLowerCase().includes(search.toLowerCase()));
  const selectedItems = selectedIds.map((id) => items.find((i) => i.id === id)).filter(Boolean);

  return (
    <div className="border border-gray-200 rounded-lg p-3">
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {selectedItems.map((item) => (
            <span key={item.id} className="flex items-center gap-1 bg-brand-50 text-brand-700 text-xs font-medium px-2 py-1 rounded-full">
              {item[displayField]}
              <button type="button" onClick={() => toggle(item.id)}><X size={12} /></button>
            </span>
          ))}
        </div>
      )}

      <div className="relative mb-2">
        <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input
          placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-sm"
        />
      </div>

      <div className="max-h-40 overflow-y-auto space-y-1">
        {filtered.map((item) => (
          <label key={item.id} className="flex items-center gap-2 text-sm px-1.5 py-1 rounded hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggle(item.id)} />
            {item[displayField]}
          </label>
        ))}
        {filtered.length === 0 && <p className="text-xs text-gray-400 px-1.5">No results.</p>}
      </div>

      <p className="text-xs text-gray-400 mt-2">
        {selectedIds.length > 0 ? `${selectedIds.length} selected — shown in the order picked.` : "None selected — the automatic default will be used."}
      </p>
    </div>
  );
}
