@echo off
title Visual Lexicon Launcher
cd /d "%~dp0"

echo ========================================
echo   Visual Lexicon - Local Launcher
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in your PATH.
    echo Please install Node.js 18+ from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo First-time setup: installing dependencies...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection and try again.
        pause
        exit /b 1
    )
    echo.
)

echo Starting Visual Lexicon and opening your browser...
echo Keep this window open while using the app. Press Ctrl+C to stop.
echo.
call npm run dev -- --open

pause
