import { Router } from "express";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, uploadAndResize } from "../middlewares/upload.js";
import * as cms from "../controllers/cmsController.js";
import * as seo from "../controllers/seoController.js";

const router = Router();

// Inline content image (rich text editor)
router.post("/admin/content/upload-image", protect, adminOnly, upload.single("image"), uploadAndResize("content"), cms.uploadContentImage);

// Pages
router.get("/pages/:slug", cms.getPageBySlug);
router.get("/admin/pages", protect, adminOnly, cms.listPagesAdmin);
router.post("/admin/pages", protect, adminOnly, cms.upsertPage);

// Blogs
router.get("/blogs", cms.listBlogs);
router.get("/blogs/:slug", cms.getBlogBySlug);
router.get("/admin/blogs", protect, adminOnly, cms.listBlogsAdmin);
router.post("/admin/blogs", protect, adminOnly, cms.createBlog);
router.patch("/admin/blogs/:id", protect, adminOnly, cms.updateBlog);
router.delete("/admin/blogs/:id", protect, adminOnly, cms.deleteBlog);
router.post("/admin/blogs/:id/cover", protect, adminOnly, upload.single("image"), uploadAndResize("blog"), cms.uploadBlogCover);

// Banners
router.get("/banners", cms.listBannersPublic);
router.get("/admin/banners", protect, adminOnly, cms.listBannersAdmin);
router.post("/admin/banners", protect, adminOnly, upload.single("image"), uploadAndResize("banner"), cms.createBanner);
router.patch("/admin/banners/:id", protect, adminOnly, upload.single("image"), uploadAndResize("banner"), cms.updateBanner);
router.delete("/admin/banners/:id", protect, adminOnly, cms.deleteBanner);

// Home sections (drag/drop layout control)
router.get("/home-sections", cms.listHomeSections);
router.get("/admin/home-sections", protect, adminOnly, cms.listHomeSectionsAdmin);
router.post("/admin/home-sections", protect, adminOnly, cms.createHomeSection);
router.patch("/admin/home-sections/:id", protect, adminOnly, cms.updateHomeSection);
router.delete("/admin/home-sections/:id", protect, adminOnly, cms.deleteHomeSection);

// Site settings
router.get("/settings", cms.getSiteSettings);
router.patch("/admin/settings", protect, adminOnly, cms.updateSiteSettings);

// Sitemap management
router.get("/admin/sitemap-entries", protect, adminOnly, seo.listSitemapEntriesAdmin);
router.post("/admin/sitemap-entries", protect, adminOnly, seo.createSitemapEntry);
router.patch("/admin/sitemap-entries/:id", protect, adminOnly, seo.updateSitemapEntry);
router.delete("/admin/sitemap-entries/:id", protect, adminOnly, seo.deleteSitemapEntry);

// Contact
router.post("/contact", cms.submitContactMessage);
router.get("/admin/contact", protect, adminOnly, cms.listContactMessagesAdmin);
router.patch("/admin/contact/:id/read", protect, adminOnly, cms.markMessageRead);

export default router;
