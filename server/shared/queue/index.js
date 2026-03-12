import { Queue, Worker } from "bullmq";
import Redis from "ioredis";

/**
 * Redis Queue Configuration
 */
const redisConnection = new Redis(process.env.REDIS_URL || "redis://redis:6379", {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

/**
 * Queue instances
 */
export const emailQueue = new Queue("email", { connection: redisConnection });
export const fileProcessingQueue = new Queue("file-processing", { connection: redisConnection });
export const analyticsQueue = new Queue("analytics", { connection: redisConnection });

/**
 * Job types
 */
export const JOB_TYPES = {
  EMAIL: "email",
  FILE_PROCESSING: "file-processing",
  ANALYTICS: "analytics",
};

/**
 * Add job to queue
 * @param {string} queueName - Queue name
 * @param {string} jobType - Job type
 * @param {object} data - Job data
 * @param {object} options - Job options (delay, attempts, etc.)
 * @returns {Promise<Job>} Job instance
 */
export const addJob = async (queueName, jobType, data, options = {}) => {
  let queue;
  
  switch (queueName) {
    case JOB_TYPES.EMAIL:
      queue = emailQueue;
      break;
    case JOB_TYPES.FILE_PROCESSING:
      queue = fileProcessingQueue;
      break;
    case JOB_TYPES.ANALYTICS:
      queue = analyticsQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  const job = await queue.add(jobType, data, {
    attempts: options.attempts || 3,
    backoff: {
      type: "exponential",
      delay: options.delay || 2000,
    },
    removeOnComplete: {
      age: 24 * 3600, // Keep completed jobs for 24 hours
      count: 1000, // Keep last 1000 jobs
    },
    removeOnFail: {
      age: 7 * 24 * 3600, // Keep failed jobs for 7 days
    },
    ...options,
  });

  return job;
};

/**
 * Create worker for queue
 * @param {string} queueName - Queue name
 * @param {function} processor - Job processor function
 * @returns {Worker} Worker instance
 */
export const createWorker = (queueName, processor) => {
  let queue;
  
  switch (queueName) {
    case JOB_TYPES.EMAIL:
      queue = emailQueue;
      break;
    case JOB_TYPES.FILE_PROCESSING:
      queue = fileProcessingQueue;
      break;
    case JOB_TYPES.ANALYTICS:
      queue = analyticsQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  const worker = new Worker(queue.name, processor, {
    connection: redisConnection,
    concurrency: 5, // Process 5 jobs concurrently
    removeOnComplete: {
      age: 24 * 3600,
      count: 1000,
    },
    removeOnFail: {
      age: 7 * 24 * 3600,
    },
  });

  worker.on("completed", (job) => {
    console.log(`[Queue] Job ${job.id} completed in queue ${queueName}`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[Queue] Job ${job?.id} failed in queue ${queueName}:`, err.message);
  });

  return worker;
};

/**
 * Get job status
 * @param {string} queueName - Queue name
 * @param {string} jobId - Job ID
 * @returns {Promise<object>} Job status
 */
export const getJobStatus = async (queueName, jobId) => {
  let queue;
  
  switch (queueName) {
    case JOB_TYPES.EMAIL:
      queue = emailQueue;
      break;
    case JOB_TYPES.FILE_PROCESSING:
      queue = fileProcessingQueue;
      break;
    case JOB_TYPES.ANALYTICS:
      queue = analyticsQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  const job = await queue.getJob(jobId);
  
  if (!job) {
    return null;
  }

  const state = await job.getState();
  const progress = job.progress;

  return {
    id: job.id,
    name: job.name,
    data: job.data,
    state,
    progress,
    attemptsMade: job.attemptsMade,
    failedReason: job.failedReason,
    createdAt: new Date(job.timestamp),
    processedAt: job.processedOn ? new Date(job.processedOn) : null,
    finishedAt: job.finishedOn ? new Date(job.finishedOn) : null,
  };
};

/**
 * Get queue statistics
 * @param {string} queueName - Queue name
 * @returns {Promise<object>} Queue stats
 */
export const getQueueStats = async (queueName) => {
  let queue;
  
  switch (queueName) {
    case JOB_TYPES.EMAIL:
      queue = emailQueue;
      break;
    case JOB_TYPES.FILE_PROCESSING:
      queue = fileProcessingQueue;
      break;
    case JOB_TYPES.ANALYTICS:
      queue = analyticsQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  const [waiting, active, completed, failed, delayed] = await Promise.all([
    queue.getWaitingCount(),
    queue.getActiveCount(),
    queue.getCompletedCount(),
    queue.getFailedCount(),
    queue.getDelayedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + completed + failed + delayed,
  };
};

export default {
  addJob,
  createWorker,
  getJobStatus,
  getQueueStats,
  emailQueue,
  fileProcessingQueue,
  analyticsQueue,
  JOB_TYPES,
};
