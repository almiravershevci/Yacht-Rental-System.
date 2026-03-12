import { createWorker, JOB_TYPES } from "../../shared/queue/index.js";
import axios from "axios";

/**
 * Email Worker - Processes email jobs
 */

// Email service configuration (you can integrate with SendGrid, AWS SES, etc.)
const EMAIL_SERVICE_URL = process.env.EMAIL_SERVICE_URL || "http://email-service:3005/api/v1/send";

/**
 * Process email job
 */
const processEmailJob = async (job) => {
  const { to, subject, body, html, attachments } = job.data;

  try {
    // In a real implementation, you would:
    // 1. Send email via email service (SendGrid, AWS SES, etc.)
    // 2. For now, we'll just log it
    
    console.log(`[Email Worker] Sending email to ${to}: ${subject}`);
    
    // Example: Send via email service API
    if (EMAIL_SERVICE_URL !== "http://email-service:3005/api/v1/send") {
      await axios.post(EMAIL_SERVICE_URL, {
        to,
        subject,
        body,
        html,
        attachments,
      });
    }

    return { success: true, messageId: `msg_${Date.now()}` };
  } catch (error) {
    console.error(`[Email Worker] Error sending email:`, error.message);
    throw error; // Will trigger retry
  }
};

/**
 * Create email worker
 */
export const createEmailWorker = () => {
  return createWorker(JOB_TYPES.EMAIL, processEmailJob);
};

export default createEmailWorker;
