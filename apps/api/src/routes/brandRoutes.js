import { Router } from "express";
import { listBrands, createBrand, updateBrand, deleteBrand, uploadBrandLogo } from "../controllers/brandController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, uploadAndResize } from "../middlewares/upload.js";

const router = Router();

router.get("/", listBrands);
router.post("/", protect, adminOnly, createBrand);
router.patch("/:id", protect, adminOnly, updateBrand);
router.delete("/:id", protect, adminOnly, deleteBrand);
router.post("/:id/logo", protect, adminOnly, upload.single("image"), uploadAndResize("brand"), uploadBrandLogo);

export default router;
