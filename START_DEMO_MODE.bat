@echo off
setlocal
cd /d "%~dp0frontend"
set "DATA_MODE=mock"
echo.
echo Starting ResolveAI in mock/demo mode. No n8n requests will be made.
if exist "node_modules\.bin\next.cmd" goto dependencies_ready
if exist "..\node_modules\.bin\next.cmd" goto dependencies_ready
(
  echo ERROR: Dependencies are missing. Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
:dependencies_ready
if not exist ".next\BUILD_ID" (
  echo ERROR: Production build is missing. Run BUILD_AND_START.bat first.
  pause
  exit /b 1
)
call npm run start
if errorlevel 1 (
  echo.
  echo ERROR: Demo server could not start. Check whether port 3000 is already in use.
  echo Run: netstat -ano ^| findstr :3000
  cd /d "%~dp0"
  pause
  exit /b 1
)
endlocal
