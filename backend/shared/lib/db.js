import prisma from './prisma.js';

export async function connectDatabase() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  const url = process.env.DATABASE_URL || '';
  const masked = url.replace(/:([^:@]+)@/, ':****@');
  console.log(`Database connected (PostgreSQL): ${masked.split('?')[0]}`);
  return true;
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
}
