import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes('your_password')) {
    console.error('Set DATABASE_URL in backend/.env to your PostgreSQL connection string');
    process.exit(1);
  }
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  const count = await prisma.user.count();
  console.log('PostgreSQL connection OK');
  console.log(`Users in database: ${count}`);
}

main()
  .catch((e) => {
    console.error('Connection failed:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
