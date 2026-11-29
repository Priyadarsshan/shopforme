"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ProductFilters({ categories = [], brands = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const activeCategory = searchParams.get("category");
  const activeBrand = searchParams.get("brand");

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-8">
      <div>
        <h3 className="font-semibold text-sm mb-3">Category</h3>
        <ul className="space-y-1.5">
          <li>
            <button onClick={() => updateParam("category", null)} className={`text-sm ${!activeCategory ? "text-brand-700 font-semibold" : "text-gray-600"}`}>
              All Categories
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => updateParam("category", c.slug)}
                className={`text-sm ${activeCategory === c.slug ? "text-brand-700 font-semibold" : "text-gray-600 hover:text-gray-900"}`}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {brands.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm mb-3">Brand</h3>
          <ul className="space-y-1.5">
            <li>
              <button onClick={() => updateParam("brand", null)} className={`text-sm ${!activeBrand ? "text-brand-700 font-semibold" : "text-gray-600"}`}>
                All Brands
              </button>
            </li>
            {brands.map((b) => (
              <li key={b.id}>
                <button
                  onClick={() => updateParam("brand", b.slug)}
                  className={`text-sm ${activeBrand === b.slug ? "text-brand-700 font-semibold" : "text-gray-600 hover:text-gray-900"}`}
                >
                  {b.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-sm mb-3">Price Range</h3>
        <div className="flex items-center gap-2">
          <input
            type="number" placeholder="Min" value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number" placeholder="Max" value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm"
          />
        </div>
        <button
          onClick={() => {
            updateParam("minPrice", minPrice);
            updateParam("maxPrice", maxPrice);
          }}
          className="mt-2 w-full bg-gray-900 text-white text-sm py-1.5 rounded-lg hover:bg-gray-800"
        >
          Apply
        </button>
      </div>
    </aside>
  );
}
