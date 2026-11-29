import prisma from "../config/prisma.js";
import { asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalUsers, totalProducts, pendingOrders, revenueAgg, lowStockProducts, pendingReviews] =
    await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.product.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
      prisma.$queryRaw`SELECT id, name, stock, "lowStockAlert" FROM "Product" WHERE stock <= "lowStockAlert" LIMIT 10`,
      prisma.review.count({ where: { isApproved: false } }),
    ]);

  sendSuccess(res, 200, "Dashboard stats fetched.", {
    totalOrders,
    totalUsers,
    totalProducts,
    pendingOrders,
    totalRevenue: revenueAgg._sum.total || 0,
    pendingReviews,
    lowStockProducts,
  });
});
