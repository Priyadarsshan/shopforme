import { Router } from "express";
import {
  checkout, myOrders, getOrderByNumber,
  listAllOrders, updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const router = Router();

router.use(protect); // all order routes require login

router.post("/checkout", checkout);
router.get("/admin/all", adminOnly, listAllOrders);
router.patch("/admin/:id/status", adminOnly, updateOrderStatus);
router.get("/", myOrders);
router.get("/:orderNumber", getOrderByNumber);

export default router;
