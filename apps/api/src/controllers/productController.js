import prisma from "../config/prisma.js";
import slugify from "slugify";
import { nanoid } from "nanoid";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { sanitizeHtml } from "../utils/sanitizeHtml.js";

const productListSelect = {
  id: true, name: true, slug: true, price: true, compareAtPrice: true,
  isFeatured: true, isOnSale: true, stock: true, avgRating: true, reviewCount: true,
  images: { where: { isPrimary: true }, take: 1 },
  category: { select: { name: true, slug: true } },
  brand: { select: { name: true, slug: true } },
};

// GET /products?search=&category=&brand=&minPrice=&maxPrice=&featured=&onSale=&sort=&page=&limit=
export const listProducts = asyncHandler(async (req, res) => {
  const {
    search, category, brand, minPrice, maxPrice,
    featured, onSale, sort = "newest", page = 1, limit = 12, ids,
  } = req.query;

  // Specific-IDs mode: used by the homepage section picker to render a hand-chosen set
  // of products in the exact order the admin selected, bypassing all other filters.
  if (ids) {
    const idList = ids.split(",").filter(Boolean);
    const items = await prisma.product.findMany({ where: { id: { in: idList }, isActive: true }, select: productListSelect });
    const ordered = idList.map((id) => items.find((p) => p.id === id)).filter(Boolean);
    return sendSuccess(res, 200, "Products fetched.", ordered, { page: 1, limit: ordered.length, total: ordered.length, totalPages: 1 });
  }

  const where = { isActive: true };
  if (search) where.name = { contains: search, mode: "insensitive" };
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };
  if (featured === "true") where.isFeatured = true;
  if (onSale === "true") where.isOnSale = true;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  const orderByMap = {
    newest: { createdAt: "desc" },
    price_asc: { price: "asc" },
    price_desc: { price: "desc" },
    rating: { avgRating: "desc" },
  };

  const take = Math.min(Number(limit), 50);
  const skip = (Number(page) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where, select: productListSelect,
      orderBy: orderByMap[sort] || orderByMap.newest,
      skip, take,
    }),
    prisma.product.count({ where }),
  ]);

  sendSuccess(res, 200, "Products fetched.", items, {
    page: Number(page), limit: take, total, totalPages: Math.ceil(total / take),
  });
});

// GET /products/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      reviews: {
        where: { isApproved: true },
        include: { user: { select: { name: true, avatarUrl: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product || !product.isActive) throw new ApiError(404, "Product not found.");
  sendSuccess(res, 200, "Product fetched.", product);
});

// ---- ADMIN ----

// Prisma Decimal fields reject empty strings ("") — admin forms send "" when a
// number input is cleared. Convert those to null so "no value" is stored cleanly.
const DECIMAL_FIELDS = ["price", "compareAtPrice", "costPrice"];
const sanitizeDecimalFields = (data) => {
  DECIMAL_FIELDS.forEach((field) => {
    if (data[field] === "") data[field] = null;
  });
  return data;
};

export const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, price, categoryId, brandId, ...rest } = req.body;
  if (!name || !sku || !price) throw new ApiError(400, "name, sku and price are required.");

  const slug = `${slugify(name, { lower: true, strict: true })}-${nanoid(6)}`;
  sanitizeDecimalFields(rest);
  if (rest.description) rest.description = sanitizeHtml(rest.description);

  const product = await prisma.product.create({
    data: { name, sku, price, slug, categoryId: categoryId || null, brandId: brandId || null, ...rest },
  });

  sendSuccess(res, 201, "Product created.", product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const data = sanitizeDecimalFields({ ...req.body });
  if (data.categoryId === "") data.categoryId = null;
  if (data.brandId === "") data.brandId = null;
  if (data.description) data.description = sanitizeHtml(data.description);

  const product = await prisma.product.update({
    where: { id: req.params.id },
    data,
  });
  sendSuccess(res, 200, "Product updated.", product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Product deleted.");
});

export const addProductImage = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  const { altText, isPrimary } = req.body;

  if (isPrimary === "true") {
    await prisma.productImage.updateMany({
      where: { productId: req.params.id },
      data: { isPrimary: false },
    });
  }

  const image = await prisma.productImage.create({
    data: {
      productId: req.params.id,
      url: req.uploadedFile.url,
      altText: altText || null,
      isPrimary: isPrimary === "true",
    },
  });
  sendSuccess(res, 201, "Product image added.", image);
});

export const listProductsAdmin = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const take = Math.min(Number(limit), 100);
  const skip = (Number(page) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      include: { images: { where: { isPrimary: true }, take: 1 }, category: true, brand: true },
      orderBy: { createdAt: "desc" }, skip, take,
    }),
    prisma.product.count(),
  ]);

  sendSuccess(res, 200, "Products fetched.", items, {
    page: Number(page), limit: take, total, totalPages: Math.ceil(total / take),
  });
});
