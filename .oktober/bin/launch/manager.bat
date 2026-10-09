@echo off
rem Oktober launcher - right half: Codex as Manager.
cd /d "%~dp0..\..\.."
call "%~dp0paths.bat"
title Codex - Manager
echo [Oktober] Codex - Manager startet in "%CD%" ...
where codex >nul 2>nul
if errorlevel 1 goto :missing
call codex "Oktober kickoff: you are the Manager half. Follow the Kickoff section in AGENTS.md now."
echo.
echo [Oktober] Codex wurde beendet. Neu starten: .oktober\bin\launch\manager.bat
goto :eof

:missing
echo [Oktober] Codex - der Befehl "codex" - wurde nicht gefunden.
echo Bitte im Oktober-Ordner einrichten.bat doppelklicken.
