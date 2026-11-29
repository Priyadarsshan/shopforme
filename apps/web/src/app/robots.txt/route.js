export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/robots.txt`, { next: { revalidate: 3600 } });
  const text = await res.text();
  return new Response(text, { headers: { "Content-Type": "text/plain" } });
}
