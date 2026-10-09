@echo off
setlocal EnableExtensions
rem Oktober - starts both halves of the brain in this folder:
rem left "Claude - Boss", right "Codex - Manager".
rem   start.bat           Windows Terminal, two panes side by side
rem   start.bat einfach   two separate console windows (also: start-einfach.bat)
title Oktober - Start
cd /d "%~dp0"
set "ROOT=%~dp0"
set "LOG=%~dp0.oktober\start.log"

echo.
echo  ==============================================
echo   OKTOBER  -  Claude = Boss  +  Codex = Manager
echo  ==============================================
echo   Ordner: "%ROOT%"
echo.

if not exist ".oktober\bin\launch\boss.bat" goto :notextracted
call ".oktober\bin\launch\paths.bat"

call :check claude "Claude Code"
if errorlevel 1 goto :needsetup
call :check codex "Codex"
if errorlevel 1 goto :needsetup

if not exist ".git" (
  where git >nul 2>nul && git init -q && echo   [OK]    Git-Repository angelegt
)

>>"%LOG%" echo %date% %time% start %*

if /i "%~1"=="einfach" goto :fallback
where wt >nul 2>nul
if errorlevel 1 goto :fallback

echo.
echo   Starte Windows Terminal: links Claude, rechts Codex ...
>>"%LOG%" echo   mode: wt
wt new-tab --title "Claude - Boss" -d "%ROOT%." cmd /k .\.oktober\bin\launch\boss.bat ; split-pane -V --title "Codex - Manager" -d "%ROOT%." cmd /k .\.oktober\bin\launch\manager.bat
if errorlevel 1 goto :wtfail
goto :done

:fallback
echo.
echo   Oeffne zwei einzelne Fenster: Claude und Codex ...
>>"%LOG%" echo   mode: two windows
start "Claude - Boss" /d "%ROOT%." cmd /k .\.oktober\bin\launch\boss.bat
start "Codex - Manager" /d "%ROOT%." cmd /k .\.oktober\bin\launch\manager.bat
goto :done

:done
echo.
echo   Gestartet. Claude und Codex sollten jetzt laufen.
echo   Erscheint nichts? Dann start-einfach.bat doppelklicken.
echo   Dieses Fenster schliesst sich gleich von selbst.
timeout /t 15
exit /b 0

:needsetup
echo.
echo   Es fehlt noch etwas. einrichten.bat installiert es mit den offiziellen
echo   Installern - vor jeder Installation wirst du gefragt.
if defined OKTOBER_FROM_SETUP goto :fail
choice /c JN /m "  einrichten.bat jetzt starten"
if errorlevel 2 goto :fail
call "%~dp0einrichten.bat"
exit /b 0

:wtfail
echo   [FEHLER] Windows Terminal liess sich nicht starten.
echo   Bitte start-einfach.bat doppelklicken.
>>"%LOG%" echo   wt failed
goto :fail

:notextracted
echo   [FEHLER] Die Oktober-Dateien fehlen neben dieser start.bat.
echo   Wahrscheinlich wurde start.bat direkt in der ZIP-Datei geoeffnet.
echo   So geht es: Rechtsklick auf oktober.zip - "Alle extrahieren" -
echo   dann im entpackten Ordner oktober\ die start.bat doppelklicken.
goto :fail

:fail
echo.
pause
exit /b 1

:check
where %1 >nul 2>nul
if errorlevel 1 (
  echo   [FEHLT] %~2 - der Befehl "%~1" wurde nicht gefunden.
  >>"%LOG%" echo   missing: %~1
  exit /b 1
)
echo   [OK]    %~2
exit /b 0
