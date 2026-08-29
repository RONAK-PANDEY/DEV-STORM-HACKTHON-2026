@echo off
title CivicFix Backend Server
echo ============================================================
echo Starting CivicFix Backend API on http://localhost:5000
echo ============================================================
cd /d "%~dp0"

rem Auto-clean any leftover process holding port 5000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do (
    if not "%%a"=="" (
        taskkill /F /PID %%a >nul 2>&1
    )
)

if not exist node_modules (
    echo Installing dependencies first...
    call npm install
)

node server.js
