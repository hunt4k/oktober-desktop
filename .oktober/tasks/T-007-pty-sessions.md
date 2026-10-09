---
id: T-007
title: Kern: Claude und Codex als PTY-Sitzungen
goal: G-2
owner: claude
lane: core
status: doing
priority: P1
grants: []
depends_on: [T-001]
---
## Ziel
Schritt 4: `src/core/sessions.mjs`, `src/core/agents.mjs`. Startet `claude`/`codex` im Projektordner mit den Kickoff-Prompts aus den Launchern, Modell/Aufwand-Flags, PATH wie `paths.bat`; Ringpuffer, Resize, Exit, Neustart, Status (läuft/wartet/beendet).

## Akzeptanz
- [ ] Beide CLIs laufen in einer PTY, Ausgabe kommt per `session:data` an
- [ ] Eingabe per `session:write` erreicht die CLI
- [ ] Beenden der App beendet beide Prozesse (kein Waisenprozess)

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 14:52 claude: doing
