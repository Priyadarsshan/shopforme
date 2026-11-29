"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");

  const load = () => api.get("/api/orders/admin/all", { params: filter ? { status: filter } : {} }).then(({ data }) => setOrders(data.data));
  useEffect(() => { load(); }, [filter]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/api/orders/admin/${id}/status`, { status });
      toast.success("Order status updated");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-gray-200 rounded-lg text-sm px-3 py-2">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3 font-medium">{o.orderNumber}</td>
                <td className="p-3 text-gray-500">{o.user?.name}<br /><span className="text-xs">{o.user?.email}</span></td>
                <td className="p-3">{formatPrice(o.total)}</td>
                <td className="p-3 text-gray-500">{o.paymentMethod} • {o.paymentStatus}</td>
                <td className="p-3">
                  <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)} className="border border-gray-200 rounded-lg text-xs px-2 py-1.5">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
