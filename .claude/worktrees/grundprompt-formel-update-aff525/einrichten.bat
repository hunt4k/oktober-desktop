@echo off
setlocal EnableExtensions
rem Oktober - one-time setup: checks Node.js, Git, Claude Code and Codex and
rem installs what is missing with the official installers. Asks before each.
title Oktober - Einrichten
cd /d "%~dp0"
if not exist ".oktober\bin\launch\paths.bat" goto :notextracted
call ".oktober\bin\launch\paths.bat"

echo.
echo  ==============================================
echo   OKTOBER - Einrichten
echo  ==============================================
echo   Geprueft werden Node.js, Git, Claude Code und Codex.
echo   Vor jeder Installation wirst du gefragt.
echo.

call :ensure node   "Node.js"     :inst_node
call :ensure git    "Git"         :inst_git
call :ensure claude "Claude Code" :inst_claude
call :ensure codex  "Codex"       :inst_codex
goto :after

:ensure
where %1 >nul 2>nul
if not errorlevel 1 (
  echo   [OK]    %~2
  exit /b 0
)
echo   [FEHLT] %~2
choice /c JN /m "          Jetzt installieren"
if errorlevel 2 (
  echo           uebersprungen
  exit /b 1
)
call %3
call ".oktober\bin\launch\paths.bat"
where %1 >nul 2>nul
if errorlevel 1 (
  echo   [!]     %~2 wurde installiert, ist aber noch nicht auffindbar.
  echo           Dieses Fenster schliessen und einrichten.bat noch einmal starten.
  exit /b 1
)
echo   [OK]    %~2 installiert
exit /b 0

:inst_node
where winget >nul 2>nul || goto :web_node
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-source-agreements --accept-package-agreements
exit /b 0
:web_node
echo           winget fehlt - bitte Node.js LTS von https://nodejs.org installieren.
start "" "https://nodejs.org/"
exit /b 0

:inst_git
where winget >nul 2>nul || goto :web_git
winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
exit /b 0
:web_git
echo           winget fehlt - bitte Git von https://git-scm.com/downloads/win installieren.
start "" "https://git-scm.com/downloads/win"
exit /b 0

:inst_claude
echo           Offizieller Installer von claude.ai ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://claude.ai/install.ps1 | iex"
exit /b 0

:inst_codex
echo           Offizieller Installer von chatgpt.com ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://chatgpt.com/codex/install.ps1 | iex"
exit /b 0

:after
echo.
where claude >nul 2>nul || goto :incomplete
where codex >nul 2>nul || goto :incomplete
echo   Alles da. Beim ersten Start meldet sich jede Haelfte einmal an:
echo   - Claude Code oeffnet den Browser - mit deinem Claude-Konto anmelden.
echo   - Codex fragt nach deinem ChatGPT-Konto.
echo.
choice /c JN /m "  Oktober jetzt starten"
if errorlevel 2 goto :end
set "OKTOBER_FROM_SETUP=1"
call "%~dp0start.bat"
exit /b 0

:incomplete
echo   Claude Code und Codex werden beide gebraucht. Es fehlt noch etwas -
echo   einrichten.bat spaeter noch einmal starten.
goto :end

:notextracted
echo   [FEHLER] Bitte die ZIP zuerst entpacken: Rechtsklick - "Alle extrahieren".

:end
echo.
pause
exit /b 0
