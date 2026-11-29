"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

const emptyForm = { code: "", discountType: "PERCENTAGE", discountValue: "", minOrderValue: "", usageLimit: "", expiresAt: "", isActive: true };

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => api.get("/api/coupons").then(({ data }) => setCoupons(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        expiresAt: form.expiresAt || undefined,
      };
      await api.post("/api/coupons", payload);
      toast.success("Coupon created");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleToggleActive = async (c) => {
    await api.patch(`/api/coupons/${c.id}`, { isActive: !c.isActive });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    await api.delete(`/api/coupons/${id}`);
    toast.success("Coupon deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add Coupon
        </button>
      </div>

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr><th className="p-3">Code</th><th className="p-3">Discount</th><th className="p-3">Min Order</th><th className="p-3">Used</th><th className="p-3">Status</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono font-medium">{c.code}</td>
                <td className="p-3">{c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : formatPrice(c.discountValue)}</td>
                <td className="p-3">{c.minOrderValue ? formatPrice(c.minOrderValue) : "—"}</td>
                <td className="p-3">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                <td className="p-3">
                  <button onClick={() => handleToggleActive(c)} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="p-3"><button onClick={() => handleDelete(c.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">New Coupon</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Code (e.g. SAVE10)" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm uppercase"
                value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                  <option value="PERCENTAGE">Percentage %</option>
                  <option value="FIXED">Fixed Amount</option>
                </select>
                <input placeholder="Value" type="number" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                  value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
              </div>
              <input placeholder="Minimum order value (optional)" type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} />
              <input placeholder="Usage limit (optional)" type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Expires (optional)</label>
                <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                  value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">Create Coupon</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
