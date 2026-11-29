"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle } from "lucide-react";
import api from "@/lib/api";
import { formatPrice } from "@/lib/utils";

const STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default function OrderDetailPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/api/orders/${orderNumber}`).then(({ data }) => setOrder(data.data)).catch(() => {});
  }, [orderNumber]);

  if (!order) return <p className="text-gray-500 text-sm">Loading order...</p>;

  const currentStepIndex = STEPS.indexOf(order.status);

  return (
    <div>
      <h1 className="text-xl font-bold mb-1">Order {order.orderNumber}</h1>
      <p className="text-sm text-gray-500 mb-8">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>

      {!["CANCELLED", "REFUNDED"].includes(order.status) && (
        <div className="flex items-center mb-10">
          {STEPS.map((step, i) => (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${i <= currentStepIndex ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                  <CheckCircle size={16} />
                </div>
                <span className="text-[11px] mt-1.5 text-gray-500">{step}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < currentStepIndex ? "bg-brand-600" : "bg-gray-100"}`} />}
            </div>
          ))}
        </div>
      )}

      <div className="border border-gray-100 rounded-xl divide-y divide-gray-100 mb-8">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between p-4 text-sm">
            <span>{item.name} × {item.quantity}</span>
            <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="max-w-xs ml-auto space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Discount</span><span>-{formatPrice(order.discountAmount)}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>{formatPrice(order.shippingFee)}</span></div>
        <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2"><span>Total</span><span>{formatPrice(order.total)}</span></div>
      </div>
    </div>
  );
}
