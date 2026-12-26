@echo off
rem COPY CO. kiosk launcher for Windows. No server or install needed.
rem Receipts go straight to the Windows default printer.
set "B=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" set "B=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
start "" "%B%" --kiosk --kiosk-printing --allow-file-access-from-files --no-first-run --user-data-dir="%LocalAppData%\copyco-kiosk" "%~dp0index.html"
