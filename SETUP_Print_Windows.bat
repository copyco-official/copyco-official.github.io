@echo off
rem First-time printer setup: opens the receipt test page WITH the print dialog (same Chrome profile as the kiosk).
rem In the dialog: choose XP-Q90EC, More settings: Margins = None, Scale = Default, UNCHECK Headers and footers, CHECK Background graphics. Then Print.
set "B=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%B%" set "B=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%B%" set "B=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
start "" "%B%" --allow-file-access-from-files --no-first-run --user-data-dir="%LocalAppData%\copyco-kiosk" "%~dp0print-test.html"
