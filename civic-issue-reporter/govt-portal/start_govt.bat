@echo off
title CivicFix Government Portal
echo ============================================================
echo Checking Backend Connection on http://localhost:5000...
echo ============================================================
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Backend is not running yet. Starting Backend in background...
    start "CivicFix Backend Server" /d "%~dp0..\backend" cmd /c "start_backend.bat"
    timeout /t 2 /nobreak >nul
) else (
    echo [OK] Backend is already connected and running!
)

echo Opening Government Portal Login in Chrome / Default Browser...
start "" chrome "%~dp0login.html" 2>nul || start "" "%~dp0login.html"
