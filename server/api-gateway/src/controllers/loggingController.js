import * as loggingService from "../services/loggingService.js";

/**
 * Get logs with filters (Admin only)
 */
export const getLogs = async (req, res, next) => {
  try {
    const filters = {
      service: req.query.service,
      level: req.query.level,
      userId: req.query.userId ? parseInt(req.query.userId) : undefined,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      limit: req.query.limit ? parseInt(req.query.limit) : 100,
      skip: req.query.skip ? parseInt(req.query.skip) : 0,
    };

    const logs = await loggingService.getLogs(filters);
    res.status(200).json(logs);
  } catch (err) {
    next(err);
  }
};

/**
 * Get log statistics (Admin only)
 */
export const getStatistics = async (req, res, next) => {
  try {
    const filters = {
      service: req.query.service,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };

    const stats = await loggingService.getStatistics(filters);
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
};

/**
 * Get logging service health
 */
export const getHealth = async (req, res, next) => {
  try {
    const health = await loggingService.getHealth();
    res.status(200).json(health);
  } catch (err) {
    next(err);
  }
};
