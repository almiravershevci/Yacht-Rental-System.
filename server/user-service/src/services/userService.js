import prisma from "../config/prisma.js";

export const getProfile = async (userId) => {
  return await prisma.userProfile.findUnique({
    where: { userId },
  });
};

export const updateProfile = async (userId, data) => {
  return await prisma.userProfile.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
};
