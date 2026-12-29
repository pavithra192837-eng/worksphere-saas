import { prisma } from "./config/prisma.js";

async function main() {
  const companyCount = await prisma.company.count();
  const userCount = await prisma.user.count();

  console.log("Database connected successfully!");
  console.log("Companies:", companyCount);
  console.log("Users:", userCount);
}

main()
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });