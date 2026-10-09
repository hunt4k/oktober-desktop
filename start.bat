@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if /i "%~1"=="einfach" goto :terminal
call ".oktober\bin\launch\find-app.bat"
if not defined OKTOBER_EXE goto :terminal
start "" "%OKTOBER_EXE%" --project "%~dp0."
exit /b 0
:terminal
call "%~dp0start-terminal.bat" %*
exit /b %errorlevel%
