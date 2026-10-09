---
id: T-004
title: Statische Oberfläche nach Video-Frame 1 s gegen Mock
goal: G-3
owner: codex
lane: visual
status: todo
priority: P1
grants: []
depends_on: [T-002, T-003]
---
## Ziel
Schritt 2: `ui/index.html`, `ui/app.mjs`, `ui/components/*` und `styles/app.css`. Sidebar (Logo, Projektwahl, Übersicht/Aufgaben/Gespräche/Dateien mit Zählern, Letzte Projekte, „Lokal verbunden“, Einstellungen, Owner), Kopfzeile (Breadcrumb, „Dein Arbeitsraum“, Suche Strg K, „2 Agenten aktiv“, eigene Fensterknöpfe), drei Karten (Aktuelles Ziel, Fortschritt, Freigaben/Designvorschau), zwei Agenten-Panels mit Tabs Aktivität/Terminal und Fußzeile, Composer mit Empfänger-Knopf. Daten nur über `window.oktober` (im Browser/Test: `ui/mock-api.mjs`). Keine Node-Imports im Renderer. Motion kommt in T-010.

## Akzeptanz
- [ ] Screenshot 1920×1080 neben Video-Frame 1 s: gleiche Struktur, Abstände, Hierarchie
- [ ] Läuft in Electron (`npm start`) und mit Mock
- [ ] Kein Inline-Script (CSP: `script-src 'self'`)
- [ ] Fensterknöpfe rufen `window.oktober.window.*` auf

## Log
- 2026-10-09 13:55 claude: angelegt
