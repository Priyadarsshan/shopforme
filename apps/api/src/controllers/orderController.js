import prisma from "../config/prisma.js";
import { nanoid } from "nanoid";
import stripe from "../config/stripe.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { getOrCreateUserCart } from "../services/cartService.js";
import logger from "../config/logger.js";

const generateOrderNumber = () => `ORD-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;

// POST /orders/checkout { addressId, paymentMethod: "COD" | "STRIPE", couponCode? }
export const checkout = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod = "COD", couponCode } = req.body;

  const cart = await getOrCreateUserCart(req.user.id);
  if (!cart.items.length) throw new ApiError(400, "Your cart is empty.");

  // validate stock
  for (const item of cart.items) {
    const availableStock = item.variant ? item.variant.stock : item.product.stock;
    if (item.quantity > availableStock) {
      throw new ApiError(400, `Insufficient stock for ${item.product.name}.`);
    }
  }

  const subtotal = cart.items.reduce((sum, i) => {
    const price = Number(i.product.price) + Number(i.variant?.priceDiff || 0);
    return sum + price * i.quantity;
  }, 0);

  let discountAmount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
      throw new ApiError(400, "Invalid or expired coupon.");
    }
    if (coupon.minOrderValue && subtotal < Number(coupon.minOrderValue)) {
      throw new ApiError(400, `Minimum order value of ${coupon.minOrderValue} required for this coupon.`);
    }
    discountAmount = coupon.discountType === "PERCENTAGE"
      ? (subtotal * Number(coupon.discountValue)) / 100
      : Number(coupon.discountValue);
  }

  const shippingFee = subtotal > 5000 ? 0 : 200; // simple flat-rate example, admin can evolve later
  const total = Math.max(subtotal - discountAmount + shippingFee, 0);

  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: req.user.id,
        addressId: addressId || null,
        subtotal, discountAmount, shippingFee, total,
        couponId: coupon?.id || null,
        paymentMethod,
        status: "PENDING",
        paymentStatus: paymentMethod === "COD" ? "PENDING" : "PENDING",
        items: {
          create: cart.items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            name: i.product.name,
            price: Number(i.product.price) + Number(i.variant?.priceDiff || 0),
            quantity: i.quantity,
          })),
        },
        trackingHistory: { create: { status: "PENDING", note: "Order placed." } },
      },
      include: { items: true },
    });

    // decrement stock
    for (const item of cart.items) {
      if (item.variantId) {
        await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
      } else {
        await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
      }
    }

    if (coupon) {
      await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  if (paymentMethod === "STRIPE") {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: "usd",
      metadata: { orderId: order.id, orderNumber: order.orderNumber },
    });
    await prisma.order.update({ where: { id: order.id }, data: { stripePaymentId: paymentIntent.id } });
    return sendSuccess(res, 201, "Order created. Complete payment to confirm.", {
      order, clientSecret: paymentIntent.client_secret,
    });
  }

  logger.info(`New COD order placed: ${order.orderNumber}`);
  sendSuccess(res, 201, "Order placed successfully.", { order });
});

// Stripe webhook - confirms payment
export const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error(`Stripe webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "PAID",
          status: "CONFIRMED",
          trackingHistory: { create: { status: "CONFIRMED", note: "Payment received via Stripe." } },
        },
      });
      logger.info(`Order ${orderId} marked as PAID via Stripe webhook.`);
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: "FAILED" } });
    }
  }

  res.json({ received: true });
});

// GET /orders (user's own order history)
export const myOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: true, trackingHistory: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  sendSuccess(res, 200, "Orders fetched.", orders);
});

// GET /orders/:orderNumber
export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { orderNumber: req.params.orderNumber },
    include: { items: true, trackingHistory: { orderBy: { createdAt: "asc" } }, address: true },
  });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.userId !== req.user.id && req.user.role !== "ADMIN") {
    throw new ApiError(403, "You do not have access to this order.");
  }
  sendSuccess(res, 200, "Order fetched.", order);
});

// ---- ADMIN ----

export const listAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const where = status ? { status } : {};
  const take = Math.min(Number(limit), 100);
  const skip = (Number(page) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where, include: { user: { select: { name: true, email: true } }, items: true },
      orderBy: { createdAt: "desc" }, skip, take,
    }),
    prisma.order.count({ where }),
  ]);

  sendSuccess(res, 200, "Orders fetched.", items, { page: Number(page), limit: take, total, totalPages: Math.ceil(total / take) });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
  if (!validStatuses.includes(status)) throw new ApiError(400, "Invalid order status.");

  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: { status, trackingHistory: { create: { status, note: note || null } } },
  });
  sendSuccess(res, 200, "Order status updated.", order);
});
