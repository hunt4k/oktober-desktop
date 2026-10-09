---
id: T-017
title: Installer: Oktober Setup.exe (NSIS, ohne Admin)
goal: G-5
owner: claude
lane: core
status: todo
priority: P1
grants: []
depends_on: [T-018]
---
## Ziel
Schritt 12: `build/electron-builder.yml`, NSIS per-user, Verknüpfungen „Oktober“, node-pty per `asarUnpack`, `npmRebuild: false` (Prebuilds), Icon aus `assets/icon.ico`. Danach installierte App prüfen: UI, Fonts, Icons, xterm, node-pty laden; Beenden hinterlässt keine Prozesse.

## Akzeptanz
- [ ] `npm run dist` erzeugt `dist/Oktober Setup <v>.exe`
- [ ] Installation ohne Admin, Startmenü + Desktop
- [ ] Installierte App öffnet ein Projekt mit Fake-Agenten fehlerfrei

## Log
- 2026-10-09 15:45 claude: angelegt
