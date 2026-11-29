import { serverFetch, serverFetchFull } from "@/lib/serverApi";
import ProductCard from "@/components/product/ProductCard";
import ProductFilters from "@/components/product/ProductFilters";
import SortDropdown from "@/components/product/SortDropdown";
import Pagination from "@/components/product/Pagination";

export async function generateMetadata() {
  const page = await serverFetch("/api/pages/shop");
  return {
    title: page?.metaTitle || "Shop All Products",
    description: page?.metaDescription || "Browse our full catalog of quality products at great prices.",
    alternates: { canonical: "/products" },
  };
}

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  Object.entries(sp || {}).forEach(([k, v]) => v && query.set(k, v));

  const [productsRes, categories, brands] = await Promise.all([
    serverFetchFull(`/api/products?${query.toString()}`, { revalidate: 30 }),
    serverFetch("/api/categories"),
    serverFetch("/api/brands"),
  ]);

  const products = productsRes?.data || [];
  const meta = productsRes?.meta || { page: 1, totalPages: 1 };

  return (
    <div className="container-x py-10">
      <h1 className="text-2xl font-bold mb-1">
        {sp?.search ? `Search results for "${sp.search}"` : "All Products"}
      </h1>
      <p className="text-sm text-gray-500 mb-8">{meta.total || 0} products found</p>

      <div className="flex flex-col lg:flex-row gap-10">
        <ProductFilters categories={categories || []} brands={brands || []} />

        <div className="flex-1">
          <div className="flex justify-end mb-5">
            <SortDropdown />
          </div>

          {products.length === 0 ? (
            <p className="text-gray-500 py-20 text-center">No products match your filters.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <Pagination page={meta.page} totalPages={meta.totalPages} />
        </div>
      </div>
    </div>
  );
}
