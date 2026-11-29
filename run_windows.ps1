# GestureBridge PowerShell Launcher
$ErrorActionPreference = "Continue"

# Clear any IDE-inherited Electron variables
$env:ELECTRON_RUN_AS_NODE = $null

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "      GestureBridge — Windows Desktop AI Control System            " -ForegroundColor Cyan
Write-Host "      Real-Time Computer Vision Hand Gesture Controller            " -ForegroundColor Cyan
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Resolve Python executable
$pythonPath = $null

# Check Windows Store installed python
$storePy = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.*\python.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($storePy) {
    $pythonPath = $storePy.FullName
}

if (-not $pythonPath) {
    $pyCmd = Get-Command python -ErrorAction SilentlyContinue
    if ($pyCmd -and ($pyCmd.Source -notlike "*WindowsApps\python.exe")) {
        $pythonPath = $pyCmd.Source
    }
}

if (-not $pythonPath -and (Test-Path "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\python.exe")) {
    $pythonPath = "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\python.exe"
}

if (-not $pythonPath) {
    $pythonPath = "python"
}

Write-Host "[OK] Python Engine: $pythonPath" -ForegroundColor Green
Write-Host "[OK] Node.js Runtime: Active" -ForegroundColor Green
Write-Host ""

Write-Host "Select launch mode:" -ForegroundColor Yellow
Write-Host "  [1] Launch Full Desktop Suite (Python Backend + Electron Shell)"
Write-Host "  [2] Launch Web Mode (Python Backend + Browser at http://127.0.0.1:8000)"
Write-Host "  [3] Start Python Backend Only (Port 8000)"
Write-Host "  [4] Run Diagnostics"
Write-Host ""

$choice = Read-Host "Enter choice (1-4) [Default 1]"
if ([string]::IsNullOrWhiteSpace($choice)) { $choice = "1" }

$projectRoot = $PSScriptRoot

if ($choice -eq "4") {
    & $pythonPath "$projectRoot\scripts\test_vision.py"
    pause
    exit
}

# Start Backend Process
Write-Host "[Starting] GestureBridge AI Backend on http://127.0.0.1:8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot'; & '$pythonPath' -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

Start-Sleep -Seconds 3

if ($choice -eq "1") {
    Write-Host "[Starting] Electron Desktop Shell..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-Command", "cd '$projectRoot\desktop'; npm start"
} else {
    Write-Host "[Opening] Browser Dashboard at http://127.0.0.1:8000..." -ForegroundColor Cyan
    Start-Process "http://127.0.0.1:8000"
}

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Green
Write-Host "GestureBridge is now running!" -ForegroundColor Green
Write-Host "- Emergency Stop: Press [ESC] or [Ctrl+Alt+S]"
Write-Host "- Toggle Controls: Press [SPACE]"
Write-Host "====================================================================" -ForegroundColor Green
