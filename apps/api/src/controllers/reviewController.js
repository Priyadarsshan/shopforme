import prisma from "../config/prisma.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const recalcProductRating = async (productId) => {
  const agg = await prisma.review.aggregate({
    where: { productId, isApproved: true },
    _avg: { rating: true },
    _count: true,
  });
  await prisma.product.update({
    where: { id: productId },
    data: { avgRating: agg._avg.rating || 0, reviewCount: agg._count },
  });
};

// POST /reviews { productId, rating, title?, comment? }
export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  if (!productId || !rating) throw new ApiError(400, "productId and rating are required.");
  if (rating < 1 || rating > 5) throw new ApiError(400, "Rating must be between 1 and 5.");

  const purchased = await prisma.orderItem.findFirst({
    where: { productId, order: { userId: req.user.id, status: "DELIVERED" } },
  });
  if (!purchased) throw new ApiError(403, "You can only review products you have purchased and received.");

  const review = await prisma.review.upsert({
    where: { productId_userId: { productId, userId: req.user.id } },
    update: { rating, title, comment, isApproved: false },
    create: { productId, userId: req.user.id, rating, title, comment },
  });

  sendSuccess(res, 201, "Review submitted. It will be visible after approval.", review);
});

export const listProductReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { productId: req.params.productId, isApproved: true },
    include: { user: { select: { name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });
  sendSuccess(res, 200, "Reviews fetched.", reviews);
});

// ---- ADMIN ----

export const listAllReviewsAdmin = asyncHandler(async (req, res) => {
  const { approved } = req.query;
  const where = approved !== undefined ? { isApproved: approved === "true" } : {};
  const reviews = await prisma.review.findMany({
    where,
    include: { user: { select: { name: true, email: true } }, product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  sendSuccess(res, 200, "Reviews fetched.", reviews);
});

export const approveReview = asyncHandler(async (req, res) => {
  const review = await prisma.review.update({ where: { id: req.params.id }, data: { isApproved: true } });
  await recalcProductRating(review.productId);
  sendSuccess(res, 200, "Review approved.", review);
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await prisma.review.delete({ where: { id: req.params.id } });
  await recalcProductRating(review.productId);
  sendSuccess(res, 200, "Review deleted.");
});
