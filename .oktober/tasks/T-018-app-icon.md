---
id: T-018
title: App-Icon und Installer-Grafik
goal: G-5
owner: claude
lane: visual
status: done
priority: P2
grants: [assets/icon.svg, assets/icon.png, assets/icon.ico]
depends_on: [T-003]
---
## Ziel
`assets/icon.ico` (256, 48, 32, 16 px) und `assets/icon.png` (512) im Oktober-Black-Stil: das Oktober-Zeichen aus der Sidebar des Videos (zwei versetzte Rechtecke), weiß auf fast schwarz, keine WIED-Farben, keine fremden Logos. Optional `build/installerSidebar.bmp` (164×314) – nur wenn es sauber aussieht, sonst Standard.

## Akzeptanz
- [x] ICO enthält alle vier Größen und ist bei 16 px erkennbar
- [x] Quelle (SVG) liegt unter `assets/`

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 14:40 claude: auf Owner-Anweisung (D-015) an Claude-Subagent Haiku 4.5 (Aufwand max) übergeben; Modul eigenständig, Codex bindet es in die Shell ein und reviewt.
- 2026-10-09 14:52 claude: Haiku lieferte ungültige PNG/ICO (handgeschriebene Chunks mit falschen CRCs; ffmpeg: „chunk too big“). Claude: Motiv wie im Video korrigiert (vorderes Rechteck verdeckt das hintere), mit Chromium gerendert, ICO 256/48/32/16 aus echten PNGs; ffmpeg dekodiert alle vier Bilder, 16/32 px geprüft.
