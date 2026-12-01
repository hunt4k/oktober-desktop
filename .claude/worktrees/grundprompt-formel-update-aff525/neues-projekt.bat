@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
call ".oktober\bin\launch\find-app.bat"
if not defined OKTOBER_EXE goto :terminal
start "" "%OKTOBER_EXE%"
exit /b 0
:terminal
call "%~dp0neues-projekt-terminal.bat"
exit /b %errorlevel%
