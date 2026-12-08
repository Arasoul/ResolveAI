@echo off
setlocal
cd /d "%~dp0frontend"
echo.
echo Starting ResolveAI development server...
if exist "node_modules\.bin\next.cmd" goto dependencies_ready
if exist "..\node_modules\.bin\next.cmd" goto dependencies_ready
(
  echo ERROR: Dependencies are missing. Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
:dependencies_ready
call npm run dev
if errorlevel 1 (
  echo.
  echo ERROR: Development server exited. Check the message above.
  cd /d "%~dp0"
  pause
  exit /b 1
)
endlocal
