import { Router } from "express";
import {
  listCategories, listCategoriesAdmin, getCategoryBySlug, createCategory,
  updateCategory, deleteCategory, uploadCategoryImage,
} from "../controllers/categoryController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, uploadAndResize } from "../middlewares/upload.js";

const router = Router();

router.get("/admin/all", protect, adminOnly, listCategoriesAdmin);

router.get("/", listCategories);
router.get("/:slug", getCategoryBySlug);

router.post("/", protect, adminOnly, createCategory);
router.patch("/:id", protect, adminOnly, updateCategory);
router.delete("/:id", protect, adminOnly, deleteCategory);
router.post("/:id/image", protect, adminOnly, upload.single("image"), uploadAndResize("category"), uploadCategoryImage);

export default router;
