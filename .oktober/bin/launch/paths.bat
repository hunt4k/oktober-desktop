@echo off
rem Oktober - add the usual install folders of claude, codex, node and git
rem to PATH for this window only. Fixes "installed, but not found".
call :add "%ProgramFiles%\Git\cmd"
call :add "%ProgramFiles%\nodejs"
call :add "%LOCALAPPDATA%\Microsoft\WinGet\Links"
call :add "%APPDATA%\npm"
call :add "%LOCALAPPDATA%\Programs\OpenAI\Codex\bin"
call :add "%USERPROFILE%\.local\bin"
exit /b 0

:add
if exist "%~1\" set "PATH=%~1;%PATH%"
exit /b 0
