// src/services/authService.js
import axios from "axios";

const AUTH_BASE =
  process.env.AUTH_SERVICE_AUTH_URL || "http://auth-service:3001/api/v1/auth";

const handleError = (error) => {
  if (error.response) {
    // Only log non-validation errors to reduce spam
    if (error.response.status >= 500 || error.response.status === 403) {
      console.error("[AUTH SERVICE ERROR]", {
        status: error.response.status,
        message: error.response.data?.error || error.response.data?.message,
        path: error.config?.url,
      });
    }
    const err = new Error(error.response.data?.error || error.response.data?.message || "Auth service error");
    err.status = error.response.status;
    throw err;
  }
  throw new Error("Auth service unavailable");
};

/* ================= AUTH ================= */

export const register = async (data) => {
  try {
    const res = await axios.post(`${AUTH_BASE}/register`, data);
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const login = async (data) => {
  try {
    const res = await axios.post(`${AUTH_BASE}/login`, data);
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const verifyOtp = async (data) => {
  try {
    const res = await axios.post(`${AUTH_BASE}/verify-otp`, data);
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const refresh = async (refreshToken) => {
  try {
    const res = await axios.post(`${AUTH_BASE}/refresh`, { refreshToken });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const logout = async (refreshToken) => {
  try {
    const res = await axios.post(`${AUTH_BASE}/logout`, { refreshToken });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  try {
    const res = await axios.post(
      `${AUTH_BASE}/change-password`,
      { userId, currentPassword, newPassword },
      {
        headers: { "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET },
      }
    );
    return res.data;
  } catch (err) {
    handleError(err);
  }
};
