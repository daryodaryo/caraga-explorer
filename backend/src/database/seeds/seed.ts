import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { DESTINATIONS_SEED } from './destinations.data';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === 'true'
      ? { rejectUnauthorized: false }
      : false,
  entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
  synchronize: false,
});

async function seed() {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository('User');
  const destinationRepo = AppDataSource.getRepository('Destination');

  // 1. Seed default admin account
  const adminEmail = 'admin@caragaexplorer.ph';
  const existingAdmin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin12345', 10);
    await userRepo.save(
      userRepo.create({
        fullName: 'Caraga Explorer Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin',
      }),
    );
    console.log('Seeded admin user:', adminEmail);
  } else {
    console.log('Admin user already exists:', adminEmail);
  }

  // 2. Seed default traveler account for quick testing
  const travelerEmail = 'traveler@caragaexplorer.ph';
  const existingTraveler = await userRepo.findOne({ where: { email: travelerEmail } });
  if (!existingTraveler) {
    const passwordHash = await bcrypt.hash('Traveler12345', 10);
    await userRepo.save(
      userRepo.create({
        fullName: 'Juan Dela Cruz',
        email: travelerEmail,
        passwordHash,
        role: 'traveler',
      }),
    );
    console.log('Seeded traveler user:', travelerEmail);
  } else {
    console.log('Traveler user already exists:', travelerEmail);
  }

  // 3. Upsert all 28 destinations with budget, duration, gallery, and plan
  await destinationRepo.upsert(DESTINATIONS_SEED, ['id']);
  console.log(`Seeded ${DESTINATIONS_SEED.length} destinations with budgets and plans.`);

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
