/**
 * Background Job Definitions
 */

import { addJob, JOB_TYPES } from "./index.js";

/**
 * Send email job
 * @param {object} emailData - Email data (to, subject, body, etc.)
 * @param {object} options - Job options
 */
export const sendEmailJob = async (emailData, options = {}) => {
  return addJob(
    JOB_TYPES.EMAIL,
    "send-email",
    {
      to: emailData.to,
      subject: emailData.subject,
      body: emailData.body,
      html: emailData.html,
      attachments: emailData.attachments,
    },
    options
  );
};

/**
 * Process file job (image resizing, format conversion, etc.)
 * @param {object} fileData - File data (url, operations, etc.)
 * @param {object} options - Job options
 */
export const processFileJob = async (fileData, options = {}) => {
  return addJob(
    JOB_TYPES.FILE_PROCESSING,
    "process-file",
    {
      fileUrl: fileData.fileUrl,
      operations: fileData.operations, // resize, convert, etc.
      outputFormat: fileData.outputFormat,
      destination: fileData.destination,
    },
    options
  );
};

/**
 * Generate analytics report job
 * @param {object} reportData - Report data (type, dateRange, format, etc.)
 * @param {object} options - Job options
 */
export const generateReportJob = async (reportData, options = {}) => {
  return addJob(
    JOB_TYPES.ANALYTICS,
    "generate-report",
    {
      reportType: reportData.reportType,
      dateRange: reportData.dateRange,
      format: reportData.format || "pdf",
      userId: reportData.userId,
      filters: reportData.filters,
    },
    options
  );
};

/**
 * Send notification job
 * @param {object} notificationData - Notification data
 * @param {object} options - Job options
 */
export const sendNotificationJob = async (notificationData, options = {}) => {
  return addJob(
    JOB_TYPES.EMAIL,
    "send-notification",
    {
      userId: notificationData.userId,
      type: notificationData.type,
      title: notificationData.title,
      message: notificationData.message,
      channel: notificationData.channel || "email",
    },
    options
  );
};

export default {
  sendEmailJob,
  processFileJob,
  generateReportJob,
  sendNotificationJob,
};
