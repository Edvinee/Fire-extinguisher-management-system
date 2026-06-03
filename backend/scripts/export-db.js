import 'dotenv/config';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const exportDir = path.join(__dirname, '../database/exports');
const url = process.env.DATABASE_URL;

fs.mkdirSync(exportDir, { recursive: true });

if (!url || !url.startsWith('postgresql')) {
  console.log('DATABASE_URL must be a PostgreSQL connection string');
  process.exit(1);
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const dest = path.join(exportDir, `fems-backup-${timestamp}.sql`);

try {
  execSync(`pg_dump "${url}" -f "${dest}"`, { stdio: 'inherit' });
  console.log(`Database exported to: ${dest}`);
} catch {
  console.log('pg_dump not found. Export manually with:');
  console.log(`  pg_dump "${url.replace(/:[^:@]+@/, ':****@')}" > backup.sql`);
}
