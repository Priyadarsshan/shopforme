"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function Pagination({ page, totalPages }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const goTo = (p) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", p);
    router.push(`/products?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button disabled={page <= 1} onClick={() => goTo(page - 1)} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 disabled:opacity-40">
        Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => goTo(p)}
          className={`w-9 h-9 text-sm rounded-lg ${p === page ? "bg-brand-600 text-white" : "border border-gray-200 hover:bg-gray-50"}`}
        >
          {p}
        </button>
      ))}
      <button disabled={page >= totalPages} onClick={() => goTo(page + 1)} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 disabled:opacity-40">
        Next
      </button>
    </div>
  );
}
