import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../../generated/prisma/client';
import { DESTINATIONS_SEED } from './destinations.data';

dotenv.config();

const url = process.env.DATABASE_URL as string;

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: url,
    ssl:
      process.env.DATABASE_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false,
  }),
});

async function seed() {
  // 1. Default admin account
  await prisma.user.upsert({
    where: { email: 'admin@caragaexplorer.ph' },
    update: {},
    create: {
      fullName: 'Caraga Explorer Admin',
      email: 'admin@caragaexplorer.ph',
      passwordHash: await bcrypt.hash('Admin12345', 10),
      role: 'admin',
    },
  });
  console.log('Admin user ready: admin@caragaexplorer.ph');

  // 2. Default traveler account for quick testing
  await prisma.user.upsert({
    where: { email: 'traveler@caragaexplorer.ph' },
    update: {},
    create: {
      fullName: 'Juan Dela Cruz',
      email: 'traveler@caragaexplorer.ph',
      passwordHash: await bcrypt.hash('Traveler12345', 10),
      role: 'traveler',
    },
  });
  console.log('Traveler user ready: traveler@caragaexplorer.ph');

  // 3. Upsert all destinations with budget, duration, gallery, and plan
  for (const d of DESTINATIONS_SEED) {
    const data = {
      ...d,
      hiddenGem: d.hiddenGem ?? false,
      gallery: (d.gallery ?? []) as unknown as Prisma.InputJsonValue,
      plan: d.plan as unknown as Prisma.InputJsonValue,
    };
    await prisma.destination.upsert({
      where: { id: d.id },
      update: data,
      create: data,
    });
  }
  console.log(`Seeded ${DESTINATIONS_SEED.length} destinations.`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
