import redis from "../config/redis.js";
import prisma from "../config/prisma.js";
import { nanoid } from "nanoid";

const GUEST_CART_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const guestKey = (id) => `guest_cart:${id}`;

export const getOrCreateGuestCartId = (req, res) => {
  let id = req.cookies?.guest_cart_id;
  if (!id) {
    id = nanoid(24);
    res.cookie("guest_cart_id", id, {
      maxAge: GUEST_CART_TTL_SECONDS * 1000,
      httpOnly: true,
      sameSite: "lax",
    });
  }
  return id;
};

export const getGuestCart = async (guestId) => {
  const raw = await redis.get(guestKey(guestId));
  return raw ? JSON.parse(raw) : [];
};

const saveGuestCart = async (guestId, items) => {
  await redis.set(guestKey(guestId), JSON.stringify(items), "EX", GUEST_CART_TTL_SECONDS);
};

export const addToGuestCart = async (guestId, productId, variantId, quantity) => {
  const items = await getGuestCart(guestId);
  const idx = items.findIndex((i) => i.productId === productId && i.variantId === (variantId || null));
  if (idx > -1) {
    items[idx].quantity += quantity;
  } else {
    items.push({ productId, variantId: variantId || null, quantity });
  }
  await saveGuestCart(guestId, items);
  return items;
};

export const updateGuestCartItem = async (guestId, productId, variantId, quantity) => {
  let items = await getGuestCart(guestId);
  if (quantity <= 0) {
    items = items.filter((i) => !(i.productId === productId && i.variantId === (variantId || null)));
  } else {
    const idx = items.findIndex((i) => i.productId === productId && i.variantId === (variantId || null));
    if (idx > -1) items[idx].quantity = quantity;
  }
  await saveGuestCart(guestId, items);
  return items;
};

export const removeFromGuestCart = async (guestId, productId, variantId) => {
  let items = await getGuestCart(guestId);
  items = items.filter((i) => !(i.productId === productId && i.variantId === (variantId || null)));
  await saveGuestCart(guestId, items);
  return items;
};

export const clearGuestCart = async (guestId) => {
  await redis.del(guestKey(guestId));
};

// Fetches guest cart items joined with live product data
export const hydrateGuestCart = async (guestId) => {
  const items = await getGuestCart(guestId);
  if (items.length === 0) return [];

  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { images: { where: { isPrimary: true }, take: 1 }, variants: true },
  });

  return items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = item.variantId ? product.variants.find((v) => v.id === item.variantId) : null;
      return {
        productId: product.id,
        variantId: variant?.id || null,
        name: product.name,
        slug: product.slug,
        image: product.images[0]?.url || null,
        price: Number(product.price) + Number(variant?.priceDiff || 0),
        quantity: item.quantity,
        stock: variant ? variant.stock : product.stock,
      };
    })
    .filter(Boolean);
};

// Merge guest cart (Redis) into a user's persistent DB cart after login/register
export const mergeGuestCartIntoUserCart = async (userId, guestId) => {
  const guestItems = await getGuestCart(guestId);
  if (guestItems.length === 0) return;

  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) cart = await prisma.cart.create({ data: { userId } });

  for (const item of guestItems) {
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId: item.productId, variantId: item.variantId },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: { increment: item.quantity } },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId: item.productId, variantId: item.variantId, quantity: item.quantity },
      });
    }
  }

  await clearGuestCart(guestId);
};

export const getOrCreateUserCart = async (userId) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          variant: true,
        },
      },
    },
  });
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: { items: true },
    });
  }
  return cart;
};
