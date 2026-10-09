---
id: T-001
title: Electron-Gerüst: schwarzes Fenster startet
goal: G-1
owner: claude
lane: core
status: done
priority: P1
grants: []
depends_on: []
---
## Ziel
Schritt 0 aus `MASTER-PROMPT.md`: `package.json` (Electron 44, node-pty 1.1, @xterm/xterm 6, @xterm/addon-fit; dev: electron-builder, @playwright/test), `src/main/main.mjs` mit rahmenlosem schwarzem Fenster, `preload.cjs`-Gerüst, Sicherheits-Einstellungen (contextIsolation, sandbox, CSP). `.gitignore` um `dist/` ergänzen.

## Akzeptanz
- [x] `npm install` läuft ohne Compiler durch (node-pty-Prebuild greift)
- [x] `npm start` zeigt ein rahmenloses schwarzes Fenster mit `ui/index.html`
- [x] Renderer: `window.require` ist undefined
- [x] `node --test "tests/*.test.mjs"` läuft (ggf. 0 Tests)

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 13:48 claude: doing
- 2026-10-09 14:05 claude: done. `npm install` ohne Compiler (node-pty-Prebuild; npm 11 blockiert Install-Skripte, daher `postinstall: install-electron` für das Electron-Binary). Renderer läuft über `oktober://app/…` mit fester CSP (file:// bekommt keine Header). Playwright-Check: `window.require`/`window.process` undefined. Tests 2/2.
