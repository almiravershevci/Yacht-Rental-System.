// src/validators/authValidator.js
export const validateRegister = ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }
};

export const validateLogin = ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }
};

export const validateVerifyOtp = ({ userId, otp }) => {
  if (!userId || !otp) {
    throw new Error("User ID and OTP are required");
  }
};

export const validateRefresh = ({ refreshToken }) => {
  if (!refreshToken) {
    throw new Error("Refresh token is required");
  }
};

export const validateChangePassword = ({ currentPassword, newPassword }) => {
  if (!currentPassword || !newPassword) {
    throw new Error("Current password and new password are required");
  }
  if (newPassword.length < 6) {
    throw new Error("New password must be at least 6 characters long");
  }
};