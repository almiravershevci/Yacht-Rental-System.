import logger from "../utils/logger.js";

// Endpoints to exclude from error logging (to prevent loops)
const EXCLUDED_PATHS = [
  "/metrics",
  "/health",
  "/api-docs",
  "/api/v1/logs", // Don't log errors from log submissions
];

export const errorLogger = (err, req, res, next) => {
  // Skip logging for excluded paths
  if (EXCLUDED_PATHS.some((path) => req.originalUrl?.startsWith(path))) {
    return next(err);
  }

  // Only log if response hasn't been sent
  if (!res.headersSent) {
    logger.error(`Error occurred: ${err.message}`, {
      error: err.message,
      stack: err.stack,
      endpoint: req.originalUrl,
      method: req.method,
      userId: req.user?.id,
      ipAddress: req.ip || req.headers["x-forwarded-for"],
    });
  } else {
    // Response already sent, just log
    logger.error(`Error occurred: ${err.message}`, {
      error: err.message,
      stack: err.stack,
      endpoint: req.originalUrl,
      method: req.method,
      userId: req.user?.id,
    });
  }
  
  next(err);
};
