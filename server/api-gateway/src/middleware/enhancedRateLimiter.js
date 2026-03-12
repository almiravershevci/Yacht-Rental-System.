import Redis from "ioredis";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

// Custom Redis store for express-rate-limit v8
// express-rate-limit v8 uses a Store class with specific methods
class RedisStore {
  constructor(options) {
    this.client = options.client;
    this.prefix = options.prefix || "rl:";
    this.windowMs = options.windowMs || 15 * 60 * 1000;
  }

  async increment(key) {
    const redisKey = `${this.prefix}${key}`;
    const count = await this.client.incr(redisKey);
    
    // Set expiry on first increment
    if (count === 1) {
      const ttlSeconds = Math.ceil(this.windowMs / 1000);
      await this.client.expire(redisKey, ttlSeconds);
    }
    
    return { totalHits: count };
  }

  async decrement(key) {
    const redisKey = `${this.prefix}${key}`;
    await this.client.decr(redisKey);
  }

  async resetKey(key) {
    const redisKey = `${this.prefix}${key}`;
    await this.client.del(redisKey);
  }

  async shutdown() {
    // Don't quit the shared Redis client
    // The client may be used by other parts of the application
  }

  // Optional: reset all keys (useful for testing)
  async resetAll() {
    const keys = await this.client.keys(`${this.prefix}*`);
    if (keys.length > 0) {
      await this.client.del(...keys);
    }
  }
}

/**
 * Enhanced Rate Limiter using Redis for distributed rate limiting
 * Provides better DDoS protection and works across multiple instances
 */

const redis = new Redis(process.env.REDIS_URL || "redis://redis:6379", {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

/**
 * Create enhanced rate limiter with Redis storage
 */
export const createEnhancedRateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes default
  const max = options.max || 100;
  const prefix = options.prefix || "rl:";

  // Try to create Redis store, fallback to in-memory if Redis unavailable
  let store = undefined;
  
  try {
    // Test Redis connection
    redis.ping().then(() => {
      console.log("[Rate Limiter] Redis connection successful, using Redis-based rate limiting");
    }).catch((err) => {
      console.warn("[Rate Limiter] Redis connection failed, using in-memory rate limiting:", err.message);
      store = undefined; // Will use default in-memory store
    });

    // Create Redis store (will be used if Redis is available)
    store = new RedisStore({
      client: redis,
      prefix,
      windowMs,
    });
  } catch (error) {
    console.warn("[Rate Limiter] Error initializing Redis store, using in-memory rate limiting:", error.message);
    store = undefined; // Fallback to in-memory
  }

  return rateLimit({
    store: store, // undefined = in-memory store (default)
    windowMs,
    max,
    message: options.message || "Too many requests from this IP, please try again later.",
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    // Custom handler for rate limit exceeded
    handler: (req, res) => {
      // Log security event
      console.warn(`[Rate Limiter] Rate limit exceeded for IP ${req.ip}`, {
        path: req.path,
        method: req.method,
        userAgent: req.headers["user-agent"],
      });

      res.status(429).json({
        error: "Too many requests",
        message: options.message || "Too many requests from this IP, please try again later.",
        retryAfter: Math.ceil(windowMs / 1000), // seconds
      });
    },
    // Skip successful requests for specific endpoints
    skip: (req) => {
      // Don't rate limit health checks and metrics
      if (req.path === "/health" || req.path === "/metrics" || req.path === "/api-docs") {
        return true;
      }
      // Skip rate limiting for authenticated admin users (they have unlimited access)
      // Check role case-insensitively to handle "ADMIN", "admin", "Admin", etc.
      if (req.user && req.user.role) {
        const role = String(req.user.role).toUpperCase();
        if (role === "ADMIN") {
          return true;
        }
      }
      return false;
    },
    // Custom key generator (can be IP-based or user-based)
    // Use ipKeyGenerator helper for proper IPv6 handling
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise use IP-based key with proper IPv6 handling
      if (req.user?.id) {
        return `user:${req.user.id}`;
      }
      // Use ipKeyGenerator helper for proper IPv6 handling
      return `ip:${ipKeyGenerator(req)}`;
    },
  });
};

/**
 * General rate limiter (1000 requests per 15 minutes)
 * Admin users are exempt from this limit (handled in skip function)
 * This should be applied AFTER authentication so req.user is available
 */
export const generalRateLimiter = createEnhancedRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Very high limit, admins skip anyway
  message: "Too many requests from this IP, please try again after 15 minutes.",
});

/**
 * Strict rate limiter (50 requests per 15 minutes) - for sensitive operations
 * Admin users are exempt from this limit (handled in skip function)
 * This should be applied AFTER authentication so req.user is available
 */
export const strictRateLimiter = createEnhancedRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Increased for better UX, admins skip anyway
  message: "Too many requests from this IP, please try again after 15 minutes.",
  prefix: "rl:strict:",
});

/**
 * Login rate limiter (20 attempts per hour) - applied BEFORE authentication
 * This is for login endpoint only, uses IP-based limiting (no user context)
 */
export const loginRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Increased to allow more login attempts
  message: "Too many login attempts, please try again after an hour.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use IP-based key for login (no user authenticated yet)
    return `login:ip:${ipKeyGenerator(req)}`;
  },
  // Don't skip for login - it's before authentication
  skip: (req) => {
    // Only skip health checks
    if (req.path === "/health" || req.path === "/metrics") {
      return true;
    }
    return false;
  },
});

/**
 * API rate limiter (1000 requests per hour for authenticated users)
 */
export const apiRateLimiter = createEnhancedRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 1000,
  message: "API rate limit exceeded, please try again later.",
  prefix: "rl:api:",
});

/**
 * Admin rate limiter - Higher limits for admin operations (applied AFTER authentication)
 * This should be used in routes where authentication has already run
 */
export const createAdminRateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes default
  const max = options.max || 1000; // Much higher limit for admin operations
  const prefix = options.prefix || "rl:admin:";

  let store = undefined;
  
  try {
    redis.ping().then(() => {
      console.log("[Admin Rate Limiter] Redis connection successful");
    }).catch(() => {
      store = undefined;
    });

    store = new RedisStore({
      client: redis,
      prefix,
      windowMs,
    });
  } catch (error) {
    store = undefined;
  }

  return rateLimit({
    store: store,
    windowMs,
    max,
    message: options.message || "Too many admin requests, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: "Too many requests",
        message: options.message || "Too many admin requests, please try again later.",
        retryAfter: Math.ceil(windowMs / 1000),
      });
    },
    // Skip if user is admin (admins should have unlimited access to their own operations)
    skip: (req) => {
      // If user is authenticated and is admin, skip rate limiting
      // Check role case-insensitively to handle "ADMIN", "admin", "Admin", etc.
      if (req.user && req.user.role) {
        const role = String(req.user.role).toUpperCase();
        if (role === "ADMIN") {
          return true;
        }
      }
      return false;
    },
    keyGenerator: (req) => {
      // Use user ID for authenticated users
      if (req.user?.id) {
        return `admin:user:${req.user.id}`;
      }
      // Use ipKeyGenerator helper for proper IPv6 handling
      return `admin:ip:${ipKeyGenerator(req)}`;
    },
  });
};

export default {
  createEnhancedRateLimiter,
  createAdminRateLimiter,
  generalRateLimiter,
  strictRateLimiter,
  loginRateLimiter,
  apiRateLimiter,
};
