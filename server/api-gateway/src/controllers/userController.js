import * as userService from "../services/userService.js";
import {
  validateUpdateMe,
  validateUpdateRole,
} from "../validators/userValidator.js";
import { logAudit } from "../middleware/auditLog.js";

/* ================= USER ================= */

export const getMe = async (req, res, next) => {
  try {
    const result = await userService.getMe(req.user.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    validateUpdateMe(req.body);
    const result = await userService.updateMe(req.user.id, req.body);
    logAudit("UPDATE", "UserProfile", {}, result);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/* ================= ADMIN ================= */

export const listUsers = async (req, res, next) => {
  try {
    const result = await userService.listUsers(req.headers.authorization);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const result = await userService.getUserById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    validateUpdateRole(req.body);
    const result = await userService.updateUserRole(
      req.params.id,
      req.body.role,
      req.headers.authorization
    );
    logAudit("UPDATE_ROLE", "User", {}, result);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
