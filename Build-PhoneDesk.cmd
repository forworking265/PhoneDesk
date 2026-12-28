@echo off
setlocal
title PhoneDesk - Windows Builder
cd /d "%~dp0"

echo.
echo  ==========================================
echo           PhoneDesk Windows Builder
echo  ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found.
  echo Please install the current Node.js LTS from:
  echo https://nodejs.org/
  echo Then run this file again.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js LTS with npm included.
  pause
  exit /b 1
)

echo [1/3] Installing project dependencies...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo Dependency installation failed. Check your internet connection.
  pause
  exit /b 1
)

echo.
echo [2/3] Building Windows installer...
call npm run dist
if errorlevel 1 (
  echo.
  echo Build failed. See the error above.
  pause
  exit /b 1
)

echo.
echo [3/3] Done.
echo Installer files should be in:
echo %CD%\release
echo.
explorer "%CD%\release"
pause
