import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const email = process.argv[2] || 'isimbihyguette07@gmail.com';
const prisma = new PrismaClient();

const user = await prisma.user.findUnique({ where: { email } });
if (!user) {
  console.log('User not found:', email);
  process.exit(1);
}

console.log('emailVerified:', user.emailVerified);
console.log('token exists:', Boolean(user.verificationToken));

if (user.verificationToken) {
  const token = user.verificationToken;
  const urls = [
    `http://localhost:5173/verify-email?token=${encodeURIComponent(token)}`,
    `http://localhost:8080/verify-email?token=${encodeURIComponent(token)}`,
    `http://localhost:8080/api/v1/auth/verify-email?token=${encodeURIComponent(token)}`,
  ];
  console.log('\nOpen in browser:', urls[0]);
  for (const url of urls) {
    const r = await fetch(url, { redirect: 'manual' });
    console.log(url, '->', r.status, r.headers.get('location') || '');
  }
  const post = await fetch('http://localhost:5173/api/v1/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  console.log('\nPOST verify:', post.status, await post.text());
}

await prisma.$disconnect();
