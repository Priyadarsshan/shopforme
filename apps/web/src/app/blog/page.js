import { serverFetchFull, serverFetch } from "@/lib/serverApi";
import { imageUrl } from "@/lib/utils";

export async function generateMetadata() {
  const page = await serverFetch("/api/pages/blog");
  return {
    title: page?.metaTitle || "Blog",
    description: page?.metaDescription || "Tips, guides, and news from our store.",
    alternates: { canonical: "/blog" },
  };
}

export default async function BlogListPage() {
  const res = await serverFetchFull("/api/blogs?limit=30");
  const blogs = res?.data || [];

  return (
    <div className="container-x py-14">
      <h1 className="text-3xl font-bold mb-10">Our Blog</h1>
      {blogs.length === 0 ? (
        <p className="text-gray-500">No blog posts published yet.</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {blogs.map((b) => <BlogCard key={b.id} blog={b} />)}
        </div>
      )}
    </div>
  );
}

function BlogCard({ blog }) {
  return (
    <a href={`/blog/${blog.slug}`} className="group block">
      <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-gray-100 mb-3">
        {blog.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(blog.coverImageUrl)} alt={blog.coverImageAlt || blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        )}
      </div>
      <h3 className="font-semibold group-hover:text-brand-700 line-clamp-2">{blog.title}</h3>
      {blog.excerpt && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{blog.excerpt}</p>}
    </a>
  );
}
