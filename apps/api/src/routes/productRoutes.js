import { Router } from "express";
import {
  listProducts, getProductBySlug, createProduct, updateProduct,
  deleteProduct, addProductImage, listProductsAdmin,
} from "../controllers/productController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, uploadAndResize } from "../middlewares/upload.js";

const router = Router();

// Admin (must be registered before the /:slug catch-all)
router.get("/admin/all", protect, adminOnly, listProductsAdmin);

// Public
router.get("/", listProducts);
router.get("/:slug", getProductBySlug);

// Admin
router.post("/", protect, adminOnly, createProduct);
router.patch("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);
router.post(
  "/:id/images",
  protect, adminOnly,
  upload.single("image"),
  uploadAndResize("product"),
  addProductImage
);

export default router;
