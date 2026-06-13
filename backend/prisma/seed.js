require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const existing = await prisma.user.findUnique({ where: { username: "admin" } });

  if (existing) {
    console.log("Admin user already exists, skipping seed.");
    return;
  }

  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@smartinventory.com",
      password: hashedPassword,
      role: "owner",
    },
  });

  const worker = await prisma.user.create({
    data: {
      username: "worker",
      email: "worker@smartinventory.com",
      password: hashedPassword,
      role: "cashier",
    },
  });

  const manager = await prisma.user.create({
    data: {
      username: "manager",
      email: "manager@smartinventory.com",
      password: hashedPassword,
      role: "manager",
    },
  });

  console.log(`Created admin  (owner):   ${admin.username} / admin123`);
  console.log(`Created manager (manager): ${manager.username} / admin123`);
  console.log(`Created worker  (cashier): ${worker.username} / admin123`);
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
