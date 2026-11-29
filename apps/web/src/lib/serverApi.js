const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Server-side fetch — used inside Server Components / generateMetadata for SEO.
// revalidate: ISR seconds (60s default so admin edits show up quickly without full rebuilds).
export async function serverFetch(path, { revalidate = 60, ...opts } = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, ...opts });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

export async function serverFetchFull(path, { revalidate = 60, ...opts } = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, ...opts });
    if (!res.ok) return null;
    return await res.json(); // includes { data, meta }
  } catch {
    return null;
  }
}
