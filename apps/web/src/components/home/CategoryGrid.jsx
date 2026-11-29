import Link from "next/link";
import Image from "next/image";
import { imageUrl } from "@/lib/utils";

export default function CategoryGrid({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="container-x py-12">
      <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        {categories.map((cat) => (
          <Link key={cat.id} href={`/products?category=${cat.slug}`} className="group text-center">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 mb-2">
              <Image
                src={imageUrl(cat.imageUrl)}
                alt={cat.imageAlt || cat.name}
                fill
                sizes="150px"
                className="object-cover group-hover:scale-105 transition-transform"
              />
            </div>
            <p className="text-sm font-medium text-gray-700 group-hover:text-brand-700">{cat.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
