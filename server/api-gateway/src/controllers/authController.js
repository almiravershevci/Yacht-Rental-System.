import * as authService from "../services/authService.js";
import {
  validateRegister,
  validateLogin,
  validateRefresh,
  validateVerifyOtp,
  validateChangePassword,
} from "../validators/authValidator.js";
import { logAudit } from "../middleware/auditLog.js";

export const register = async (req, res, next) => {
  try {
    validateRegister(req.body);
    const result = await authService.register(req.body);

    // Log the action
    logAudit("CREATE", "User", {}, result); // No old data for create

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    validateLogin(req.body);
    const result = await authService.login(req.body);

    // Log the login action (optional, depends on your audit needs)
    logAudit("LOGIN", "User", {}, result);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    validateVerifyOtp(req.body);
    const result = await authService.verifyOtp(req.body);

    // Log the action
    logAudit("VERIFY_OTP", "User", {}, result);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    validateRefresh(req.body);
    const result = await authService.refresh(req.body.refreshToken);

    // Log the action
    logAudit("REFRESH_TOKEN", "User", {}, result);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const result = await authService.logout(req.body.refreshToken);

    // Log the action
    logAudit("LOGOUT", "User", {}, result);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    validateChangePassword(req.body);
    
    // Get userId from JWT token (set by authenticateJWT middleware)
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const result = await authService.changePassword(userId, currentPassword, newPassword);

    // Log the action
    logAudit("CHANGE_PASSWORD", "User", { userId }, result);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
