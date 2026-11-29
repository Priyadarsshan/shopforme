import { serverFetch, serverFetchFull } from "@/lib/serverApi";
import BannerSlider from "@/components/home/BannerSlider";
import CategoryGrid from "@/components/home/CategoryGrid";
import ProductSection from "@/components/home/ProductSection";
import BrandsSlider from "@/components/home/BrandsSlider";
import ReviewsSection from "@/components/home/ReviewsSection";
import BlogSection from "@/components/home/BlogSection";

export async function generateMetadata() {
  const page = await serverFetch("/api/pages/home");
  return {
    title: page?.metaTitle || "MyStore - Shop the best products online",
    description: page?.metaDescription || "Discover quality products at great prices. Fast shipping, easy returns.",
    alternates: { canonical: "/" },
  };
}

async function getRecentReviews() {
  const featured = await serverFetchFull("/api/products?featured=true&limit=3");
  const productId = featured?.data?.[0]?.id;
  if (!productId) return [];
  const reviews = await serverFetch(`/api/reviews/product/${productId}`);
  return reviews || [];
}

const DEFAULT_ORDER = ["BANNER", "CATEGORIES", "NEW_ARRIVALS", "ON_SALE", "FEATURED", "BRANDS", "REVIEWS", "BLOGS"];

// For sections with a hand-picked selection (config.productIds/categoryIds/etc), fetch exactly
// those items via the `ids` filter. Otherwise fall back to the automatic query for that section.
async function resolveProducts(section, fallbackUrl) {
  const ids = section?.config?.productIds;
  if (ids?.length) return serverFetchFull(`/api/products?ids=${ids.join(",")}`, { revalidate: 30 });
  return serverFetchFull(fallbackUrl, { revalidate: 60 });
}

export default async function HomePage() {
  const homeSections = await serverFetch("/api/home-sections");
  const sectionMap = {};
  (homeSections || []).forEach((s) => (sectionMap[s.type] = s));

  const categoryIds = sectionMap.CATEGORIES?.config?.categoryIds;
  const brandIds = sectionMap.BRANDS?.config?.brandIds;
  const blogIds = sectionMap.BLOGS?.config?.blogIds;

  const [banners, categories, latest, featured, onSale, brands, blogs, reviews, homePage] = await Promise.all([
    serverFetch("/api/banners"),
    categoryIds?.length ? serverFetch(`/api/categories?ids=${categoryIds.join(",")}`, { revalidate: 30 }) : serverFetch("/api/categories"),
    resolveProducts(sectionMap.NEW_ARRIVALS, "/api/products?sort=newest&limit=8"),
    resolveProducts(sectionMap.FEATURED, "/api/products?featured=true&limit=8"),
    resolveProducts(sectionMap.ON_SALE, "/api/products?onSale=true&limit=8"),
    brandIds?.length ? serverFetch(`/api/brands?ids=${brandIds.join(",")}`, { revalidate: 30 }) : serverFetch("/api/brands"),
    blogIds?.length ? serverFetchFull(`/api/blogs?ids=${blogIds.join(",")}`, { revalidate: 30 }) : serverFetchFull("/api/blogs?limit=3"),
    getRecentReviews(),
    serverFetch("/api/pages/home"),
  ]);

  const order = (homeSections && homeSections.length)
    ? [...homeSections].sort((a, b) => a.sortOrder - b.sortOrder).map((s) => s.type)
    : DEFAULT_ORDER;

  const isActive = (type) => sectionMap[type]?.isActive !== false;

  const renderers = {
    BANNER: () => <div className="container-x pt-6" key="BANNER"><BannerSlider banners={banners || []} /></div>,
    CATEGORIES: () => <CategoryGrid key="CATEGORIES" categories={categories || []} />,
    NEW_ARRIVALS: () => (
      <ProductSection
        key="NEW_ARRIVALS"
        title={sectionMap.NEW_ARRIVALS?.title || "New Arrivals"}
        subtitle={sectionMap.NEW_ARRIVALS?.subtitle || "Fresh off the shelf"}
        viewAllHref="/products?sort=newest"
        products={latest?.data || []}
      />
    ),
    ON_SALE: () => (
      <div className="bg-gray-50" key="ON_SALE">
        <ProductSection
          title={sectionMap.ON_SALE?.title || "On Sale"}
          subtitle={sectionMap.ON_SALE?.subtitle || "Grab these deals before they're gone"}
          viewAllHref="/products?onSale=true"
          products={onSale?.data || []}
        />
      </div>
    ),
    FEATURED: () => (
      <ProductSection
        key="FEATURED"
        title={sectionMap.FEATURED?.title || "Featured Products"}
        subtitle={sectionMap.FEATURED?.subtitle || "Hand-picked for you"}
        viewAllHref="/products?featured=true"
        products={featured?.data || []}
      />
    ),
    BRANDS: () => <BrandsSlider key="BRANDS" brands={brands || []} />,
    REVIEWS: () => <ReviewsSection key="REVIEWS" reviews={reviews || []} />,
    BLOGS: () => <BlogSection key="BLOGS" blogs={blogs?.data || []} />,
  };

  return (
    <div className="animate-fadeIn">
      {homePage?.content && (
        <div className="container-x py-8 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: homePage.content }} />
      )}
      {order.filter(isActive).map((type) => renderers[type]?.())}
    </div>
  );
}
