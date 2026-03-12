import axios from "axios";

const LOGGING_SERVICE_URL =
  process.env.LOGGING_SERVICE_URL || "http://logging-service:3004/api/v1/logs";

const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

const handleError = (error) => {
  if (error.response) {
    const errorMessage =
      error.response.data?.error ||
      error.response.data?.message ||
      "Logging service error";
    const err = new Error(errorMessage);
    err.status = error.response.status;
    throw err;
  }

  const err = new Error("Logging service unavailable");
  err.status = 503;
  throw err;
};

/**
 * Get logs with filters
 */
export const getLogs = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.service) params.append("service", filters.service);
    if (filters.level) params.append("level", filters.level);
    if (filters.userId) params.append("userId", filters.userId);
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);
    if (filters.limit) params.append("limit", filters.limit);
    if (filters.skip) params.append("skip", filters.skip);

    const queryString = params.toString();
    const url = queryString
      ? `${LOGGING_SERVICE_URL}/query?${queryString}`
      : `${LOGGING_SERVICE_URL}/query`;

    const res = await axios.get(url, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

/**
 * Get log statistics
 */
export const getStatistics = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.service) params.append("service", filters.service);
    if (filters.startDate) params.append("startDate", filters.startDate);
    if (filters.endDate) params.append("endDate", filters.endDate);

    const queryString = params.toString();
    const url = queryString
      ? `${LOGGING_SERVICE_URL}/statistics?${queryString}`
      : `${LOGGING_SERVICE_URL}/statistics`;

    const res = await axios.get(url, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

/**
 * Get logging service health
 */
export const getHealth = async () => {
  try {
    const healthUrl = LOGGING_SERVICE_URL.replace("/api/v1/logs", "/health");
    const res = await axios.get(healthUrl);
    return res.data;
  } catch (err) {
    handleError(err);
  }
};
