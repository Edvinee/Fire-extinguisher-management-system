# Fixes EPERM on Windows when query_engine-windows.dll.node is locked
Write-Host "Stopping Node processes that may lock Prisma (backend on port 8080)..." -ForegroundColor Yellow

Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

$clientDir = Join-Path $PSScriptRoot "..\node_modules\.prisma\client"
if (Test-Path $clientDir) {
  Write-Host "Removing old Prisma client cache..."
  Remove-Item -Recurse -Force $clientDir -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 2
}

Set-Location (Join-Path $PSScriptRoot "..")
Write-Host "Running prisma generate..." -ForegroundColor Cyan
npx prisma generate

if ($LASTEXITCODE -ne 0) {
  Write-Host ""
  Write-Host "If EPERM persists:" -ForegroundColor Red
  Write-Host "  1. Close ALL terminals running 'npm run dev' or 'node src/index.js'"
  Write-Host "  2. Close Prisma Studio if open"
  Write-Host "  3. Run this terminal as Administrator"
  Write-Host "  4. Temporarily pause Windows Defender for this project folder"
  exit 1
}

Write-Host "Prisma client generated successfully." -ForegroundColor Green
