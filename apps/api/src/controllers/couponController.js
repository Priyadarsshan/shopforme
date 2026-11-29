import prisma from "../config/prisma.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code } = req.params;
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
    throw new ApiError(404, "Invalid or expired coupon.");
  }
  sendSuccess(res, 200, "Coupon is valid.", coupon);
});

export const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  sendSuccess(res, 200, "Coupons fetched.", coupons);
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await prisma.coupon.create({ data: req.body });
  sendSuccess(res, 201, "Coupon created.", coupon);
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Coupon updated.", coupon);
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await prisma.coupon.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Coupon deleted.");
});
