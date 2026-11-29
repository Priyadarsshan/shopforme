"use client";

import { useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function AddToCartBox({ product }) {
  const [variantId, setVariantId] = useState(product.variants?.[0]?.id || null);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  const selectedVariant = product.variants?.find((v) => v.id === variantId);
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const variantGroups = groupVariants(product.variants);

  const handleAddToCart = () => addItem(product.id, variantId, quantity);

  const handleWishlist = async () => {
    try {
      await api.post("/api/wishlist", { productId: product.id });
      toast.success("Added to wishlist");
    } catch (err) {
      toast.error(err.response?.data?.message || "Please log in to use wishlist");
    }
  };

  return (
    <div className="space-y-5">
      {Object.entries(variantGroups).map(([name, options]) => (
        <div key={name}>
          <p className="text-sm font-semibold mb-2">{name}</p>
          <div className="flex flex-wrap gap-2">
            {options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setVariantId(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg border text-sm ${
                  variantId === opt.id ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200 text-gray-600 hover:border-gray-400"
                }`}
              >
                {opt.value}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="flex items-center gap-4">
        <div className="flex items-center border border-gray-200 rounded-lg">
          <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-2.5 text-gray-500 hover:text-gray-800">
            <Minus size={14} />
          </button>
          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
          <button onClick={() => setQuantity((q) => Math.min(stock, q + 1))} className="p-2.5 text-gray-500 hover:text-gray-800">
            <Plus size={14} />
          </button>
        </div>
        <span className="text-sm text-gray-500">{stock > 0 ? `${stock} in stock` : "Out of stock"}</span>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleAddToCart}
          disabled={stock <= 0}
          className="flex-1 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
        <button onClick={handleWishlist} className="border border-gray-200 rounded-xl px-4 hover:border-red-300 hover:text-red-500 transition-colors">
          <Heart size={18} />
        </button>
      </div>
    </div>
  );
}

function groupVariants(variants = []) {
  return variants.reduce((groups, v) => {
    if (!groups[v.name]) groups[v.name] = [];
    groups[v.name].push(v);
    return groups;
  }, {});
}
