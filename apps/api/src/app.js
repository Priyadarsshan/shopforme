import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import logger from "./config/logger.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";
import { generalLimiter } from "./middlewares/rateLimiter.js";
import { stripeWebhook } from "./controllers/orderController.js";
import { getSitemap, getRobots } from "./controllers/seoController.js";

import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import cmsRoutes from "./routes/cmsRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { getDashboardStats } from "./controllers/dashboardController.js";
import { protect, adminOnly } from "./middlewares/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("trust proxy", 1);

// Stripe webhook needs the RAW body, so it must be registered BEFORE express.json()
app.post("/api/orders/webhook/stripe", express.raw({ type: "application/json" }), stripeWebhook);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(compression());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
  stream: { write: (msg) => logger.info(msg.trim()) },
}));
app.use(generalLimiter);

// Static uploaded images
app.use("/uploads", express.static(path.join(__dirname, "..", process.env.UPLOAD_DIR || "uploads")));

// SEO
app.get("/sitemap.xml", getSitemap);
app.get("/robots.txt", getRobots);

app.get("/health", (req, res) => res.json({ success: true, message: "API is healthy", time: new Date() }));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/users", userRoutes);
app.use("/api", cmsRoutes); // pages, blogs, banners, home-sections, settings, contact
app.get("/api/admin/dashboard", protect, adminOnly, getDashboardStats);

app.use(notFound);
app.use(errorHandler);

export default app;
