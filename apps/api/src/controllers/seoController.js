import prisma from "../config/prisma.js";
import { asyncHandler, ApiError } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const SITE_URL = process.env.CLIENT_URL || "http://localhost:3000";

export const getSitemap = asyncHandler(async (req, res) => {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "singleton" } });
  const mode = settings?.sitemapMode || "AUTO";

  res.header("Content-Type", "application/xml");

  // Disabled: search engines still get a valid (empty) sitemap rather than a broken response.
  if (mode === "DISABLED") {
    return res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`);
  }

  // Custom: admin has pasted/uploaded their own sitemap.xml — serve it verbatim, no auto-generation.
  if (mode === "CUSTOM" && settings?.customSitemapXml) {
    return res.send(settings.customSitemapXml);
  }

  // Automatic (default): build from products/categories/blogs/pages, skipping anything
  // the admin marked "exclude from sitemap" on that item's own edit form.
  const [products, categories, blogs, pages, manualEntries] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true, excludeFromSitemap: false }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ where: { isActive: true, excludeFromSitemap: false }, select: { slug: true, updatedAt: true } }),
    prisma.blog.findMany({ where: { isPublished: true, excludeFromSitemap: false }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { status: "PUBLISHED", excludeFromSitemap: false }, select: { slug: true, updatedAt: true } }),
    prisma.sitemapEntry.findMany({ where: { isActive: true } }),
  ]);

  const staticUrls = ["", "/products", "/blog", "/about", "/contact"];

  const urlEntry = (loc, lastmod, priority = "0.7") =>
    `<url><loc>${SITE_URL}${loc}</loc><lastmod>${new Date(lastmod).toISOString()}</lastmod><priority>${priority}</priority></url>`;

  let xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  staticUrls.forEach((u) => (xml += urlEntry(u, new Date(), "1.0")));
  products.forEach((p) => (xml += urlEntry(`/products/${p.slug}`, p.updatedAt, "0.8")));
  categories.forEach((c) => (xml += urlEntry(`/categories/${c.slug}`, c.updatedAt, "0.6")));
  blogs.forEach((b) => (xml += urlEntry(`/blog/${b.slug}`, b.updatedAt, "0.6")));
  pages.forEach((p) => {
    if (!staticUrls.includes(`/${p.slug}`)) xml += urlEntry(`/${p.slug}`, p.updatedAt, "0.5");
  });
  manualEntries.forEach((e) => (xml += urlEntry(e.url, e.updatedAt, e.priority)));

  xml += `</urlset>`;

  res.send(xml);
});

export const getRobots = (req, res) => {
  res.header("Content-Type", "text/plain");
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml`);
};

/* ---------------- ADMIN: manual sitemap entries ---------------- */

export const listSitemapEntriesAdmin = asyncHandler(async (req, res) => {
  const entries = await prisma.sitemapEntry.findMany({ orderBy: { createdAt: "desc" } });
  sendSuccess(res, 200, "Sitemap entries fetched.", entries);
});

export const createSitemapEntry = asyncHandler(async (req, res) => {
  const { url, priority, changefreq, label } = req.body;
  if (!url || !url.startsWith("/")) throw new ApiError(400, "URL is required and must start with /");

  const entry = await prisma.sitemapEntry.create({ data: { url, priority, changefreq, label } });
  sendSuccess(res, 201, "Sitemap entry added.", entry);
});

export const updateSitemapEntry = asyncHandler(async (req, res) => {
  const entry = await prisma.sitemapEntry.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Sitemap entry updated.", entry);
});

export const deleteSitemapEntry = asyncHandler(async (req, res) => {
  await prisma.sitemapEntry.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Sitemap entry deleted.");
});
