import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import redis from "../config/redis.js";
import crypto from "crypto";
import { ROLE_PERMISSIONS } from "../constants/rolePermissions.js";

/* ================= REGISTER ================= */

export const registerUser = async (email, password) => {
  const hash = await bcrypt.hash(password, 10);

  try {
    return await prisma.user.create({
      data: {
        email,
        passwordHash: hash,
        role: "USER", // ✅ STORE ROLE IN UPPERCASE
      },
    });
  } catch (error) {
    // Handle Prisma unique constraint violation (duplicate email)
    if (error.code === "P2002" && error.meta?.target?.includes("email")) {
      const err = new Error("Email already registered");
      err.status = 409; // Conflict
      throw err;
    }
    // Re-throw other errors
    throw error;
  }
};

/* ================= LOGIN ================= */

export const loginUser = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Invalid credentials");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error("Invalid credentials");

  if (user.mfaEnabled) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redis.setex(`otp:${user.id}`, 300, otp);
    return { mfaRequired: true, userId: user.id };
  }

  return issueTokens(user);
};

/* ================= OTP ================= */

export const verifyOtp = async (userId, otp) => {
  const stored = await redis.get(`otp:${userId}`);
  if (stored !== otp) throw new Error("Invalid OTP");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  return issueTokens(user);
};

/* ================= TOKEN CORE ================= */

const issueTokens = async (user) => {
  // ✅ NORMALIZE ROLE
  const normalizedRole = user.role.toUpperCase();

  const permissions = ROLE_PERMISSIONS[normalizedRole] || [];

  const accessToken = jwt.sign(
    {
      id: user.id,
      email: user.email, // Include email in JWT token
      role: normalizedRole,
      permissions,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = crypto.randomBytes(40).toString("hex");

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, role: normalizedRole },
  };
};

/* ================= REFRESH ================= */

export const refreshAccessToken = async (refreshToken) => {
  const stored = await prisma.refreshToken.findFirst({
    where: { token: refreshToken },
    include: { user: true },
  });

  if (!stored || stored.expiresAt < new Date()) {
    throw new Error("Invalid refresh token");
  }

  const normalizedRole = stored.user.role.toUpperCase();

  return {
    accessToken: jwt.sign(
      {
        id: stored.user.id,
        role: normalizedRole,
        permissions: ROLE_PERMISSIONS[normalizedRole] || [],
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    ),
  };
};

/* ================= LOGOUT ================= */

export const revokeRefreshToken = async (refreshToken) => {
  await prisma.refreshToken.delete({ where: { token: refreshToken } });
};

/* ================= CHANGE PASSWORD ================= */

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }

  // Verify current password
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    const err = new Error("Current password is incorrect");
    err.status = 401;
    throw err;
  }

  // Validate new password strength (basic validation)
  if (!newPassword || newPassword.length < 6) {
    const err = new Error("New password must be at least 6 characters long");
    err.status = 400;
    throw err;
  }

  // Hash new password
  const newHash = await bcrypt.hash(newPassword, 10);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });

  return { message: "Password changed successfully", userId: user.id };
};
