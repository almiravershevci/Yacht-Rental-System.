import express from "express";
import prisma from "../config/prisma.js";
import { verifyInternalService } from "../middleware/internalServiceMiddleware.js";

const router = express.Router();

router.use(verifyInternalService);

/* ================= CREATE PROFILE ================= */
router.post("/create-profile", async (req, res) => {
  const { userId } = req.body;

  const existing = await prisma.userProfile.findUnique({ where: { userId } });
  if (existing) return res.json(existing);

  const profile = await prisma.userProfile.create({
    data: { userId },
  });

  res.status(201).json(profile);
});

/* ================= ADMIN ================= */

router.get("/users", async (_req, res) => {
  const users = await prisma.userProfile.findMany();
  res.json(users);
});

router.patch("/users/:id/status", async (req, res) => {
  const userId = Number(req.params.id);
  const { status } = req.body;

  const updated = await prisma.userProfile.update({
    where: { userId },
    data: { status },
  });

  res.json(updated);
});

/*
 ⚠️ Role belongs to auth-service
*/
router.patch("/users/:id/role", (_req, res) => {
  res.status(501).json({
    message: "User role is managed by auth-service",
  });
});

export default router;
