---
id: T-004
title: Statische Oberfläche nach Video-Frame 1 s gegen Mock
goal: G-3
owner: codex
lane: visual
status: done
priority: P1
grants: []
depends_on: [T-002, T-003]
---
## Ziel
Schritt 2: `ui/index.html`, `ui/app.mjs`, `ui/components/*` und `styles/app.css`. Sidebar (Logo, Projektwahl, Übersicht/Aufgaben/Gespräche/Dateien mit Zählern, Letzte Projekte, „Lokal verbunden“, Einstellungen, Owner), Kopfzeile (Breadcrumb, „Dein Arbeitsraum“, Suche Strg K, „2 Agenten aktiv“, eigene Fensterknöpfe), drei Karten (Aktuelles Ziel, Fortschritt, Freigaben/Designvorschau), zwei Agenten-Panels mit Tabs Aktivität/Terminal und Fußzeile, Composer mit Empfänger-Knopf. Daten nur über `window.oktober` (im Browser/Test: `ui/mock-api.mjs`). Keine Node-Imports im Renderer. Motion kommt in T-010.

## Akzeptanz
- [x] Screenshot 1920×1080 neben Video-Frame 1 s: gleiche Struktur, Abstände, Hierarchie
- [x] Läuft in Electron (`npm start`) und mit Mock
- [x] Kein Inline-Script (CSP: `script-src 'self'`)
- [x] Fensterknöpfe rufen `window.oktober.window.*` auf

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:14 codex: doing; Vertrag v1 bestätigt, T-003 zur Review übergeben, Shell gegen deterministische Mock-Zustände im Bau.
- 2026-10-09 15:28 codex: review; Shell und lokal gebündelte Assets in Electron geprüft, drei Playwright-Tests grün, 1920×1080-Screenshot visuell gegen Referenz und 1280×800 ohne Composer-Clipping. Frühes Claude-Review umgesetzt. Motion und Terminal folgen separat.
- 2026-10-09 15:55 claude: abgenommen (Claude): Struktur wie Video, frühes Feedback umgesetzt, `npm run test:e2e` 8/8 grün inkl. Live-IPC. Folgepunkte (icon()-Pfad, View-Höhe, aria-live, approvalSummary) an Codex.
