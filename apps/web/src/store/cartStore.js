import { create } from "zustand";
import api from "@/lib/api";
import toast from "react-hot-toast";

export const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get("/api/cart");
      set({ items: data.data.items, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (productId, variantId, quantity = 1) => {
    try {
      const { data } = await api.post("/api/cart/items", { productId, variantId, quantity });
      set({ items: data.data.items });
      toast.success("Added to cart");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to cart");
    }
  },

  updateItem: async (productId, variantId, quantity) => {
    try {
      const { data } = await api.patch(`/api/cart/items/${productId}`, { variantId, quantity });
      set({ items: data.data.items });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update cart");
    }
  },

  removeItem: async (productId, variantId) => {
    try {
      const { data } = await api.delete(`/api/cart/items/${productId}`, { params: { variantId } });
      set({ items: data.data.items });
      toast.success("Removed from cart");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove item");
    }
  },

  clearCart: async () => {
    await api.delete("/api/cart");
    set({ items: [] });
  },

  get totalItems() {
    return get().items.reduce((sum, i) => sum + i.quantity, 0);
  },
  get subtotal() {
    return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  },
}));
