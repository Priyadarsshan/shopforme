"use client";

import Link from "next/link";
import Image from "next/image";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { formatPrice, imageUrl } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const user = useAuthStore((s) => s.user);
  const image = product.images?.[0]?.url;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to use your wishlist.");
      return;
    }
    try {
      await api.post("/api/wishlist", { productId: product.id });
      toast.success("Added to wishlist");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to wishlist");
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow overflow-hidden">
      {product.isOnSale && (
        <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-[11px] font-bold px-2 py-1 rounded-full">
          SALE
        </span>
      )}
      <button
        onClick={handleWishlist}
        className="absolute top-3 right-3 z-10 bg-white/90 rounded-full p-1.5 text-gray-500 hover:text-red-500 shadow-sm"
        aria-label="Add to wishlist"
      >
        <Heart size={16} />
      </button>

      <Link href={`/products/${product.slug}`} className="block aspect-square bg-gray-50 relative overflow-hidden">
        <Image
          src={imageUrl(image)}
          alt={product.images?.[0]?.altText || product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      <div className="p-4">
        {product.category?.name && (
          <p className="text-[11px] uppercase tracking-wide text-gray-400 mb-1">{product.category.name}</p>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 hover:text-brand-700">{product.name}</h3>
        </Link>

        {product.avgRating > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span className="text-xs text-gray-500">{product.avgRating.toFixed(1)} ({product.reviewCount})</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
          <button
            onClick={() => addItem(product.id, null, 1)}
            className="bg-brand-600 hover:bg-brand-700 text-white rounded-full p-2 transition-colors"
            aria-label="Add to cart"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
