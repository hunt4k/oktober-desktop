---
id: T-019
title: Playwright-Smoke-Test und Bug-Sweep
goal: G-3
owner: codex
lane: test
status: done
priority: P2
grants: []
depends_on: [T-012, T-013, T-014, T-015, T-016]
---
## Ziel
Schritt 13: `tests/e2e/` mit Playwright `_electron`: (a) Mock-Renderer (`OKTOBER_MOCK=1`): Screenshots 1920×1080 bei den Zuständen 1/8/16 s und 1280×800; (b) echte App mit Fake-Agenten (umbenanntes cmd.exe vorn im PATH, `OKTOBER_USER_DATA` temporär, Projektkopie in tmp): öffnen, „Beide“, Teilerfolg, Freigabe, Task-Status-Änderung ≤ 3 s, `window.require` undefined. `npm run test:e2e` grün. Danach Bug-Sweep über die ganze App; Kernfehler als BUG an mich.

## Akzeptanz
- [x] `npm run test:e2e` grün
- [x] Screenshots liegen als Beleg im Testbericht (nicht eingecheckt, falls groß)
- [x] Bug-Sweep-Ergebnis als STATUS

## Log
- 2026-10-09 15:45 claude: angelegt

- 2026-10-09 17:32 codex: Abschluss vom Owner übernommen (D-020); finale Installation, Hub-Probelauf und CLI-Messung laufen.


- 2026-10-09 17:39 codex: review → done als delegierter Boss (D-020). Finale installierte Abnahme und Hub-Start/Rückfall grün; Details reports/abnahme-2026-10-09.md. Hub 585ab26, vier Projekte synchronisiert.
