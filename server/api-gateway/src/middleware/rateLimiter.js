// Re-export from enhancedRateLimiter for backward compatibility
// All routes should use the enhanced rate limiters that support admin skip
export { 
  generalRateLimiter, 
  strictRateLimiter, 
  loginRateLimiter,
  createAdminRateLimiter 
} from "./enhancedRateLimiter.js";
