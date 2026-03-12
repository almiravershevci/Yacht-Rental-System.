import logger from "../utils/logger.js";

export const logAudit = (action, resource, oldData, newData) => {
  const message = `${action} performed on ${resource} 
    Old Data: ${JSON.stringify(oldData)} 
    New Data: ${JSON.stringify(newData)}`;

  logger.info(message);
};
