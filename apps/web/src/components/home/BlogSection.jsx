import Link from "next/link";
import Image from "next/image";
import { imageUrl } from "@/lib/utils";

export default function BlogSection({ blogs = [] }) {
  if (!blogs.length) return null;

  return (
    <section className="container-x py-12">
      <div className="flex items-end justify-between mb-6">
        <h2 className="text-2xl font-bold">From the Blog</h2>
        <Link href="/blog" className="text-sm font-semibold text-brand-700 hover:underline">View all →</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {blogs.slice(0, 3).map((b) => (
          <Link key={b.id} href={`/blog/${b.slug}`} className="group">
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-gray-100 mb-3">
              <Image
                src={imageUrl(b.coverImageUrl)}
                alt={b.coverImageAlt || b.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform"
              />
            </div>
            <h3 className="font-semibold text-gray-800 group-hover:text-brand-700 line-clamp-2">{b.title}</h3>
            {b.excerpt && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{b.excerpt}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
