import { spawn, execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.join(__dirname, '..');

const PORTS = [8080, 8081, 8082, 8083, 8084, 8085, 8086];

const services = [
  { name: 'auth-service', script: 'services/auth-service/server.js', port: 8081 },
  { name: 'user-service', script: 'services/user-service/server.js', port: 8082 },
  { name: 'extinguisher-service', script: 'services/extinguisher-service/server.js', port: 8083 },
  { name: 'inspection-service', script: 'services/inspection-service/server.js', port: 8084 },
  { name: 'reporting-service', script: 'services/reporting-service/server.js', port: 8085 },
  { name: 'notification-service', script: 'services/notification-service/server.js', port: 8086 },
  { name: 'api-gateway', script: 'services/gateway/server.js', port: 8080 },
];

const children = [];

function freePorts() {
  console.log('Freeing ports 8080-8086 (stopping old instances)...');
  if (process.platform === 'win32') {
    const portList = PORTS.join(',');
    try {
      execSync(
        `powershell -NoProfile -Command "$ports = @(${portList}); foreach ($p in $ports) { Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"`,
        { stdio: 'ignore' },
      );
    } catch {
      // ignore — ports may already be free
    }
  } else {
    for (const port of PORTS) {
      try {
        execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null`, { stdio: 'ignore', shell: true });
      } catch {
        // ignore
      }
    }
  }
  console.log('Ports cleared.\n');
}

function startService({ name, script, port }) {
  const scriptPath = path.join(backendRoot, script);
  const child = spawn(process.execPath, [scriptPath], {
    cwd: backendRoot,
    env: { ...process.env, PORT: String(port) },
    stdio: 'inherit',
    windowsHide: true,
  });
  child.on('exit', (code) => {
    if (code !== 0) console.error(`${name} exited with code ${code}`);
  });
  children.push(child);
  console.log(`Started ${name} on port ${port}`);
}

function shutdown() {
  children.forEach((c) => {
    try {
      c.kill('SIGTERM');
    } catch {
      // ignore
    }
  });
  freePorts();
  process.exit();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

freePorts();

setTimeout(() => {
  console.log('Starting TZW FEMS microservices...\n');
  console.log('Press Ctrl+C to stop all services.\n');
  services.forEach((s, i) => {
    setTimeout(() => startService(s), i * 500);
  });
}, 1500);
