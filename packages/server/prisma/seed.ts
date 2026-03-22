import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: "officer@example.com" },
      update: {},
      create: { name: "Alice Chen", email: "officer@example.com", role: Role.CASE_OFFICER },
    }),
    prisma.user.upsert({
      where: { email: "supervisor@example.com" },
      update: {},
      create: { name: "Bob Martinez", email: "supervisor@example.com", role: Role.SUPERVISOR },
    }),
    prisma.user.upsert({
      where: { email: "docteam@example.com" },
      update: {},
      create: { name: "Carol Wong", email: "docteam@example.com", role: Role.DOCUMENT_TEAM },
    }),
    prisma.user.upsert({
      where: { email: "search1@example.com" },
      update: {},
      create: { name: "Dave Patel", email: "search1@example.com", role: Role.SEARCH_TEAM_1 },
    }),
    prisma.user.upsert({
      where: { email: "search2@example.com" },
      update: {},
      create: { name: "Eve Johnson", email: "search2@example.com", role: Role.SEARCH_TEAM_2 },
    }),
    prisma.user.upsert({
      where: { email: "customer@example.com" },
      update: {},
      create: { name: "Frank Lee", email: "customer@example.com", role: Role.CUSTOMER },
    }),
  ]);

  console.log(`Seeded ${users.length} users`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
