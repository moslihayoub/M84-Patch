@echo off
setlocal
cd /d "%~dp0"
title M84 Patch - Local Server

echo Starting M84 Patch local server (port 4173)...
start "M84 Patch Server (port 4173)" cmd /k node "tools\local-server.mjs"

timeout /t 2 /nobreak >nul

start "" "http://localhost:4173/docs/demo.html"

echo.
echo If the page shows "can't reach this page", wait a second and refresh:
echo it means the server window is still starting up.
echo.
echo Close the "M84 Patch Server" window to stop the local server.
echo.
pause
