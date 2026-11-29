"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { formatPrice, imageUrl } from "@/lib/utils";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) return router.push("/login?redirect=/wishlist");
    api.get("/api/wishlist").then(({ data }) => setItems(data.data)).finally(() => setLoading(false));
  }, [user, hasHydrated, router]);

  const handleRemove = async (productId) => {
    await api.delete(`/api/wishlist/${productId}`);
    setItems(items.filter((i) => i.productId !== productId));
    toast.success("Removed from wishlist");
  };

  if (loading) return <div className="container-x py-16 text-gray-500">Loading...</div>;

  return (
    <div className="container-x py-10">
      <h1 className="text-2xl font-bold mb-8">My Wishlist</h1>
      {items.length === 0 ? (
        <p className="text-gray-500">Your wishlist is empty.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {items.map((item) => (
            <div key={item.id} className="border border-gray-100 rounded-xl overflow-hidden">
              <Link href={`/products/${item.product.slug}`} className="relative aspect-square block bg-gray-50">
                <Image src={imageUrl(item.product.images?.[0]?.url)} alt={item.product.name} fill sizes="200px" className="object-cover" />
              </Link>
              <div className="p-3">
                <p className="text-sm font-medium line-clamp-2">{item.product.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-sm">{formatPrice(item.product.price)}</span>
                  <button onClick={() => handleRemove(item.productId)} className="text-gray-400 hover:text-red-500">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
