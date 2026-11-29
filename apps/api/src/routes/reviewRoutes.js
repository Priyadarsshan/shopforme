import { Router } from "express";
import {
  createReview, listProductReviews,
  listAllReviewsAdmin, approveReview, deleteReview,
} from "../controllers/reviewController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const router = Router();

router.get("/product/:productId", listProductReviews);
router.post("/", protect, createReview);

router.get("/admin/all", protect, adminOnly, listAllReviewsAdmin);
router.patch("/admin/:id/approve", protect, adminOnly, approveReview);
router.delete("/admin/:id", protect, adminOnly, deleteReview);

export default router;
