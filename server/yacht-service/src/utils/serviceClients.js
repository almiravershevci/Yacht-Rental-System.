import axios from "axios";

export const userService = axios.create({
  baseURL: process.env.USER_SERVICE_URL || "http://user-service:3002",
  timeout: 5000,
  headers: {
    "x-service-secret": process.env.INTERNAL_SERVICE_SECRET,
  },
});
