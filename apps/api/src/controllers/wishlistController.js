import prisma from "../config/prisma.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { images: { where: { isPrimary: true }, take: 1 } } } },
    orderBy: { createdAt: "desc" },
  });
  sendSuccess(res, 200, "Wishlist fetched.", items);
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) throw new ApiError(400, "productId is required.");

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new ApiError(404, "This product no longer exists.");

  const item = await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: req.user.id, productId } },
    update: {},
    create: { userId: req.user.id, productId },
  });
  sendSuccess(res, 201, "Added to wishlist.", item);
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await prisma.wishlistItem.deleteMany({ where: { userId: req.user.id, productId: req.params.productId } });
  sendSuccess(res, 200, "Removed from wishlist.");
});
