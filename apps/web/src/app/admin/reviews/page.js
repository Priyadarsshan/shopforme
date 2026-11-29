"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, Star } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("");

  const load = () => api.get("/api/reviews/admin/all", { params: filter !== "" ? { approved: filter } : {} }).then(({ data }) => setReviews(data.data));
  useEffect(() => { load(); }, [filter]);

  const handleApprove = async (id) => {
    await api.patch(`/api/reviews/admin/${id}/approve`);
    toast.success("Review approved");
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this review?")) return;
    await api.delete(`/api/reviews/admin/${id}`);
    toast.success("Review deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reviews</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-gray-200 rounded-lg text-sm px-3 py-2">
          <option value="">All Reviews</option>
          <option value="false">Pending Approval</option>
          <option value="true">Approved</option>
        </select>
      </div>

      <div className="space-y-3">
        {reviews.length === 0 && <p className="text-gray-500 text-sm">No reviews found.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="border border-gray-100 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex gap-0.5 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                  ))}
                </div>
                <p className="font-medium text-sm">{r.title}</p>
                <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                <p className="text-xs text-gray-400 mt-2">{r.user?.name} on <span className="font-medium">{r.product?.name}</span> {r.isApproved && <span className="text-green-600 ml-1">• Approved</span>}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {!r.isApproved && (
                  <button onClick={() => handleApprove(r.id)} className="text-green-500 hover:text-green-700"><Check size={16} /></button>
                )}
                <button onClick={() => handleDelete(r.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
