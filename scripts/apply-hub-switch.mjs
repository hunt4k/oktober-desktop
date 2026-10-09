/** D-019/D-020: approved hub migration, with the existing terminal flows preserved. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const hub = resolve('C:/Users/HFL/Desktop/oktober');
const config = JSON.parse(readFileSync(join(hub, 'oktober.config.json'), 'utf8').replace(/^\uFEFF/, ''));
if (config.role !== 'hub') throw new Error('Expected the explicitly approved Oktober hub.');
const read = name => readFileSync(join(hub, name));
const write = (name, text) => writeFileSync(join(hub, name), text.replace(/\r?\n/g, '\r\n'));
function preserve(source, backup) {
  if (existsSync(join(hub, backup))) throw new Error(`Backup already exists: ${backup}; review before repeating.`);
  writeFileSync(join(hub, backup), read(source));
}
const scaffold = read('.oktober/bin/lib/scaffold.mjs').toString('utf8');
if (!scaffold.includes("'start.bat', 'start-einfach.bat'")) throw new Error('Unexpected scaffold list.');
preserve('start.bat', 'start-terminal.bat');
preserve('neues-projekt.bat', 'neues-projekt-terminal.bat');
write('.oktober/bin/launch/find-app.bat', `@echo off
rem Resolve the per-user desktop app without changing the caller's directory.
set "OKTOBER_EXE="
if exist "%APPDATA%\\Oktober\\exe-path.txt" set /p "OKTOBER_EXE="<"%APPDATA%\\Oktober\\exe-path.txt"
if defined OKTOBER_EXE if not exist "%OKTOBER_EXE%" set "OKTOBER_EXE="
if not defined OKTOBER_EXE if exist "%LOCALAPPDATA%\\Programs\\Oktober\\Oktober.exe" set "OKTOBER_EXE=%LOCALAPPDATA%\\Programs\\Oktober\\Oktober.exe"
exit /b 0
`);
write('start.bat', `@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if /i "%~1"=="einfach" goto :terminal
call ".oktober\\bin\\launch\\find-app.bat"
if not defined OKTOBER_EXE goto :terminal
start "" "%OKTOBER_EXE%" --project "%~dp0."
exit /b 0
:terminal
call "%~dp0start-terminal.bat" %*
exit /b %errorlevel%
`);
write('neues-projekt.bat', `@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
call ".oktober\\bin\\launch\\find-app.bat"
if not defined OKTOBER_EXE goto :terminal
start "" "%OKTOBER_EXE%"
exit /b 0
:terminal
call "%~dp0neues-projekt-terminal.bat"
exit /b %errorlevel%
`);
write('.oktober/bin/lib/scaffold.mjs', scaffold.replace("'start.bat', 'start-einfach.bat'", "'start.bat', 'start-terminal.bat', 'start-einfach.bat'"));
const guide = read('LIESMICH.md').toString('utf8');
write('LIESMICH.md', guide + '\n## Oktober Desktop (seit 9. Oktober 2026)\n\nMit installiertem **Oktober** öffnet `start.bat` den aktuellen Ordner in der schwarzen Desktop-App. `neues-projekt.bat` öffnet die App; über **Neues Projekt** gibst du Name und Idee ein. Modell, Aufwand und die Projektordner stellst du unter **Einstellungen** ein.\n\nOhne installierte App bleibt der bisherige Start erhalten. `start-terminal.bat` und `start-einfach.bat` öffnen weiterhin die Terminal-Fenster; `neues-projekt-terminal.bat` bewahrt die bisherige Projektanlage. Die Desktop-App beendet ihre Agenten beim Schließen nach Bestätigung. Ihr Stand bleibt im Projektordner.\n\nBeim ersten Agentenstart den Terminal-Tab öffnen und die Vertrauensfrage für den eigenen Ordner mit **Yes, I trust this folder** bestätigen. Bei Claude kann **No, exit** vorausgewählt sein. Kontolimits und Login-Hinweise erscheinen dort ebenfalls.\n');
console.log('Hub switch applied with preserved terminal launchers.');
