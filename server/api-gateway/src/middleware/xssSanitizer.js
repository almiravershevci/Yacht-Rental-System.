import xss from "xss";

/**
 * XSS Protection Middleware
 * Sanitizes all string inputs to prevent XSS attacks
 * Note: In Express 5.x, req.query and req.params are read-only properties
 * We only sanitize req.body here. Query params and route params are protected by WAF middleware
 */
export const xssSanitizer = (req, res, next) => {
  try {
    // Skip sanitization for multipart/form-data (file uploads handled by multer)
    // Express.json() doesn't parse multipart, so req.body might be empty or unparsed
    const contentType = req.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      return next();
    }

    // Sanitize request body (mutable in Express)
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeObject(req.body);
    }

    // Note: req.query and req.params are read-only in Express 5.x
    // They are protected by WAF middleware which detects XSS patterns
    // If you need to sanitize query params, do it at the point of use in controllers

    next();
  } catch (error) {
    // If sanitization fails, log but don't block the request
    console.warn("[XSS Sanitizer] Error during sanitization:", error.message);
    next();
  }
};

/**
 * Recursively sanitize object values
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) =>
      typeof item === "string" ? xss(item) : sanitizeObject(item)
    );
  }

  if (typeof obj === "string") {
    return xss(obj);
  }

  if (typeof obj === "object") {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Skip file uploads and binary data
      if (value && typeof value === "object" && value.constructor === Object && !(value instanceof Buffer)) {
        sanitized[key] = sanitizeObject(value);
      } else if (typeof value === "string") {
        sanitized[key] = xss(value);
      } else {
        sanitized[key] = value; // Preserve non-string values (numbers, booleans, etc.)
      }
    }
    return sanitized;
  }

  return obj;
}
