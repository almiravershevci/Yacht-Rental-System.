// src/middleware/authorize.js
export const authorizePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { permissions } = req.user;

    if (!Array.isArray(permissions)) {
      return res.status(403).json({
        error: "Permissions missing from token",
      });
    }

    if (!permissions.includes(permission)) {
      return res.status(403).json({
        error: `Missing permission: ${permission}`,
      });
    }

    next();
  };
};

// Authorize if user has ANY of the provided permissions (OR logic)
export const authorizeAnyPermission = (...allowedPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { permissions } = req.user;

    if (!Array.isArray(permissions)) {
      return res.status(403).json({
        error: "Permissions missing from token",
      });
    }

    const hasPermission = allowedPermissions.some((permission) =>
      permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({
        error: `Missing required permission. Need one of: ${allowedPermissions.join(", ")}`,
      });
    }

    next();
  };
};