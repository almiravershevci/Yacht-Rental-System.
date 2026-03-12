/**
 * Web Application Firewall (WAF) Middleware
 * Protects against common attack patterns
 */

// Common SQL injection patterns (more specific to avoid false positives)
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|SCRIPT)\b\s+.*?[';])/gi, // SQL keywords followed by quote or semicolon
  /(('|"|`)\s*(OR|AND)\s*['"`]?\s*\d+\s*=\s*\d+)/gi, // ' OR '1'='1 pattern
  /(--|\/\*|\*\/|xp_|sp_)/gi, // SQL comments and stored procedures
  /(\bUNION\b.*?\bSELECT\b)/gi, // UNION SELECT patterns
];

// Common XSS patterns
const XSS_PATTERNS = [
  /<script[^>]*>.*?<\/script>/gi,
  /<iframe[^>]*>.*?<\/iframe>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi, // onclick=, onerror=, etc.
  /<img[^>]+src[^>]*=.*javascript:/gi,
];

// Command injection patterns (more specific to avoid false positives)
const COMMAND_INJECTION_PATTERNS = [
  /[;&|`$]/g, // Shell metacharacters (exclude parentheses which are in normal User-Agent)
  /(\b(cat|ls|pwd|whoami|id|uname|ps|kill|rm|mv|cp|chmod|chown)\b)[\s]*[;&|`$]/gi, // Command followed by metacharacter
  /[;&|`$][\s]*(\b(cat|ls|pwd|whoami|id|uname|ps|kill|rm|mv|cp|chmod|chown)\b)/gi, // Metacharacter followed by command
];

// Path traversal patterns
const PATH_TRAVERSAL_PATTERNS = [
  /\.\.(\/|\\)/g, // ../
  /(\/|\\)\.\.(\/|\\)/g,
  /(\/|\\)\.\.(\/|\\)/g, // Double ../../
  /\.\.%2F/gi, // URL-encoded ../
  /\.\.%5C/gi, // URL-encoded ..\
];

/**
 * Check if string contains malicious patterns
 */
function containsMaliciousPattern(value, patterns) {
  if (typeof value !== "string") {
    return false;
  }

  for (const pattern of patterns) {
    if (pattern.test(value)) {
      return true;
    }
  }

  return false;
}

/**
 * Check request for malicious patterns
 */
function checkRequest(req) {
  const checkString = (value, type) => {
    if (typeof value === "string") {
      if (containsMaliciousPattern(value, SQL_INJECTION_PATTERNS)) {
        throw new Error(`Potential SQL injection detected in ${type}`);
      }
      if (containsMaliciousPattern(value, XSS_PATTERNS)) {
        throw new Error(`Potential XSS detected in ${type}`);
      }
      if (containsMaliciousPattern(value, COMMAND_INJECTION_PATTERNS)) {
        throw new Error(`Potential command injection detected in ${type}`);
      }
      if (containsMaliciousPattern(value, PATH_TRAVERSAL_PATTERNS)) {
        throw new Error(`Potential path traversal detected in ${type}`);
      }
    }
  };

  // Check body
  if (req.body) {
    const bodyStr = JSON.stringify(req.body);
    checkString(bodyStr, "request body");
  }

  // Check query parameters
  if (req.query) {
    for (const [key, value] of Object.entries(req.query)) {
      checkString(String(value), `query parameter: ${key}`);
    }
  }

  // Check route parameters
  if (req.params) {
    for (const [key, value] of Object.entries(req.params)) {
      checkString(String(value), `route parameter: ${key}`);
    }
  }

  // Check headers (especially User-Agent and Referer which can be manipulated)
  // Only check for XSS and path traversal in headers (not command injection)
  if (req.headers["user-agent"]) {
    const ua = req.headers["user-agent"];
    if (containsMaliciousPattern(ua, SQL_INJECTION_PATTERNS)) {
      throw new Error(`Potential SQL injection detected in User-Agent header`);
    }
    if (containsMaliciousPattern(ua, XSS_PATTERNS)) {
      throw new Error(`Potential XSS detected in User-Agent header`);
    }
    if (containsMaliciousPattern(ua, PATH_TRAVERSAL_PATTERNS)) {
      throw new Error(`Potential path traversal detected in User-Agent header`);
    }
    // Don't check command injection for User-Agent as it legitimately contains parentheses
  }
  if (req.headers.referer) {
    const ref = req.headers.referer;
    if (containsMaliciousPattern(ref, SQL_INJECTION_PATTERNS)) {
      throw new Error(`Potential SQL injection detected in Referer header`);
    }
    if (containsMaliciousPattern(ref, XSS_PATTERNS)) {
      throw new Error(`Potential XSS detected in Referer header`);
    }
    if (containsMaliciousPattern(ref, PATH_TRAVERSAL_PATTERNS)) {
      throw new Error(`Potential path traversal detected in Referer header`);
    }
    // Don't check command injection for Referer as it's a URL
  }
}

/**
 * Safe routes that don't need WAF protection (system/health endpoints)
 */
const SAFE_ROUTES = [
  "/health",
  "/metrics",
  "/api-docs",
];

/**
 * WAF Middleware
 */
export const wafMiddleware = (req, res, next) => {
  // Skip WAF for safe routes
  if (SAFE_ROUTES.includes(req.path)) {
    return next();
  }

  // Skip WAF for multipart/form-data (file uploads) - multer will handle validation
  const contentType = req.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    return next();
  }

  try {
    // Check payload size (prevent DoS via large payloads)
    const contentLength = req.get("content-length");
    if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) {
      // 10MB limit
      return res.status(413).json({
        error: "Payload too large. Maximum size is 10MB.",
      });
    }

    // Check for malicious patterns
    checkRequest(req);

    next();
  } catch (error) {
    // Log security threat
    console.warn(`[WAF] Security threat detected: ${error.message}`, {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userAgent: req.headers["user-agent"],
    });

    res.status(400).json({
      error: "Invalid request detected",
      message: "Request contains potentially malicious content",
    });
  }
};
