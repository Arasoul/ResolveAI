@echo off
setlocal
cd /d "%~dp0frontend"
set "DATA_MODE=live"
echo.
echo Checking live n8n configuration without displaying credentials...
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
node "scripts\check-live-config.cjs"
if errorlevel 1 (
  cd /d "%~dp0"
  pause
  exit /b 1
)
echo Starting ResolveAI in live mode. n8n credentials remain server-side.
echo If the Core API configuration warning appeared, live ticket submission will remain unavailable until configured.
call npm run start
if errorlevel 1 (
  echo.
  echo ERROR: Live server exited. If n8n or ngrok is unavailable, use START_DEMO_MODE.bat.
  echo Run: netstat -ano ^| findstr :3000
  cd /d "%~dp0"
  pause
  exit /b 1
)
endlocal
