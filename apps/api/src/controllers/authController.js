import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../config/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { getOrCreateGuestCartId, mergeGuestCartIntoUserCart } from "../services/cartService.js";
import { sendEmail } from "../services/emailService.js";
import logger from "../config/logger.js";

const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const issueTokens = async (user, req, res) => {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  res.cookie("refresh_token", refreshToken, REFRESH_COOKIE_OPTS);
  return accessToken;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "An account with this email already exists.");

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, phone },
  });

  const guestId = req.cookies?.guest_cart_id;
  if (guestId) {
    try {
      await mergeGuestCartIntoUserCart(user.id, guestId);
    } catch (err) {
      logger.warn(`Guest cart merge failed for user ${user.id}: ${err.message}`);
    }
  }

  const accessToken = await issueTokens(user, req, res);
  logger.info(`New user registered: ${user.email}`);

  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 201, "Account created successfully.", { user: safeUser, accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, "Invalid email or password.");
  if (!user.isActive) throw new ApiError(403, "This account has been deactivated.");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new ApiError(401, "Invalid email or password.");

  const guestId = req.cookies?.guest_cart_id;
  if (guestId) {
    try {
      await mergeGuestCartIntoUserCart(user.id, guestId);
    } catch (err) {
      logger.warn(`Guest cart merge failed for user ${user.id}: ${err.message}`);
    }
  }

  const accessToken = await issueTokens(user, req, res);

  const { password: _pw, ...safeUser } = user;
  sendSuccess(res, 200, "Logged in successfully.", { user: safeUser, accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (!token) throw new ApiError(401, "No refresh token provided.");

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token invalid or expired. Please log in again.");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, "Refresh token invalid. Please log in again.");
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
  if (!user || !user.isActive) throw new ApiError(401, "User no longer exists.");

  // rotate refresh token
  await prisma.refreshToken.delete({ where: { token } });
  const accessToken = await issueTokens(user, req, res);

  sendSuccess(res, 200, "Token refreshed.", { accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } }).catch(() => {});
  }
  res.clearCookie("refresh_token");
  sendSuccess(res, 200, "Logged out successfully.");
});

export const me = asyncHandler(async (req, res) => {
  const { password: _pw, ...safeUser } = req.user;
  sendSuccess(res, 200, "Current user fetched.", { user: safeUser });
});

// POST /auth/forgot-password { email }
// No email service is configured yet (deferred until deployment, per project setup),
// so for now the reset link is returned directly in the response for local testing.
// Once an email provider (e.g. Resend) is wired up, swap the `sendSuccess` data below
// for an actual email send and stop returning the token to the client.
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email is required.");

  const user = await prisma.user.findUnique({ where: { email } });
  // Always respond the same way whether or not the user exists, to avoid leaking which emails are registered.
  if (!user) {
    return sendSuccess(res, 200, "If an account exists for this email, a reset link has been generated.");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordResetToken: hashedToken, passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000) },
  });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`;
  logger.info(`Password reset requested for ${email}`);

  const { sent } = await sendEmail({
    to: email,
    subject: "Reset your MyStore password",
    html: `<p>Hi ${user.name},</p><p>Click below to reset your password. This link expires in 1 hour.</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't request this, you can ignore this email.</p>`,
  });

  sendSuccess(res, 200, "If an account exists for this email, a reset link has been generated.", {
    ...(sent ? {} : { devNote: "No email service is configured yet — this link is returned directly for local testing only.", resetUrl }),
  });
});

// POST /auth/reset-password { email, token, newPassword }
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, token, newPassword } = req.body;
  if (!email || !token || !newPassword) throw new ApiError(400, "email, token and newPassword are required.");
  if (newPassword.length < 6) throw new ApiError(400, "Password must be at least 6 characters.");

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await prisma.user.findFirst({
    where: { email, passwordResetToken: hashedToken, passwordResetExpires: { gt: new Date() } },
  });
  if (!user) throw new ApiError(400, "This reset link is invalid or has expired.");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, passwordResetToken: null, passwordResetExpires: null },
  });

  // invalidate existing sessions for safety
  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });

  sendSuccess(res, 200, "Password reset successfully. Please log in with your new password.");
});
