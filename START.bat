@echo off
REM Voice-Based Mock Interview Agent - Quick Start Script
REM This script starts both backend and frontend servers

echo.
echo ============================================
echo Voice-Based Mock Interview Agent
echo ============================================
echo.

REM Change to project root
cd /d "%~dp0"

echo.
echo [1/2] Starting Backend Server...
echo.

REM Start backend in a new window
start "Backend Server" cmd /k "cd backend & .\venv\Scripts\Activate.ps1 && python main.py"

REM Wait for backend to start
timeout /t 3

echo.
echo [2/2] Starting Frontend Server...
echo.

REM Start frontend in a new window
start "Frontend Server" cmd /k "cd frontend && node server.js"

echo.
echo ============================================
echo ✅ Both servers started!
echo ============================================
echo.
echo 🌐 Open your browser and go to:
echo    http://localhost:3000
echo.
echo ⚠️  Keep these terminal windows open while using the application
echo.
pause
