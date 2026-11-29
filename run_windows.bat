@echo off
setlocal enabledelayedexpansion
title GestureBridge  Windows Desktop AI Project Launcher

set ELECTRON_RUN_AS_NODE=

echo ====================================================================
echo      GestureBridge  Windows Desktop AI Control System
echo      Real-Time Computer Vision Hand Gesture Controller
echo ====================================================================
echo.

set PYTHON_CMD=

:: 1. Check direct python
python -c "import sys" >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set PYTHON_CMD=python
    goto PYTHON_FOUND
)

:: 2. Check py -3.13 launcher
py -3.13 -c "import sys" >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set PYTHON_CMD=py -3.13
    goto PYTHON_FOUND
)

:: 3. Check py launcher
py -c "import sys" >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set PYTHON_CMD=py
    goto PYTHON_FOUND
)

:: 4. Check Store Python
if exist "%LOCALAPPDATA%\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\python.exe" (
    set "PYTHON_CMD=%LOCALAPPDATA%\Microsoft\WindowsApps\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\python.exe"
    goto PYTHON_FOUND
)

:: 5. Check Pythoncore
if exist "%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe" (
    set "PYTHON_CMD=%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe"
    goto PYTHON_FOUND
)

:PYTHON_FOUND
if "%PYTHON_CMD%"=="" (
    echo [ERROR] No working Python 3.11+ executable was detected!
    echo Please install Python from https://www.python.org/ or check App Execution Aliases.
    pause
    exit /b 1
)

where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js was not found in your system PATH!
    echo Please install Node.js 20 or newer from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Python Engine: %PYTHON_CMD%
echo [OK] Node.js Runtime: Active
echo.

:MENU
echo Choose a launch mode:
echo   [1] Launch Full Desktop Suite (Python Backend + React + Electron Shell)
echo   [2] Launch Web Mode (Python Backend + Browser Dashboard)
echo   [3] Start Python AI Backend Only (Port 8000)
echo   [4] Install / Update All Dependencies
echo   [5] Run Vision Diagnostic Test
echo   [6] Exit
echo.
set "CHOICE="
set /p CHOICE="Enter choice (1-6) [Default 1]: "
if "!CHOICE!"=="" set CHOICE=1

if "!CHOICE!"=="1" goto RUN_FULL
if "!CHOICE!"=="2" goto RUN_WEB
if "!CHOICE!"=="3" goto RUN_BACKEND
if "!CHOICE!"=="4" goto INSTALL_DEPS
if "!CHOICE!"=="5" goto RUN_DIAGNOSTICS
if "!CHOICE!"=="6" goto EXIT
goto MENU

:INSTALL_DEPS
echo.
echo ====================================================================
echo [Step 1/2] Installing Python backend dependencies...
echo ====================================================================
"%PYTHON_CMD%" -m pip install --upgrade pip
"%PYTHON_CMD%" -m pip install -r backend\requirements.txt

echo.
echo ====================================================================
echo [Step 2/2] Installing Frontend and Electron dependencies...
echo ====================================================================
cd frontend
call npm install
cd ..\desktop
call npm install
cd ..

echo.
echo [SUCCESS] All dependencies installed successfully!
echo.
pause
goto MENU

:RUN_DIAGNOSTICS
echo.
echo [Running] Hardware & Gesture Diagnostics...
"%PYTHON_CMD%" scripts\test_vision.py
pause
goto MENU

:RUN_BACKEND
echo.
echo [Starting] GestureBridge AI Backend on http://127.0.0.1:8000...
start "GestureBridge AI Backend" cmd /k ""%PYTHON_CMD%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"
goto END

:RUN_WEB
echo.
echo [Starting] GestureBridge AI Backend on http://127.0.0.1:8000...
start "GestureBridge AI Backend" cmd /k ""%PYTHON_CMD%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

ping 127.0.0.1 -n 3 >nul
echo [Opening] Browser Dashboard at http://127.0.0.1:8000...
start http://127.0.0.1:8000
goto END

:RUN_FULL
echo.
echo [1/2 Starting] GestureBridge AI Backend...
start "GestureBridge AI Backend" cmd /k ""%PYTHON_CMD%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

ping 127.0.0.1 -n 3 >nul

echo [2/2 Starting] Electron Desktop Shell...
cd desktop
start "GestureBridge Desktop" cmd /k "npm start"
cd ..
goto END

:END
echo.
echo ====================================================================
echo GestureBridge is now active!
echo - Emergency Stop: Press [ESC] in the app or [Ctrl+Alt+S]
echo - Toggle Controls: Press [SPACE] in the app
echo - Web Dashboard: Available at http://127.0.0.1:8000
echo ====================================================================
echo.
pause
exit /b 0

:EXIT
exit /b 0