@echo off
setlocal
cd /d "%~dp0" || exit /b 1
node -e "const [major,minor]=process.versions.node.split('.').map(Number);process.exit(major>22 || (major===22 && minor>=12) ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Physics Studio needs Node.js 22.12 or later with npm. Visit https://nodejs.org/
  pause
  exit /b 1
)
call npm.cmd ls --omit=dev --depth=0 --silent >nul 2>&1
if errorlevel 1 (
  echo Preparing Physics Studio in this folder. First setup needs npm and GitHub access.
  call npm.cmd ci --ignore-scripts --omit=dev --no-audit --no-fund
  if errorlevel 1 goto failed
)
node start.mjs --open
if errorlevel 1 goto failed
exit /b 0

:failed
echo Please check the message above. For manual setup, see docs\TRY-LOCALLY.md.
pause
exit /b 1
