export const errorHandler = (err, req, res, next) => {
  console.error("[Logging Service Error]", err);

  return res.status(500).json({
    error: "Internal server error",
  });
};
