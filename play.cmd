@echo off
setlocal
pushd "%~dp0"
if not exist node_modules\pngjs\package.json (
  call npm ci
  if errorlevel 1 exit /b 1
)
node tools/build.mjs
if errorlevel 1 (
  echo Install Node.js 20 or newer before starting ASHBOUND.
  pause
  popd
  exit /b 1
)
start "" "%CD%\dist\ASHBOUND.html"
popd
