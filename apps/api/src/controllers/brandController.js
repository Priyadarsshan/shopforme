import prisma from "../config/prisma.js";
import slugify from "slugify";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const listBrands = asyncHandler(async (req, res) => {
  const { ids } = req.query;

  if (ids) {
    const idList = ids.split(",").filter(Boolean);
    const items = await prisma.brand.findMany({ where: { id: { in: idList }, isActive: true } });
    const ordered = idList.map((id) => items.find((b) => b.id === id)).filter(Boolean);
    return sendSuccess(res, 200, "Brands fetched.", ordered);
  }

  const brands = await prisma.brand.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  sendSuccess(res, 200, "Brands fetched.", brands);
});

export const createBrand = asyncHandler(async (req, res) => {
  const { name, ...rest } = req.body;
  if (!name) throw new ApiError(400, "name is required.");
  const slug = slugify(name, { lower: true, strict: true });
  const brand = await prisma.brand.create({ data: { name, slug, ...rest } });
  sendSuccess(res, 201, "Brand created.", brand);
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await prisma.brand.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Brand updated.", brand);
});

export const deleteBrand = asyncHandler(async (req, res) => {
  await prisma.brand.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Brand deleted.");
});

export const uploadBrandLogo = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  const brand = await prisma.brand.update({
    where: { id: req.params.id },
    data: { logoUrl: req.uploadedFile.url, logoAlt: req.body.altText || null },
  });
  sendSuccess(res, 200, "Brand logo updated.", brand);
});
