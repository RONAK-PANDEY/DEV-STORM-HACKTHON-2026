@echo off
title CivicFix ? Master Launcher
echo ============================================================
echo         CIVICFIX ? HACKATHON MASTER SYSTEM LAUNCHER
echo ============================================================
echo.

rem Release port 5000 if occupied by previous session
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do (
    if not "%%a"=="" (
        taskkill /F /PID %%a >nul 2>&1
    )
)

echo [1/3] Starting Backend API Server (http://localhost:5000)...
start "CivicFix Backend Server" /d "%~dp0backend" cmd /c "start_backend.bat"

echo [2/3] Waiting for Backend to be ready...
:WAIT_LOOP
timeout /t 1 /nobreak >nul
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo       Waiting for port 5000 to listen...
    goto WAIT_LOOP
)
echo       [OK] Backend is online and connected!

echo.
echo [3/3] Launching Citizen and Government Portals in Google Chrome...

start "" chrome "%~dp0citizen-portal\index.html" "%~dp0govt-portal\login.html" 2>nul
if %errorlevel% neq 0 (
    echo       Opening with default system browser...
    start "" "%~dp0citizen-portal\index.html"
    start "" "%~dp0govt-portal\login.html"
)

echo.
echo ============================================================
echo   ALL SYSTEMS ONLINE!
echo   - Backend:        http://localhost:5000
echo   - Citizen Map:    citizen-portal\index.html
echo   - Govt Dashboard: govt-portal\login.html (admin / admin123)
echo ============================================================
echo.
timeout /t 5
