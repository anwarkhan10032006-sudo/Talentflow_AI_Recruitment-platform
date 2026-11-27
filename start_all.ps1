# Talentflow One-Click Startup Script (PowerShell)
# Starts MongoDB, Backend Server (port 5000), and Frontend Client (port 5173)

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "   🚀 STARTING TALENTFLOW AI PLATFORM" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan

# 1. Check or Start MongoDB
$mongoRunning = Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -WarningAction SilentlyContinue
if (-not $mongoRunning.TcpTestSucceeded) {
    Write-Host "📦 Starting local MongoDB engine..." -ForegroundColor Yellow
    $mongoBin = "$env:USERPROFILE\.cache\mongodb-binaries\mongod-x64-win32-7.0.24.exe"
    $dataPath = Join-Path $PSScriptRoot "server\mongo-data"
    
    if (Test-Path $mongoBin) {
        Start-Process -FilePath $mongoBin -ArgumentList "--dbpath `"$dataPath`" --port 27017" -WindowStyle Minimized
        Start-Sleep -Seconds 2
        Write-Host "✅ MongoDB started on port 27017" -ForegroundColor Green
    } else {
        Write-Host "⚠️ MongoDB binary not found at default cache path. Ensure mongod is running." -ForegroundColor Red
    }
} else {
    Write-Host "✅ MongoDB already active on port 27017" -ForegroundColor Green
}

# 2. Launch Development Servers
Write-Host "⚡ Launching Backend (5000) & Frontend (5173)..." -ForegroundColor Cyan
npm run dev
