@echo off
setlocal EnableExtensions
rem Oktober - new project with one double-click.
rem Asks for name and idea (the Node CLI asks, so quotes, umlauts and & in
rem the answers cannot break this batch file), creates the project in
rem ..\Oktober-Projekte\ and starts Claude and Codex in it.
title Oktober - Neues Projekt
cd /d "%~dp0"
chcp 65001 >nul
call ".oktober\bin\launch\paths.bat"

echo.
echo  ==============================================
echo   OKTOBER  -  neues Projekt anlegen
echo  ==============================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :nonode

node ".oktober\bin\oktober.mjs" new
if errorlevel 1 goto :failed

echo.
echo   Fertig. Claude und Codex starten im neuen Projekt in einem eigenen Fenster.
echo   Dieses Fenster schliesst sich gleich von selbst.
timeout /t 10
exit /b 0

:nonode
echo   [FEHLER] Node.js wurde nicht gefunden. Bitte einrichten.bat doppelklicken.
goto :fail

:failed
echo.
echo   [FEHLER] Das Projekt konnte nicht angelegt werden - siehe Meldung oben.

:fail
echo.
pause
exit /b 1
