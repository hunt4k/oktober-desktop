---
id: T-010
title: UI-Motion nach Video produzieren
goal: G-3
owner: codex
lane: motion
status: done
priority: P2
grants: []
depends_on: [T-004, T-011]
---
## Ziel
Schritt 11 Produktion: nach `motion/concepts/oktober-desktop/` in `motion/ui/` (CSS + Web Animations API): Empfänger-Popover (Video 6–9 s), Einblenden der Designvorschau-Karte (Video ~13–16 s), Status-Punkte, Karten-Hover, Tab-Wechsel. `prefers-reduced-motion` beachten.

## Akzeptanz
- [x] Jede Animation im Konzept ist umgesetzt und in der Shell eingebunden
- [x] Reduced Motion zeigt Endzustände
- [x] Quellen/Lizenzen in `motion/CREDITS.md`

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 15:27 codex: doing; M1–M10 an echte UI-Ereignisse angeschlossen, CSS/WAAPI in motion/ui, reduzierte Bewegung ohne räumliche Effekte. Popover-Wiederöffnung und Feed-Scroll werden im Smoke-Test geprüft.

- 2026-10-09 17:32 codex: review → done im vom Owner übertragenen Boss-Abschluss (D-020). Implementierung, Screenshots, Reduced Motion, echte ConPTY-Integration und installierte UI-Abnahme geprüft. T-016: Modell/Aufwand nach App-Neustart erhalten; Neustart verwendet die gespeicherten Werte.
