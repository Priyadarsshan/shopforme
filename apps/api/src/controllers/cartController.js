import prisma from "../config/prisma.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getOrCreateGuestCartId,
  hydrateGuestCart,
  addToGuestCart,
  updateGuestCartItem,
  removeFromGuestCart,
  clearGuestCart,
  getOrCreateUserCart,
} from "../services/cartService.js";

const formatUserCart = (cart) => ({
  id: cart.id,
  items: cart.items.map((i) => ({
    id: i.id,
    productId: i.productId,
    variantId: i.variantId,
    name: i.product.name,
    slug: i.product.slug,
    image: i.product.images[0]?.url || null,
    price: Number(i.product.price) + Number(i.variant?.priceDiff || 0),
    quantity: i.quantity,
    stock: i.variant ? i.variant.stock : i.product.stock,
  })),
});

// GET /cart
export const getCart = asyncHandler(async (req, res) => {
  if (req.user) {
    const cart = await getOrCreateUserCart(req.user.id);
    return sendSuccess(res, 200, "Cart fetched.", formatUserCart(cart));
  }
  const guestId = getOrCreateGuestCartId(req, res);
  const items = await hydrateGuestCart(guestId);
  sendSuccess(res, 200, "Cart fetched.", { id: null, items });
});

// POST /cart/items { productId, variantId?, quantity }
export const addItem = asyncHandler(async (req, res) => {
  const { productId, variantId, quantity = 1 } = req.body;
  if (!productId) throw new ApiError(400, "productId is required.");
  if (quantity < 1) throw new ApiError(400, "Quantity must be at least 1.");

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw new ApiError(404, "Product not found.");

  if (req.user) {
    const cart = await getOrCreateUserCart(req.user.id);
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId, variantId: variantId || null },
    });
    if (existing) {
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: { increment: quantity } } });
    } else {
      await prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId: variantId || null, quantity } });
    }
    const updated = await getOrCreateUserCart(req.user.id);
    return sendSuccess(res, 201, "Item added to cart.", formatUserCart(updated));
  }

  const guestId = getOrCreateGuestCartId(req, res);
  await addToGuestCart(guestId, productId, variantId, quantity);
  const items = await hydrateGuestCart(guestId);
  sendSuccess(res, 201, "Item added to cart.", { id: null, items });
});

// PATCH /cart/items/:productId { variantId?, quantity }
export const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { variantId, quantity } = req.body;
  if (quantity === undefined) throw new ApiError(400, "quantity is required.");

  if (req.user) {
    const cart = await getOrCreateUserCart(req.user.id);
    if (quantity <= 0) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId, variantId: variantId || null } });
    } else {
      await prisma.cartItem.updateMany({
        where: { cartId: cart.id, productId, variantId: variantId || null },
        data: { quantity },
      });
    }
    const updated = await getOrCreateUserCart(req.user.id);
    return sendSuccess(res, 200, "Cart updated.", formatUserCart(updated));
  }

  const guestId = getOrCreateGuestCartId(req, res);
  await updateGuestCartItem(guestId, productId, variantId, quantity);
  const items = await hydrateGuestCart(guestId);
  sendSuccess(res, 200, "Cart updated.", { id: null, items });
});

// DELETE /cart/items/:productId?variantId=
export const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { variantId } = req.query;

  if (req.user) {
    const cart = await getOrCreateUserCart(req.user.id);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId, variantId: variantId || null } });
    const updated = await getOrCreateUserCart(req.user.id);
    return sendSuccess(res, 200, "Item removed from cart.", formatUserCart(updated));
  }

  const guestId = getOrCreateGuestCartId(req, res);
  await removeFromGuestCart(guestId, productId, variantId);
  const items = await hydrateGuestCart(guestId);
  sendSuccess(res, 200, "Item removed from cart.", { id: null, items });
});

// DELETE /cart
export const clearCart = asyncHandler(async (req, res) => {
  if (req.user) {
    const cart = await getOrCreateUserCart(req.user.id);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return sendSuccess(res, 200, "Cart cleared.", { id: cart.id, items: [] });
  }
  const guestId = getOrCreateGuestCartId(req, res);
  await clearGuestCart(guestId);
  sendSuccess(res, 200, "Cart cleared.", { id: null, items: [] });
});
