@echo off
rem Oktober launcher - left half: Claude Code as Boss.
cd /d "%~dp0..\..\.."
call "%~dp0paths.bat"
title Claude - Boss
echo [Oktober] Claude - Boss startet in "%CD%" ...
where claude >nul 2>nul
if errorlevel 1 goto :missing
call claude "Oktober kickoff: you are the Boss half. Follow the Kickoff section in CLAUDE.md now."
echo.
echo [Oktober] Claude wurde beendet. Neu starten: .oktober\bin\launch\boss.bat
goto :eof

:missing
echo [Oktober] Claude Code - der Befehl "claude" - wurde nicht gefunden.
echo Bitte im Oktober-Ordner einrichten.bat doppelklicken.
