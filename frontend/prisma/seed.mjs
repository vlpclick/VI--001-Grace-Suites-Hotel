import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

for (const file of ['.env.local', '.env']) {
  const fullPath = path.resolve(process.cwd(), file);
  if (fs.existsSync(fullPath) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(fullPath);
  }
}

const prisma = new PrismaClient();

const catalogUrl = new URL('../src/data/room-catalog.json', import.meta.url);
const catalog = JSON.parse(await readFile(fileURLToPath(catalogUrl), 'utf8'));

function inventoryFromEnv(name) {
  const raw = process.env[name] ?? '0';
  const inventory = Number(raw);
  if (!Number.isSafeInteger(inventory) || inventory < 0) {
    throw new Error(`${name} must be a non-negative integer.`);
  }
  return inventory;
}

const rooms = catalog.map(({ inventoryEnv, ...room }) => ({
  ...room,
  inventoryCount: inventoryFromEnv(inventoryEnv),
}));

try {
  for (const room of rooms) {
    await prisma.room.upsert({
      where: { slug: room.slug },
      update: room,
      create: room,
    });
  }

  await prisma.hotelInfo.upsert({
    where: { id: 'main' },
    update: { name: 'Grace Suites Hotel', currency: 'INR' },
    create: { id: 'main', name: 'Grace Suites Hotel', currency: 'INR' },
  });

  console.log(`Seeded ${rooms.length} room categories and hotel settings.`);
} finally {
  await prisma.$disconnect();
}
