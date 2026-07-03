<#
Labor Arbitration AI Platform - PowerShell Startup Script
#>

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "     Labor Arbitration AI Platform" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

$currentDir = Get-Location
Write-Host "[DEBUG] Current directory: $currentDir" -ForegroundColor Gray

Write-Host "[DEBUG] Checking Node.js installation..." -ForegroundColor Gray
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Node.js is not installed or not in PATH" -ForegroundColor Red
        Write-Host "Please install Node.js and add it to PATH" -ForegroundColor Red
        Read-Host "Press Enter to exit..."
        exit 1
    }
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Error checking Node.js: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit 1
}

Write-Host ""

if (-not (Test-Path "node_modules")) {
    Write-Host "[INFO] First run detected, installing dependencies..." -ForegroundColor Yellow
    Write-Host ""
    npm install --legacy-peer-deps
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit..."
        exit 1
    }
    Write-Host "[SUCCESS] Dependencies installed successfully" -ForegroundColor Green
    Write-Host ""
}

Write-Host "[INFO] Cleaning up occupied ports..." -ForegroundColor Yellow
$ports = @(3001, 5173, 5174)
foreach ($port in $ports) {
    $processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Where-Object { $_.State -eq 'Listen' }
    if ($processes) {
        foreach ($proc in $processes) {
            Write-Host "[INFO] Stopping process on port $port (PID: $($proc.OwningProcess))" -ForegroundColor Yellow
            try {
                Stop-Process -Id $proc.OwningProcess -Force -ErrorAction SilentlyContinue
            } catch {
                Write-Host "[WARN] Failed to stop process $($proc.OwningProcess): $_" -ForegroundColor Red
            }
        }
    }
}
Write-Host "[SUCCESS] Port cleanup completed" -ForegroundColor Green
Write-Host ""

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "         Startup Information" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173 (or assigned port)" -ForegroundColor White
Write-Host "Backend:  http://localhost:3001" -ForegroundColor White
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[INFO] Starting services..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

npm run dev

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[ERROR] Failed to start services" -ForegroundColor Red
    Write-Host "Please check:" -ForegroundColor Red
    Write-Host "1. Node.js is properly installed" -ForegroundColor Red
    Write-Host "2. Network connection is working" -ForegroundColor Red
    Write-Host "3. Ports are not occupied by other programs" -ForegroundColor Red
} else {
    Write-Host "[SUCCESS] Services stopped normally" -ForegroundColor Green
}

Write-Host ""
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "         Services Stopped" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Read-Host "Press Enter to exit..."