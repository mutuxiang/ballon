@echo off
setlocal
cd /d "%~dp0"
set ELECTRON_RUN_AS_NODE=
call npm run build
if errorlevel 1 (
  pause
  exit /b 1
)
".\node_modules\electron\dist\electron.exe" . --imu-settings
