"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { formatPrice, imageUrl } from "@/lib/utils";

export default function CartPage() {
  const { items, fetchCart, updateItem, removeItem, isLoading } = useCartStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!isLoading && items.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
        <h1 className="text-xl font-bold mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-6">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/products" className="inline-block bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId || "base"}`} className="flex gap-4 border border-gray-100 rounded-xl p-4">
              <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                <Image src={imageUrl(item.image)} alt={item.name} fill sizes="96px" className="object-cover" />
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.slug}`} className="font-medium text-sm hover:text-brand-700 line-clamp-2">
                  {item.name}
                </Link>
                <p className="text-sm text-gray-500 mt-1">{formatPrice(item.price)}</p>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg">
                    <button
                      onClick={() => updateItem(item.productId, item.variantId, item.quantity - 1)}
                      className="p-2 text-gray-500 hover:text-gray-800"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-7 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateItem(item.productId, item.variantId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="p-2 text-gray-500 hover:text-gray-800 disabled:opacity-30"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <button onClick={() => removeItem(item.productId, item.variantId)} className="text-gray-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="text-right font-semibold text-sm shrink-0">{formatPrice(item.price * item.quantity)}</div>
            </div>
          ))}
        </div>

        <div className="border border-gray-100 rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm mb-4">
            <span className="text-gray-500">Shipping</span>
            <span className="font-medium">{subtotal > 5000 ? "Free" : formatPrice(200)}</span>
          </div>
          <div className="border-t border-gray-100 pt-4 flex justify-between font-bold mb-6">
            <span>Total</span>
            <span>{formatPrice(subtotal + (subtotal > 5000 ? 0 : 200))}</span>
          </div>

          {user ? (
            <Link href="/checkout" className="block text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl">
              Proceed to Checkout
            </Link>
          ) : (
            <Link href="/login?redirect=/checkout" className="block text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl">
              Log In to Checkout
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
