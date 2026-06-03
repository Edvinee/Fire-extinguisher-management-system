import { execSync } from 'child_process';

const PORTS = [8080, 8081, 8082, 8083, 8084, 8085, 8086];

console.log('Stopping processes on ports 8080-8086...');

if (process.platform === 'win32') {
  const portList = PORTS.join(',');
  execSync(
    `powershell -NoProfile -Command "$ports = @(${portList}); foreach ($p in $ports) { Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"`,
    { stdio: 'inherit' },
  );
} else {
  for (const port of PORTS) {
    try {
      execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null`, { stdio: 'ignore', shell: true });
    } catch {
      // ignore
    }
  }
}

console.log('Done. Ports 8080-8086 are free.');
