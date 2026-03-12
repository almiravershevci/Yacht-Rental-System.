import prisma from "../config/prisma.js";

export const listUsers = async (req, res) => {
  try {
    console.log("[AUTH-SERVICE] listUsers controller hit");
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    res.json(users);
  } catch (err) {
    console.error("[LIST USERS]", err);
    res.status(500).json({ error: "Failed to list users" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    console.log("[AUTH-SERVICE] updateUserRole controller hit");
    const { role } = req.body;

    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { role },
    });

    res.json(user);
  } catch (err) {
    console.error("[UPDATE ROLE]", err);
    res.status(400).json({ error: "Failed to update role" });
  }
};
