---
id: T-001
title: Electron-Gerüst: schwarzes Fenster startet
goal: G-1
owner: claude
lane: core
status: todo
priority: P1
grants: []
depends_on: []
---
## Ziel
Schritt 0 aus `MASTER-PROMPT.md`: `package.json` (Electron 44, node-pty 1.1, @xterm/xterm 6, @xterm/addon-fit; dev: electron-builder, @playwright/test), `src/main/main.mjs` mit rahmenlosem schwarzem Fenster, `preload.cjs`-Gerüst, Sicherheits-Einstellungen (contextIsolation, sandbox, CSP). `.gitignore` um `dist/` ergänzen.

## Akzeptanz
- [ ] `npm install` läuft ohne Compiler durch (node-pty-Prebuild greift)
- [ ] `npm start` zeigt ein rahmenloses schwarzes Fenster mit `ui/index.html`
- [ ] Renderer: `window.require` ist undefined
- [ ] `node --test "tests/*.test.mjs"` läuft (ggf. 0 Tests)

## Log
- 2026-10-09 13:55 claude: angelegt
