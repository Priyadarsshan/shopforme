"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { DollarSign, ShoppingCart, Users, Package, AlertTriangle, MessageSquare } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/api/admin/dashboard").then(({ data }) => setStats(data.data)).catch(() => {});
  }, []);

  if (!stats) return <p className="text-gray-500 text-sm">Loading dashboard...</p>;

  const cards = [
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue), icon: DollarSign, color: "text-green-600 bg-green-50" },
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, color: "text-blue-600 bg-blue-50" },
    { label: "Pending Orders", value: stats.pendingOrders, icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-purple-600 bg-purple-50" },
    { label: "Total Products", value: stats.totalProducts, icon: Package, color: "text-gray-600 bg-gray-100" },
    { label: "Pending Reviews", value: stats.pendingReviews, icon: MessageSquare, color: "text-pink-600 bg-pink-50" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-10">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="border border-gray-100 rounded-2xl p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-bold">{c.value}</p>
              <p className="text-sm text-gray-500">{c.label}</p>
            </div>
          );
        })}
      </div>

      {stats.lowStockProducts?.length > 0 && (
        <div className="border border-amber-200 bg-amber-50 rounded-xl p-5">
          <p className="font-semibold text-sm text-amber-800 mb-3">⚠ Low Stock Alert</p>
          <ul className="text-sm text-amber-700 space-y-1">
            {stats.lowStockProducts.map((p) => (
              <li key={p.id}>{p.name} — {p.stock} left</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
