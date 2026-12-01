@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
 echo Install Node.js LTS from https://nodejs.org/ and reopen this file.
 pause
 exit /b 1
)
if not exist node_modules\vite\bin\vite.js (
 call npm install
 if errorlevel 1 (
  echo npm install failed. Check internet access and the npm error above.
  pause
  exit /b 1
 )
)
echo Open the local URL displayed below in Chrome. Press Ctrl+C to stop.
call npm run dev
pause
