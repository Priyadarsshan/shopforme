import { Router } from "express";
import { getCart, addItem, updateItem, removeItem, clearCart } from "../controllers/cartController.js";
import { optionalAuth } from "../middlewares/auth.js";

const router = Router();

router.use(optionalAuth); // works for guest AND logged-in users

router.get("/", getCart);
router.post("/items", addItem);
router.patch("/items/:productId", updateItem);
router.delete("/items/:productId", removeItem);
router.delete("/", clearCart);

export default router;
