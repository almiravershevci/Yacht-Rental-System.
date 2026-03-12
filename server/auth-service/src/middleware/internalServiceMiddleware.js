export const verifyInternalService = (req, res, next) => {
  const secret = req.headers["x-internal-secret"];

  if (secret !== process.env.INTERNAL_SERVICE_SECRET) {
    return res.status(403).json({ message: "Forbidden internal request" });
  }

  if (req.headers["x-user-id"]) {
    req.user = { id: Number(req.headers["x-user-id"]) };
  }

  next();
};
