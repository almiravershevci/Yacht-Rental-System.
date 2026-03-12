const errorHandler = (err, req, res, next) => {
  // Reduce verbose logging - only log unexpected errors, not validation/rate limit errors
  if (err.status !== 400 && err.status !== 429 && err.name !== "ValidationError") {
    console.error("[API GATEWAY ERROR]", {
      message: err.message,
      status: err.status,
      path: req.path,
      method: req.method,
    });
  }

  // ✅ Forward business errors from services
  if (err.status) {
    return res.status(err.status).json({
      error: err.message,
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === "UnauthorizedError") {
    return res.status(401).json({ error: "Invalid Token" });
  }

  res.status(500).json({
    message: "Something went wrong!",
    error: err.message,
  });
};

export default errorHandler;
