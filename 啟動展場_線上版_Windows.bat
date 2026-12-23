@echo off
rem COPY CO. kiosk launcher for Windows (online store mode: opens the GitHub site).
rem Receipts go straight to the Windows default printer.
set "B=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" set "B=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
start "" "%B%" --kiosk --kiosk-printing --no-first-run --user-data-dir="%LocalAppData%\copyco-kiosk" "https://copyco-official.github.io/store/"
