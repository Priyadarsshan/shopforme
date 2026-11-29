"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";

export default function ProductReviews({ productId, reviews = [] }) {
  const { user } = useAuthStore();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/api/reviews", { productId, rating, title, comment });
      toast.success("Review submitted! It will appear after approval.");
      setTitle("");
      setComment("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <div>
        <h3 className="font-semibold mb-4">Customer Reviews ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500">No reviews yet. Be the first to review this product.</p>
        ) : (
          <div className="space-y-5">
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-gray-100 pb-5">
                <div className="flex gap-0.5 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                  ))}
                </div>
                {r.title && <p className="font-medium text-sm">{r.title}</p>}
                <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                <p className="text-xs text-gray-400 mt-2">{r.user?.name || "Verified Buyer"}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {user && (
        <div>
          <h3 className="font-semibold mb-4">Write a Review</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button type="button" key={i} onClick={() => setRating(i + 1)}>
                  <Star size={20} className={i < rating ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                </button>
              ))}
            </div>
            <input
              type="text" placeholder="Review title" value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Share your experience..." value={comment} onChange={(e) => setComment(e.target.value)}
              rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            />
            <button disabled={submitting} type="submit" className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg">
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
            <p className="text-xs text-gray-400">Note: you can only review products from a delivered order.</p>
          </form>
        </div>
      )}
    </div>
  );
}
