import prisma from "../config/prisma.js";
import slugify from "slugify";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const listCategories = asyncHandler(async (req, res) => {
  const { ids } = req.query;

  if (ids) {
    const idList = ids.split(",").filter(Boolean);
    const items = await prisma.category.findMany({ where: { id: { in: idList }, isActive: true } });
    const ordered = idList.map((id) => items.find((c) => c.id === id)).filter(Boolean);
    return sendSuccess(res, 200, "Categories fetched.", ordered);
  }

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { children: { where: { isActive: true } } },
  });
  sendSuccess(res, 200, "Categories fetched.", categories);
});

export const listCategoriesAdmin = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Categories fetched.", categories);
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({ where: { slug: req.params.slug } });
  if (!category || !category.isActive) throw new ApiError(404, "Category not found.");
  sendSuccess(res, 200, "Category fetched.", category);
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, ...rest } = req.body;
  if (!name) throw new ApiError(400, "name is required.");
  const slug = slugify(name, { lower: true, strict: true });
  const category = await prisma.category.create({ data: { name, slug, ...rest } });
  sendSuccess(res, 201, "Category created.", category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await prisma.category.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Category updated.", category);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await prisma.category.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Category deleted.");
});

export const uploadCategoryImage = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  const category = await prisma.category.update({
    where: { id: req.params.id },
    data: { imageUrl: req.uploadedFile.url, imageAlt: req.body.altText || null },
  });
  sendSuccess(res, 200, "Category image updated.", category);
});
