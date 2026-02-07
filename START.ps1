# Voice-Based Mock Interview Agent - Quick Start Script
# Run with: powershell -ExecutionPolicy Bypass -File START.ps1

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Voice-Based Mock Interview Agent" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = Get-Location

Write-Host "[1/2] Starting Backend Server..." -ForegroundColor Yellow
Write-Host ""

# Start backend in new PowerShell window
$backendPath = Join-Path $projectRoot "backend"
$backendScript = @"
cd '$backendPath'
.\venv\Scripts\Activate.ps1
python main.py
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript -WindowStyle Normal

# Wait for backend to start
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "[2/2] Starting Frontend Server..." -ForegroundColor Yellow
Write-Host ""

# Start frontend in new PowerShell window
$frontendPath = Join-Path $projectRoot "frontend"
$frontendScript = @"
cd '$frontendPath'
node server.js
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript -WindowStyle Normal

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "✅ Both servers started!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Open your browser and go to:" -ForegroundColor Cyan
Write-Host "   http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  Keep the terminal windows open while using the application" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to exit"
