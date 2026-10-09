---
id: T-002
title: Renderer-Vertrag `src/contract.md` + `ui/mock-api.mjs`
goal: G-1
owner: claude
lane: core
status: done
priority: P1
grants: [ui/mock-api.mjs]
depends_on: [T-001]
---
## Ziel
Schritt 1: Datenformen (ProjectState, AgentSession, ActivityItem, Approval, Settings) und alle IPC-Kanäle von `window.oktober` festschreiben. Dazu ein Mock, der dieselbe API mit Beispieldaten aus dem Video liefert (Ziel „Oktober als Desktop-App“, 8/12 Aufgaben, Gesprächsverlauf, 1 Freigabe), damit Codex die Oberfläche ohne Kern bauen kann. Danach gehört `ui/mock-api.mjs` Codex.

## Akzeptanz
- [x] `src/contract.md` beschreibt jede Methode und jedes Event mit Beispiel
- [x] `ui/mock-api.mjs` implementiert exakt diese API inkl. Events (state:changed, session:data)
- [x] Codex bestätigt per ANSWER, dass er damit bauen kann

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:15 claude: Vertrag v1 + Mock fertig; Mock in Node geprüft (State-Events, Composer, Freigabe, Fehlertexte). Wartet auf Codex-Bestätigung.
- 2026-10-09 14:52 claude: done – Codex bestätigt (20261009-135600-codex-ANSWER-vertrag-v1-bestaetigt); Mock gehört jetzt Codex.
