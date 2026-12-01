@echo off
rem Resolve the per-user desktop app without changing the caller's directory.
set "OKTOBER_EXE="
if exist "%APPDATA%\Oktober\exe-path.txt" set /p "OKTOBER_EXE="<"%APPDATA%\Oktober\exe-path.txt"
if defined OKTOBER_EXE if not exist "%OKTOBER_EXE%" set "OKTOBER_EXE="
if not defined OKTOBER_EXE if exist "%LOCALAPPDATA%\Programs\Oktober\Oktober.exe" set "OKTOBER_EXE=%LOCALAPPDATA%\Programs\Oktober\Oktober.exe"
exit /b 0
