export const errorHandler = (err, req, res, next) => {
  console.error("[Contact Service Error]", err);

  switch (err.message) {
    case "CONTACT_NOT_FOUND":
      return res.status(404).json({
        error: "Contact inquiry not found",
      });

    case "INVALID_CONTACT_STATUS":
      return res.status(400).json({
        error: "Invalid contact status for this operation",
      });

    case "MISSING_REQUIRED_FIELDS":
      return res.status(400).json({
        error: "Missing required contact fields",
      });

    case "INVALID_EMAIL":
      return res.status(400).json({
        error: "Invalid email address",
      });

    default:
      return res.status(500).json({
        error: "Internal server error",
      });
  }
};
