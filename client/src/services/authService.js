import api from "./api";
import axios from "axios";

// Use raw axios for auth endpoints to avoid token interceptor
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

export const authService = {
  // Register a new user
  register: async (userData) => {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      email: userData.email,
      password: userData.password,
      username: userData.username,
      phone: userData.phone,
      dateOfBirth: userData.dob,
    });
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    // Store email from login form for later use
    const loginEmail = credentials.email || credentials.username;
    
    // Use raw axios for login to avoid token interceptor
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: loginEmail,
      password: credentials.password,
    }, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Handle MFA requirement
    if (response.data.mfaRequired) {
      return {
        mfaRequired: true,
        userId: response.data.userId,
      };
    }

    // Store tokens first
    if (response.data.accessToken) {
      localStorage.setItem("accessToken", response.data.accessToken);
    }
    if (response.data.refreshToken) {
      localStorage.setItem("refreshToken", response.data.refreshToken);
    }

    // Fetch user profile after successful login
    if (response.data.accessToken) {
      try {
        // Decode JWT token to get user info (id, email, role)
        const tokenPayload = JSON.parse(atob(response.data.accessToken.split('.')[1]));
        
        // Get email from response, token, or login form (priority order)
        const email = response.data.user?.email || tokenPayload.email || loginEmail;
        
        // Import userService dynamically to avoid circular dependency
        const { userService } = await import("./userService.js");
        let userProfile = {};
        try {
          userProfile = await userService.getMe();
        } catch (profileErr) {
          console.warn("Failed to fetch user profile:", profileErr);
          // Continue with token data only
        }
        
        // Store user info - combine token data (email, role) with profile data (fullName, etc.)
        const userData = {
          id: tokenPayload.id || userProfile.userId || response.data.user?.id,
          email: email, // Email from response, token, or login form
          username: userProfile.fullName || (email ? email.split('@')[0] : null), // Use fullName or email prefix
          fullName: userProfile.fullName,
          role: tokenPayload.role || response.data.user?.role || "USER",
          permissions: tokenPayload.permissions || [],
          ...userProfile, // Include other profile fields
        };
        localStorage.setItem("user", JSON.stringify(userData));
        
        return {
          ...response.data,
          user: userData,
        };
      } catch (err) {
        console.warn("Failed to fetch user profile, using token data only:", err);
        
        // If fetching user fails, decode token to get basic info (id, email, role)
        try {
          const tokenPayload = JSON.parse(atob(response.data.accessToken.split('.')[1]));
          const email = response.data.user?.email || tokenPayload.email || loginEmail;
          const basicUser = {
            id: tokenPayload.id,
            email: email,
            username: email ? email.split('@')[0] : null, // Extract username from email
            role: tokenPayload.role || response.data.user?.role || "USER",
            permissions: tokenPayload.permissions || [],
          };
          localStorage.setItem("user", JSON.stringify(basicUser));
          
          return {
            ...response.data,
            user: basicUser,
          };
        } catch (tokenErr) {
          console.error("Failed to decode token:", tokenErr);
          // Even if everything fails, use login email as fallback
          const fallbackUser = {
            id: null,
            email: loginEmail,
            username: loginEmail ? loginEmail.split('@')[0] : null,
            role: "USER",
            permissions: [],
          };
          localStorage.setItem("user", JSON.stringify(fallbackUser));
          return {
            ...response.data,
            user: fallbackUser,
          };
        }
      }
    }

    return response.data;
  },

  // Logout user
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        // Use api instance here since we might have a token
        await api.post("/auth/logout", { refreshToken });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear local storage regardless of API call success
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    }
  },

  // Verify OTP (if needed)
  verifyOtp: async (userId, otp) => {
    const response = await axios.post(`${API_BASE_URL}/auth/verify-otp`, { userId, otp }, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem("accessToken");
  },
};
