"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", line1: "", city: "", country: "" });

  const load = () => api.get("/api/users/addresses").then(({ data }) => setAddresses(data.data));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/users/addresses", form);
      toast.success("Address added");
      setForm({ fullName: "", phone: "", line1: "", city: "", country: "" });
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add address");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/api/users/addresses/${id}`);
    toast.success("Address removed");
    load();
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-5">My Addresses</h1>

      <div className="space-y-3 mb-5">
        {addresses.map((a) => (
          <div key={a.id} className="flex justify-between border border-gray-100 rounded-xl p-4">
            <div className="text-sm">
              <p className="font-medium">{a.fullName} — {a.phone} {a.isDefault && <span className="text-xs text-brand-600">(Default)</span>}</p>
              <p className="text-gray-500">{a.line1}, {a.city}, {a.country}</p>
            </div>
            <button onClick={() => handleDelete(a.id)} className="text-gray-400 hover:text-red-500">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {!showForm ? (
        <button onClick={() => setShowForm(true)} className="text-sm font-semibold text-brand-700">+ Add new address</button>
      ) : (
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-3 border border-gray-100 rounded-xl p-4 max-w-lg">
          <input placeholder="Full name" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
            value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input placeholder="Phone" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="City" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
            value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input placeholder="Address line" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
            value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
          <input placeholder="Country" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm col-span-2"
            value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <button type="submit" className="col-span-2 bg-gray-900 text-white text-sm font-semibold py-2 rounded-lg">Save Address</button>
        </form>
      )}
    </div>
  );
}
