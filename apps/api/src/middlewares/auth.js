import { verifyAccessToken } from "../utils/jwt.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/apiError.js";
import prisma from "../config/prisma.js";

// Requires a valid logged-in user (sets req.user)
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) throw new ApiError(401, "Not authenticated. Please log in.");

  const decoded = verifyAccessToken(token);

  const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
  if (!user || !user.isActive) throw new ApiError(401, "User no longer exists or is inactive.");

  req.user = user;
  next();
});

// Attaches req.user if token present, but doesn't fail for guests
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
      if (user && user.isActive) req.user = user;
    } catch {
      // invalid/expired token -> treat as guest, don't throw
    }
  }
  next();
});

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return next(new ApiError(403, "Admin access required."));
  }
  next();
};
