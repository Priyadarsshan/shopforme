export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sitemap.xml`, { next: { revalidate: 3600 } });
  const xml = await res.text();
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
