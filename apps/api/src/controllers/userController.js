import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { name, phone } });
  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 200, "Profile updated.", safeUser);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError(400, "currentPassword and newPassword are required.");

  const match = await bcrypt.compare(currentPassword, req.user.password);
  if (!match) throw new ApiError(401, "Current password is incorrect.");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });
  sendSuccess(res, 200, "Password changed successfully.");
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.uploadedFile) throw new ApiError(400, "No image uploaded.");
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { avatarUrl: req.uploadedFile.url } });
  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 200, "Avatar updated.", safeUser);
});

/* Addresses */

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({ where: { userId: req.user.id }, orderBy: { isDefault: "desc" } });
  sendSuccess(res, 200, "Addresses fetched.", addresses);
});

export const createAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const address = await prisma.address.create({ data: { ...req.body, userId: req.user.id } });
  sendSuccess(res, 201, "Address added.", address);
});

export const updateAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) throw new ApiError(404, "Address not found.");

  if (req.body.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const address = await prisma.address.update({ where: { id: req.params.id }, data: req.body });
  sendSuccess(res, 200, "Address updated.", address);
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) throw new ApiError(404, "Address not found.");
  await prisma.address.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "Address deleted.");
});

/* ---- ADMIN: manage users ---- */

export const listUsersAdmin = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  sendSuccess(res, 200, "Users fetched.", users);
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, "User not found.");
  const updated = await prisma.user.update({ where: { id: req.params.id }, data: { isActive: !target.isActive } });
  sendSuccess(res, 200, `User ${updated.isActive ? "activated" : "deactivated"}.`, { id: updated.id, isActive: updated.isActive });
});

export const createUserAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role = "USER", phone } = req.body;
  if (!name || !email || !password) throw new ApiError(400, "name, email and password are required.");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "A user with this email already exists.");

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { name, email, password: hashed, role, phone, isVerified: true } });
  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 201, "User created.", safeUser);
});

export const updateUserAdmin = asyncHandler(async (req, res) => {
  const { name, email, role, phone } = req.body;
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { name, email, role, phone } });
  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 200, "User updated.", safeUser);
});

export const deleteUserAdmin = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, "User not found.");
  if (target.role === "ADMIN") throw new ApiError(400, "Admin accounts cannot be deleted from here.");
  await prisma.user.delete({ where: { id: req.params.id } });
  sendSuccess(res, 200, "User deleted.");
});
