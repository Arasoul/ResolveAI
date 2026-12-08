@echo off
setlocal
cd /d "%~dp0frontend"
echo.
echo Building ResolveAI for production...
if exist "node_modules\.bin\next.cmd" goto dependencies_ready
if exist "..\node_modules\.bin\next.cmd" goto dependencies_ready
(
  echo ERROR: Dependencies are missing. Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
:dependencies_ready
call npm run build
if errorlevel 1 (
  echo.
  echo ERROR: Build failed. The production server was not started.
  cd /d "%~dp0"
  pause
  exit /b 1
)
echo.
echo Build succeeded. Starting production server...
call npm run start
if errorlevel 1 (
  echo.
  echo ERROR: Production server exited. Check whether port 3000 is already in use.
  echo Run: netstat -ano ^| findstr :3000
  cd /d "%~dp0"
  pause
  exit /b 1
)
endlocal
