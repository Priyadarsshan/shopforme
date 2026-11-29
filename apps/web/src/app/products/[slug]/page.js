import { notFound } from "next/navigation";
import { serverFetch } from "@/lib/serverApi";
import ProductGallery from "@/components/product/ProductGallery";
import AddToCartBox from "@/components/product/AddToCartBox";
import ProductReviews from "@/components/product/ProductReviews";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { formatPrice } from "@/lib/utils";
import { Star } from "lucide-react";

async function getProduct(slug) {
  return serverFetch(`/api/products/${slug}`, { revalidate: 30 });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.metaTitle || product.name,
    description: product.metaDescription || product.shortDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.metaTitle || product.name,
      description: product.metaDescription || product.shortDescription,
      images: product.images?.[0]?.url ? [`${process.env.NEXT_PUBLIC_API_URL}${product.images[0].url}`] : [],
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku,
    image: product.images?.map((i) => `${process.env.NEXT_PUBLIC_API_URL}${i.url}`),
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: product.avgRating, reviewCount: product.reviewCount },
    }),
  };

  return (
    <div className="container-x py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          ...(product.category ? [{ label: product.category.name, href: `/products?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="grid md:grid-cols-2 gap-12">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          {product.brand && <p className="text-sm text-gray-500 mb-1">{product.brand.name}</p>}
          <h1 className="text-2xl md:text-3xl font-bold mb-3">{product.name}</h1>

          {product.reviewCount > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={15} className={i < Math.round(product.avgRating) ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{product.avgRating.toFixed(1)} ({product.reviewCount} reviews)</span>
            </div>
          )}

          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>

          {product.shortDescription && <p className="text-gray-600 mb-6 leading-relaxed">{product.shortDescription}</p>}

          <AddToCartBox product={product} />

          {product.description && (
            <div className="mt-10 pt-8 border-t border-gray-100">
              <h2 className="font-semibold mb-3">Description</h2>
              <div className="prose prose-sm max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: product.description }} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-16 pt-10 border-t border-gray-100">
        <ProductReviews productId={product.id} reviews={product.reviews || []} />
      </div>
    </div>
  );
}
