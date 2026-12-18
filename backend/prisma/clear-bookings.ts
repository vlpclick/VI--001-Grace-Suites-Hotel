import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

for (const filename of [".env.local", ".env"]) {
  const filePath = path.resolve(__dirname, "..", filename);
  if (fs.existsSync(filePath)) {
    dotenv.config({ path: filePath });
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set to run clear-bookings.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.booking.deleteMany({});
  console.log(`Successfully deleted ${result.count} bookings from database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
