---
id: T-017
title: Installer: Oktober Setup.exe (NSIS, ohne Admin)
goal: G-5
owner: codex
lane: core
status: done
priority: P1
grants: []
depends_on: [T-018]
---
## Ziel
Schritt 12: `build/electron-builder.yml`, NSIS per-user, Verknüpfungen „Oktober“, node-pty per `asarUnpack`, `npmRebuild: false` (Prebuilds), Icon aus `assets/icon.ico`. Danach installierte App prüfen: UI, Fonts, Icons, xterm, node-pty laden; Beenden hinterlässt keine Prozesse.

## Akzeptanz
- [x] `npm run dist` erzeugt `dist/Oktober Setup <v>.exe`
- [x] Installation ohne Admin, Startmenü + Desktop
- [x] Installierte App öffnet ein Projekt mit Fake-Agenten fehlerfrei

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 16:10 claude: doing. `build/electron-builder.yml` steht; `npm run dist` → `dist/Oktober Setup 0.1.0.exe` (116 MB, noch Standard-Icon). Entpackte App geprüft: node-pty aus `app.asar.unpacked`, Fake-Agenten laufen, xterm/addon-fit/CSS/UI laden aus dem ASAR, `src/` und node-pty für den Renderer gesperrt, fetch durch CSP blockiert. Wartet auf Icon (T-018); Installation selbst prüfe ich in T-020.

- 2026-10-09 17:32 codex: Abschluss vom Owner übernommen (D-020); finale Installation, Hub-Probelauf und CLI-Messung laufen.


- 2026-10-09 17:39 codex: review → done als delegierter Boss (D-020). Finale installierte Abnahme und Hub-Start/Rückfall grün; Details reports/abnahme-2026-10-09.md. Hub 585ab26, vier Projekte synchronisiert.
