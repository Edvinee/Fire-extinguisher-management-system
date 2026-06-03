import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = 5173;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const viteCache = path.join(__dirname, '..', 'node_modules', '.vite');

if (process.platform === 'win32') {
  execSync(
    `powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort ${PORT} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"`,
    { stdio: 'ignore' },
  );
} else {
  try {
    execSync(`lsof -ti:${PORT} | xargs kill -9 2>/dev/null`, { stdio: 'ignore', shell: true });
  } catch {
    // ignore
  }
}

console.log(`Port ${PORT} is free.`);

if (process.argv.includes('--clean') && fs.existsSync(viteCache)) {
  fs.rmSync(viteCache, { recursive: true, force: true });
  console.log('Cleared Vite cache (fixes EPERM on Windows).');
}
