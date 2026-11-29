"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, hasHydrated } = useAuthStore();
  const { items, fetchCart, subtotal } = useCartStore();
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [couponCode, setCouponCode] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: "", phone: "", line1: "", city: "", country: "" });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) { router.push("/login?redirect=/checkout"); return; }
    fetchCart();
    api.get("/api/users/addresses").then(({ data }) => {
      setAddresses(data.data);
      const def = data.data.find((a) => a.isDefault) || data.data[0];
      if (def) setAddressId(def.id);
    }).catch(() => {});
  }, [hasHydrated, user, router, fetchCart]);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!hasHydrated || !user) return <div className="container-x py-24 text-center text-gray-400 text-sm">Loading...</div>;

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/api/users/addresses", { ...newAddress, isDefault: addresses.length === 0 });
      setAddresses([...addresses, data.data]);
      setAddressId(data.data.id);
      setShowAddressForm(false);
      toast.success("Address added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add address");
    }
  };

  const handlePlaceOrder = async () => {
    if (!addressId) return toast.error("Please select or add a shipping address.");
    setPlacing(true);
    try {
      const { data } = await api.post("/api/orders/checkout", {
        addressId, paymentMethod, couponCode: couponCode || undefined,
      });
      toast.success("Order placed successfully!");
      router.push(`/account/orders/${data.data.order.orderNumber}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Checkout failed.");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return <div className="container-x py-24 text-center text-gray-500">Your cart is empty.</div>;
  }

  return (
    <div className="container-x py-10 max-w-4xl">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="space-y-8">
        <section>
          <h2 className="font-semibold mb-3">Shipping Address</h2>
          <div className="space-y-2">
            {addresses.map((a) => (
              <label key={a.id} className={`flex gap-3 border rounded-xl p-4 cursor-pointer ${addressId === a.id ? "border-brand-600 bg-brand-50" : "border-gray-200"}`}>
                <input type="radio" name="address" checked={addressId === a.id} onChange={() => setAddressId(a.id)} className="mt-1" />
                <div className="text-sm">
                  <p className="font-medium">{a.fullName} — {a.phone}</p>
                  <p className="text-gray-500">{a.line1}, {a.city}, {a.country}</p>
                </div>
              </label>
            ))}
          </div>

          {!showAddressForm ? (
            <button onClick={() => setShowAddressForm(true)} className="mt-3 text-sm font-semibold text-brand-700">
              + Add new address
            </button>
          ) : (
            <form onSubmit={handleAddAddress} className="mt-4 grid grid-cols-2 gap-3 border border-gray-100 rounded-xl p-4">
              <input placeholder="Full name" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
              <input placeholder="Phone" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
              <input placeholder="City" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
              <input placeholder="Address line" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} />
              <input placeholder="Country" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
                onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} />
              <button type="submit" className="col-span-2 bg-gray-900 text-white text-sm font-semibold py-2 rounded-lg">Save Address</button>
            </form>
          )}
        </section>

        <section>
          <h2 className="font-semibold mb-3">Payment Method</h2>
          <div className="flex gap-3">
            <label className={`flex-1 border rounded-xl p-4 text-sm cursor-pointer ${paymentMethod === "COD" ? "border-brand-600 bg-brand-50" : "border-gray-200"}`}>
              <input type="radio" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="mr-2" />
              Cash on Delivery
            </label>
            <label className={`flex-1 border rounded-xl p-4 text-sm cursor-pointer ${paymentMethod === "STRIPE" ? "border-brand-600 bg-brand-50" : "border-gray-200"}`}>
              <input type="radio" checked={paymentMethod === "STRIPE"} onChange={() => setPaymentMethod("STRIPE")} className="mr-2" />
              Card (Stripe)
            </label>
          </div>
        </section>

        <section>
          <h2 className="font-semibold mb-3">Coupon Code</h2>
          <input placeholder="Enter coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
        </section>

        <section className="border-t border-gray-100 pt-6">
          <div className="flex justify-between font-bold text-lg mb-6">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button disabled={placing} onClick={handlePlaceOrder} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3.5 rounded-xl">
            {placing ? "Placing order..." : "Place Order"}
          </button>
        </section>
      </div>
    </div>
  );
}
