import bcrypt from "bcrypt";
import prisma from "./src/config/prisma.js";

async function createAdmin() {
  const password = "Admin123!";
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@gmail.com",
      passwordHash,
      role: "admin",
    },
  });

  console.log("✅ Admin user created successfully:");
  console.log(admin);
  console.log("\nLogin credentials:");
  console.log("Email: admin@gmail.com");
  console.log("Password: Admin123!");
}

createAdmin().finally(() => process.exit());
