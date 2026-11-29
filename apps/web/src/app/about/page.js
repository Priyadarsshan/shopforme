import { serverFetch } from "@/lib/serverApi";

export async function generateMetadata() {
  const page = await serverFetch("/api/pages/about");
  return {
    title: page?.metaTitle || "About Us",
    description: page?.metaDescription || "Learn more about our store.",
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const page = await serverFetch("/api/pages/about");

  return (
    <div className="container-x py-14 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">{page?.title || "About Us"}</h1>
      {page?.content ? (
        <div className="prose max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: page.content }} />
      ) : (
        <p className="text-gray-500">This page hasn&apos;t been set up in the admin panel yet.</p>
      )}
    </div>
  );
}
