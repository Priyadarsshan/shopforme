import { notFound } from "next/navigation";
import { serverFetch } from "@/lib/serverApi";
import { imageUrl } from "@/lib/utils";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Image from "next/image";

async function getBlog(slug) {
  return serverFetch(`/api/blogs/${slug}`, { revalidate: 60 });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) return { title: "Post Not Found" };
  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.excerpt,
    alternates: { canonical: `/blog/${blog.slug}` },
    openGraph: { title: blog.title, description: blog.excerpt, images: blog.coverImageUrl ? [imageUrl(blog.coverImageUrl)] : [] },
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    image: blog.coverImageUrl ? [imageUrl(blog.coverImageUrl)] : [],
    datePublished: blog.createdAt,
    author: { "@type": "Person", name: blog.authorName || "MyStore Team" },
  };

  return (
    <div className="container-x py-10 max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: blog.title }]} />

      <h1 className="text-3xl font-bold mb-3">{blog.title}</h1>
      <p className="text-sm text-gray-400 mb-6">
        {blog.authorName || "MyStore Team"} • {new Date(blog.createdAt).toLocaleDateString()}
      </p>

      {blog.coverImageUrl && (
        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-8">
          <Image src={imageUrl(blog.coverImageUrl)} alt={blog.coverImageAlt || blog.title} fill className="object-cover" sizes="768px" priority />
        </div>
      )}

      <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: blog.content || "" }} />
    </div>
  );
}
