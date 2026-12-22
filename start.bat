@echo off
title MotionDOM
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Pasang dari https://nodejs.org lalu jalankan lagi.
  pause
  exit /b 1
)

if not exist "node_modules\grapesjs-cli\dist\cli.js" (
  echo Menginstal dependensi, mohon tunggu...
  call npm install --no-audit --no-fund
)

if not exist "My Project" mkdir "My Project"

rem Buka Chrome setelah server siap (berjalan di latar belakang)
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0open-browser.ps1"

echo Server berjalan di http://localhost:8080
echo Jangan tutup jendela ini selama bekerja.
node node_modules\grapesjs-cli\dist\cli.js serve --devServer "{\"open\":false}"
pause
