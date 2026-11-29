"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";

const STATUS_COLORS = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  REFUNDED: "bg-gray-100 text-gray-700",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/orders").then(({ data }) => setOrders(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500 text-sm">Loading orders...</p>;
  if (orders.length === 0) return <p className="text-gray-500 text-sm">You haven&apos;t placed any orders yet.</p>;

  return (
    <div>
      <h1 className="text-xl font-bold mb-5">My Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/account/orders/${o.orderNumber}`} className="block border border-gray-100 rounded-xl p-4 hover:border-gray-300">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm">{o.orderNumber}</span>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[o.status]}`}>{o.status}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>{o.items.length} item(s) • {new Date(o.createdAt).toLocaleDateString()}</span>
              <span className="font-semibold text-gray-800">{formatPrice(o.total)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
