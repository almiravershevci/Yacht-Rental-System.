import {
  registerUser,
  loginUser,
  verifyOtp,
  refreshAccessToken,
  revokeRefreshToken,
  changePassword,
} from "../services/authService.js";
import axios from "axios";

export const register = async (req, res) => {
  try {
    const user = await registerUser(req.body.email, req.body.password);

    // Auto-create profile
    try {
      await axios.post(
        `${process.env.USER_SERVICE_URL}/internal/create-profile`,
        { userId: user.id },
        {
          headers: { "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET },
        }
      );
    } catch (profileError) {
      // Log the error but don't fail registration if profile creation fails
      console.error(
        "[AUTH] Failed to create user profile:",
        profileError.response?.data || profileError.message
      );
      // Continue with registration even if profile creation fails
    }

    res.status(201).json({ id: user.id, email: user.email });
  } catch (e) {
    // Handle Prisma unique constraint errors (duplicate email)
    if (e.status === 409) {
      return res.status(409).json({ error: e.message });
    }

    // Handle axios errors properly
    const errorMessage =
      e.response?.data?.message || e.response?.data?.error || e.message;
    const statusCode = e.response?.status || e.status || 400;
    console.error("[AUTH] Registration error:", errorMessage);
    res.status(statusCode).json({ error: errorMessage });
  }
};

export const login = async (req, res) => {
  try {
    const result = await loginUser(req.body.email, req.body.password);

    return res.status(200).json(result);
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }
};

export const otpVerify = async (req, res) => {
  try {
    res.json(await verifyOtp(req.body.userId, req.body.otp));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const refresh = async (req, res) => {
  try {
    res.json(await refreshAccessToken(req.body.refreshToken));
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
};

export const logout = async (req, res) => {
  await revokeRefreshToken(req.body.refreshToken);
  res.json({ message: "Logged out" });
};

export const changeUserPassword = async (req, res) => {
  try {
    // For internal service calls, userId comes in the body
    // For direct calls (if ever needed), it could come from JWT
    const userId = req.body.userId;
    const { currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: "Missing required fields: userId, currentPassword, and newPassword are required" });
    }

    const result = await changePassword(userId, currentPassword, newPassword);
    res.status(200).json(result);
  } catch (e) {
    const statusCode = e.status || 400;
    const errorMessage = e.message || "Failed to change password";
    res.status(statusCode).json({ error: errorMessage });
  }
};
