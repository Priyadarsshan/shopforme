import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";

export default function ProductSection({ title, subtitle, viewAllHref, products = [] }) {
  if (!products.length) return null;

  return (
    <section className="container-x py-12">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm font-semibold text-brand-700 hover:underline shrink-0">
            View all →
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
