import 'dotenv/config';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

console.log('Applying database schema...');
execSync('npx prisma db push', { cwd: root, stdio: 'inherit' });

console.log('Seeding database...');
execSync('node prisma/seed.js', { cwd: root, stdio: 'inherit' });

console.log('Database ready.');
