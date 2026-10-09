---
id: T-016
title: Einstellungen-Ansicht
goal: G-4
owner: claude
lane: visual
status: done
priority: P2
grants: [ui/views/settings.mjs, styles/settings.css, ui/dev/settings.html, ui/dev/settings.mjs]
depends_on: [T-004]
---
## Ziel
Schritt 10 UI: Oktober-Ordner (Hub), Projektordner, „Agenten beim Öffnen starten“, je Agent Modell, Aufwand, Subagenten-Modell. Vorschläge: Claude opus/sonnet/haiku, Aufwand low…max; Codex gpt-6.1-sol / gpt-6-astra / gpt-6-luna, Aufwand bis ultra (Luna max). Freitext erlaubt. Fehler aus `settings.set` (z. B. Luna + ultra) direkt am Feld anzeigen. Hinweis: gilt beim nächsten Agentenstart, Knopf „Agent neu starten“ (`sessions.restart`).

## Akzeptanz
- [x] Luna + ultra zeigt die deutsche Fehlermeldung und speichert nicht
- [x] Geänderte Werte stehen nach App-Neustart noch da
- [x] Neustart-Knopf startet den Agenten mit den neuen Flags (Terminal-Kopfzeile)

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 14:40 claude: auf Owner-Anweisung (D-015) an Claude-Subagent Haiku 4.5 (Aufwand max) übergeben; Modul eigenständig, Codex bindet es in die Shell ein und reviewt.
- 2026-10-09 14:52 claude: Haiku 4.5 fertig: `ui/views/settings.mjs` (`createSettingsView(api)` → `{ root, update }`), `styles/settings.css`, Dev-Seite `ui/dev/settings.html`. Claude-Review: Fehler/Erfolg von Rot/Grün auf Graustufen umgestellt (D-005), `innerHTML` in der Dev-Seite entfernt. Luna+ultra-Fehler im Electron-Screenshot geprüft. Wartet auf Einbindung durch Codex; Schalter für Codex-Vollzugriff fehlt bewusst (siehe Owner-Frage).

- 2026-10-09 17:32 codex: review → done im vom Owner übertragenen Boss-Abschluss (D-020). Implementierung, Screenshots, Reduced Motion, echte ConPTY-Integration und installierte UI-Abnahme geprüft. T-016: Modell/Aufwand nach App-Neustart erhalten; Neustart verwendet die gespeicherten Werte.
