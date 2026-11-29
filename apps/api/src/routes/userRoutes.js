import { Router } from "express";
import * as user from "../controllers/userController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import { upload, uploadAndResize } from "../middlewares/upload.js";

const router = Router();
router.use(protect);

router.patch("/profile", user.updateProfile);
router.patch("/change-password", user.changePassword);
router.post("/avatar", upload.single("image"), uploadAndResize("avatar"), user.uploadAvatar);

router.get("/addresses", user.listAddresses);
router.post("/addresses", user.createAddress);
router.patch("/addresses/:id", user.updateAddress);
router.delete("/addresses/:id", user.deleteAddress);

router.get("/admin/all", adminOnly, user.listUsersAdmin);
router.post("/admin", adminOnly, user.createUserAdmin);
router.patch("/admin/:id", adminOnly, user.updateUserAdmin);
router.patch("/admin/:id/toggle-active", adminOnly, user.toggleUserActive);
router.delete("/admin/:id", adminOnly, user.deleteUserAdmin);

export default router;
