// api-gateway/src/middleware/authMiddleware.js
import jwt from "jsonwebtoken";

export const authenticateJWT = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      role: decoded.role,
      permissions: decoded.permissions, // 🔥 REQUIRED
    };

    next();
  } catch (err) {
    return res.status(401).json({
      error: "Invalid or expired token",
    });
  }
};

// Optional authentication - sets req.user if token is valid, but doesn't fail if no token
export const optionalAuthenticateJWT = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // No token provided, continue without setting req.user
      return next();
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      role: decoded.role,
      permissions: decoded.permissions,
    };

    next();
  } catch (err) {
    // Invalid token, but continue anyway (for anonymous submissions)
    // Don't set req.user, so it will be undefined
    next();
  }
};