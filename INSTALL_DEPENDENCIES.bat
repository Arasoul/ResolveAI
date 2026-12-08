@echo off
setlocal
cd /d "%~dp0frontend"
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed or is not on PATH.
  echo Install the current Node.js LTS release, then reopen Command Prompt.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm is not available. Reinstall Node.js with npm enabled.
  pause
  exit /b 1
)
if not exist "package-lock.json" (
  echo ERROR: frontend\package-lock.json is missing.
  cd /d "%~dp0"
  pause
  exit /b 1
)
echo Installing dependencies from package-lock.json...
call npm ci
if errorlevel 1 (
  echo.
  echo ERROR: Dependency installation failed. Check the npm output above.
  cd /d "%~dp0"
  pause
  exit /b 1
)
if not exist ".env.local" (
  copy "..\.env.example" ".env.local" >nul
  if errorlevel 1 (
    echo WARNING: Could not create .env.local. Copy .env.example manually.
  ) else (
    echo Created .env.local from .env.example. Add credentials there only if needed.
  )
)
echo Dependencies are ready.
cd /d "%~dp0"
endlocal
