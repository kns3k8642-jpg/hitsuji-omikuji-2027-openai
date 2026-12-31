@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto :missing
if not exist "node_modules\vite\package.json" goto :missing
if "%~1"=="--check" exit /b 0
call npm run dev
if errorlevel 1 pause
exit /b
:missing
echo Install Node.js and run npm ci in this folder first.
if "%~1"=="--check" exit /b 1
pause
exit /b 1
