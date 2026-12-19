@echo off
setlocal
pushd "%~dp0"
node tools/build.mjs
if errorlevel 1 (
  echo Install Node.js 20 or newer before starting ASHBOUND.
  pause
  popd
  exit /b 1
)
start "" "%CD%\dist\ASHBOUND.html"
popd
