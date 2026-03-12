import { createWorker, JOB_TYPES } from "../../shared/queue/index.js";
import axios from "axios";

/**
 * Analytics Worker - Generates reports and analytics
 */

const LOGGING_SERVICE_URL = process.env.LOGGING_SERVICE_URL || "http://logging-service:3004/api/v1/logs";
const INTERNAL_SECRET = process.env.INTERNAL_SERVICE_SECRET;

/**
 * Process analytics report job
 */
const processAnalyticsJob = async (job) => {
  const { reportType, dateRange, format, userId, filters } = job.data;

  try {
    console.log(`[Analytics Worker] Generating ${reportType} report for user ${userId}`);

    // Fetch data from logging service
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append("startDate", dateRange.startDate);
    if (dateRange?.endDate) params.append("endDate", dateRange.endDate);
    if (filters?.service) params.append("service", filters.service);
    if (filters?.level) params.append("level", filters.level);

    const queryString = params.toString();
    const url = queryString
      ? `${LOGGING_SERVICE_URL}/statistics?${queryString}`
      : `${LOGGING_SERVICE_URL}/statistics`;

    const response = await axios.get(url, {
      headers: {
        "x-internal-secret": INTERNAL_SECRET,
      },
    });

    const stats = response.data;

    // Generate report based on type
    let reportData;
    switch (reportType) {
      case "system-health":
        reportData = {
          totalRequests: stats.total,
          byService: stats.byService,
          byLevel: stats.byLevel,
          byStatusCode: stats.byStatusCode,
          dateRange,
        };
        break;
      case "error-summary":
        reportData = {
          errors: stats.byLevel.error || 0,
          warnings: stats.byLevel.warn || 0,
          totalLogs: stats.total,
          dateRange,
        };
        break;
      default:
        reportData = stats;
    }

    // In a real implementation, you would:
    // 1. Generate PDF/CSV/Excel report
    // 2. Store report in cloud storage
    // 3. Send report link to user via email
    // 4. For now, we'll just return the data

    return {
      success: true,
      reportType,
      format,
      data: reportData,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`[Analytics Worker] Error generating report:`, error.message);
    throw error; // Will trigger retry
  }
};

/**
 * Create analytics worker
 */
export const createAnalyticsWorker = () => {
  return createWorker(JOB_TYPES.ANALYTICS, processAnalyticsJob);
};

export default createAnalyticsWorker;
