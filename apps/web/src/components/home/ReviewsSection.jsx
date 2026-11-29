import { Star } from "lucide-react";

export default function ReviewsSection({ reviews = [] }) {
  if (!reviews.length) return null;

  return (
    <section className="container-x py-12">
      <h2 className="text-2xl font-bold mb-6">What Our Customers Say</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.slice(0, 3).map((r) => (
          <div key={r.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
              ))}
            </div>
            {r.title && <p className="font-semibold text-sm mb-1">{r.title}</p>}
            <p className="text-sm text-gray-600 line-clamp-2">{r.comment}</p>
            <p className="text-xs text-gray-400 mt-3">— {r.user?.name || "Verified Buyer"}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
