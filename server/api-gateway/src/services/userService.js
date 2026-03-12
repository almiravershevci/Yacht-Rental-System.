// src/services/userService.js
import axios from "axios";

const USER_PROFILE_SERVICE =
  process.env.USER_SERVICE_URL || "http://user-service:3002/api/v1";

const AUTH_ADMIN_BASE =
  process.env.AUTH_SERVICE_ADMIN_URL || "http://auth-service:3001/api/v1/users";

const authHeaders = (authHeader) => ({
  Authorization: authHeader,
});

const internalHeaders = (userId) => ({
  "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET,
  ...(userId && { "x-user-id": userId }),
});

const handleError = (error) => {
  if (error.response) {
    // For 429 errors, create a special error that can be handled gracefully (don't log)
    if (error.response.status === 429) {
      const rateLimitError = new Error("Rate limit exceeded - user service temporarily unavailable");
      rateLimitError.status = 429;
      rateLimitError.isRateLimit = true;
      throw rateLimitError;
    }
    // Only log non-429, non-404 errors to reduce spam
    if (error.response.status !== 404) {
      console.error("[User Service Error]", {
        status: error.response.status,
        message: error.response.data?.error || error.response.data?.message,
        path: error.config?.url,
      });
    }
    const serviceError = new Error(error.response.data?.error || error.response.data?.message || "User service error");
    serviceError.status = error.response.status;
    throw serviceError;
  }
  const networkError = new Error("Service unavailable");
  networkError.status = 503;
  throw networkError;
};

/* ================= USER PROFILE ================= */

export const getMe = async (userId) => {
  const res = await axios.get(`${USER_PROFILE_SERVICE}/me`, {
    headers: internalHeaders(userId),
  });
  return res.data;
};

export const updateMe = async (userId, data) => {
  const res = await axios.put(`${USER_PROFILE_SERVICE}/me`, data, {
    headers: internalHeaders(userId),
  });
  return res.data;
};

export const getUserById = async (id) => {
  try {
    const res = await axios.get(`${USER_PROFILE_SERVICE}/users/${id}`, {
      headers: internalHeaders(),
    });
    return res.data;
  } catch (error) {
    // Handle and re-throw so caller can handle gracefully
    handleError(error); // This will throw, so we don't need to return
  }
};

/* ================= ADMIN (AUTH SERVICE) ================= */

export const listUsers = async (authHeader) => {
  const res = await axios.get(`${AUTH_ADMIN_BASE}`, {
    headers: authHeaders(authHeader),
  });
  return res.data;
};

export const updateUserRole = async (id, role, authHeader) => {
  const res = await axios.patch(
    `${AUTH_ADMIN_BASE}/${id}/role`,
    { role },
    { headers: authHeaders(authHeader) }
  );
  return res.data;
};
