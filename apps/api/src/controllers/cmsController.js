import prisma from "../config/prisma.js";
import slugify from "slugify";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { sanitizeHtml } from "../utils/sanitizeHtml.js";

/* ---------------- PAGES (About, Contact, custom) ---------------- */

export const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: req.params.slug } });
  if (!page || page.status !== "PUBLISHED") throw new ApiError(404, "Page not found.");
  sendSuccess(res, 200, "Page fetched.", page);
});

export const listPagesAdmin = asyncHandler(async (req, res) => {
  const pages = await prisma.page.findMany({ orderBy: { updatedAt: "desc" } });
  sendSuccess(res, 200, "Pages fetched.", pages);
});

export const upsertPage = asyncHandler(async (req, res) => {
  const { slug, title, ...rest } = req.body;
  if (!slug || !title) throw new ApiError(400, "slug and title are required.");
  if (rest.content) rest.content = sanitizeHtml(rest.content);

  const page = await prisma.page.upsert({
    where: { slug },
    update: { title, ...rest },
    create: { slug, title, ...rest },
  });
  sendSuccess(res, 200, "Page saved.", page);
});

/* ---------------- BLOGS ---------------- */

export const listBlogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 9, ids } = req.query;

  if (ids) {
    const idList = ids.split(",").filter(Boolean);
    const items = await prisma.blog.findMany({ where: { id: { in: idList }, isPublished: true } });
    const ordered = idList.map((id) => items.find((b) => b.id === id)).filter(Boolean);
    return sendSuccess(res, 200, "Blogs fetched.", ordered, { page: 1, limit: ordered.length, total: ordered.length, totalPages: 1 });
  }

  const take = Math.min(Number(limit), 50);
  const skip = (Number(page) - 1) * take;
  const where = { isPublished: true };

  const [items, total] = await Promise.all([
    prisma.blog.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.blog.count({ where }),
  ]);
  sendSuccess(res, 200, "Blogs fetched.", items, { page: Number(page), limit: take, total, totalPages: Math.ceil(total / take) });
});

export const getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await prisma.blog.findUnique({ where: { slug: req.params.slug } });
  if (!blog || !blog.isPublished) throw new ApiError(404, "Blog post not found.");
  sendSuccess(res, 200, "Blog fetched.", blog);
});

export const listBlogsAdmin = asyncHandler(async (req, res) => {
  const blogs = await prisma.blog.findMany({ orderBy: { createdAt: "desc" } });
  sendSuccess(res, 200, "Blogs fetched.", blogs);
});

export const createBlog = asyncHandler(async (req, res) => {
  const { title, ...rest } = req.body;
  if (!title) throw new ApiError(400, "title is required.");
  const slug = slugify(title, { lower: true, strict: true });
  if (rest.content) rest.content = sanitizeHtml(rest.content);
  const blog = await prisma.blog.create({ data: { title, slug, ...rest } });
  sendSuccess(res, 201, "Blog created.", blog);
});

export const updateBlog = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.content) data.content = sanitizeHtml(data.content);
  const blog = await prisma.blog.update({ where: { id: req.params.id }, data });
  sendSuccess(res, 200, "Blog updated.", blog);
});

export const deleteBlog = asyncHandler(async (req, res) => {
  await prisma.blog.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Blog deleted.");
});

export const uploadBlogCover = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  const blog = await prisma.blog.update({
    where: { id: req.params.id },
    data: { coverImageUrl: req.uploadedFile.url, coverImageAlt: req.body.altText || null },
  });
  sendSuccess(res, 200, "Blog cover updated.", blog);
});

/* ---------------- BANNERS (homepage slider) ---------------- */

export const listBannersPublic = asyncHandler(async (req, res) => {
  const banners = await prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Banners fetched.", banners);
});

export const listBannersAdmin = asyncHandler(async (req, res) => {
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Banners fetched.", banners);
});

export const createBanner = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "Banner image is required.");
  const banner = await prisma.banner.create({
    data: { ...req.body, imageUrl: req.uploadedFile.url },
  });
  sendSuccess(res, 201, "Banner created.", banner);
});

export const updateBanner = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (req.uploadedFile) data.imageUrl = req.uploadedFile.url;
  const banner = await prisma.banner.update({ where: { id: req.params.id }, data });
  sendSuccess(res, 200, "Banner updated.", banner);
});

export const deleteBanner = asyncHandler(async (req, res) => {
  await prisma.banner.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Banner deleted.");
});

/* ---------------- HOME SECTIONS (admin-controlled homepage layout) ---------------- */

export const listHomeSections = asyncHandler(async (req, res) => {
  const sections = await prisma.homeSection.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Home sections fetched.", sections);
});

export const listHomeSectionsAdmin = asyncHandler(async (req, res) => {
  const sections = await prisma.homeSection.findMany({ orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Home sections fetched.", sections);
});

export const createHomeSection = asyncHandler(async (req, res) => {
  const section = await prisma.homeSection.create({ data: req.body });
  sendSuccess(res, 201, "Home section created.", section);
});

export const updateHomeSection = asyncHandler(async (req, res) => {
  const section = await prisma.homeSection.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Home section updated.", section);
});

export const deleteHomeSection = asyncHandler(async (req, res) => {
  await prisma.homeSection.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Home section deleted.");
});

/* ---------------- SITE SETTINGS ---------------- */

export const getSiteSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.siteSetting.upsert({
    where: { id: "singleton" }, update: {}, create: { id: "singleton" },
  });
  sendSuccess(res, 200, "Site settings fetched.", settings);
});

export const updateSiteSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.siteSetting.upsert({
    where: { id: "singleton" }, update: req.body, create: { id: "singleton", ...req.body },
  });
  sendSuccess(res, 200, "Site settings updated.", settings);
});

/* ---------------- INLINE CONTENT IMAGE (used by the rich text editor) ---------------- */

export const uploadContentImage = (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  res.status(201).json({ success: true, message: "Image uploaded.", data: { url: req.uploadedFile.url } });
};

/* ---------------- CONTACT ---------------- */

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) throw new ApiError(400, "name, email and message are required.");
  const msg = await prisma.contactMessage.create({ data: req.body });
  sendSuccess(res, 201, "Message sent. We'll get back to you soon.", msg);
});

export const listContactMessagesAdmin = asyncHandler(async (req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  sendSuccess(res, 200, "Messages fetched.", messages);
});

export const markMessageRead = asyncHandler(async (req, res) => {
  const msg = await prisma.contactMessage.update({ where: { id: req.params.id }, data: { isRead: true } });
  sendSuccess(res, 200, "Message marked as read.", msg);
});
