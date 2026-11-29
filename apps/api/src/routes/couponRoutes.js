import { Router } from "express";
import { validateCoupon, listCoupons, createCoupon, updateCoupon, deleteCoupon } from "../controllers/couponController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const router = Router();

router.get("/validate/:code", protect, validateCoupon);

router.get("/", protect, adminOnly, listCoupons);
router.post("/", protect, adminOnly, createCoupon);
router.patch("/:id", protect, adminOnly, updateCoupon);
router.delete("/:id", protect, adminOnly, deleteCoupon);

export default router;
