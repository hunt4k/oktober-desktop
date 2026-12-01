@echo off
rem Oktober launcher - right half: Codex as Manager.
cd /d "%~dp0..\..\.."
call "%~dp0paths.bat"
title Codex - Manager
echo [Oktober] Codex - Manager startet in "%CD%" ...
where codex >nul 2>nul
if errorlevel 1 goto :missing
rem Owner decision (2026-10-09): Codex runs without approval prompts in Oktober.
rem Owner decision (2026-11-24): Manager model pinned to GPT-6.2-Astra, effort high (needs Codex CLI 0.172+).
call codex -m gpt-6.2-astra -c model_reasoning_effort=high --ask-for-approval never --sandbox danger-full-access "Oktober kickoff: you are the Manager half. Follow the Kickoff section in AGENTS.md now."
echo.
echo [Oktober] Codex wurde beendet. Neu starten: .oktober\bin\launch\manager.bat
goto :eof

:missing
echo [Oktober] Codex - der Befehl "codex" - wurde nicht gefunden.
echo Bitte im Oktober-Ordner einrichten.bat doppelklicken.
