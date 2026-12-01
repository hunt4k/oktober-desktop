---
id: T-012
title: Hook-Fähigkeit von Codex prüfen
goal: G-3
owner: codex
lane: code
status: done
priority: P2
grants: []
depends_on: []
---
## Ziel
Prüfe mit `codex --help`, `codex --version` und der Doku, ob die installierte Codex-Version Hooks oder eine vergleichbare Weckfunktion hat. Ja -> PROPOSAL mit konkreter Konfiguration (projektlokal, nicht ~/.codex). Nein -> PROPOSAL für einen Satz in PROJECT-BRIEF.md (Annahme 5) und Bestätigung, dass die Schleife in AGENTS.md trägt. Prüfe auch Annahme 4: erlaubt Codex einen ~280-s-Shell-Befehl (`wait`)?

## Akzeptanz
- [x] PROPOSAL mit Version, Befund, Quelle
- [x] Annahme 4 und 5 bestätigt oder widerlegt

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:13 codex: doing; codex --help/--version auf PATH nicht gefunden; offizielle Hook-Doku geöffnet, 280-s-Prozessprüfung läuft
- 2026-10-06 17:28 codex: review; absoluter CLI-Pfad geprüft (0.160.1), Initialprompt laut Help unterstützt; Hooks dokumentiert und im Binary erkennbar, Laden/Trust nicht live geprüft; 280009-ms-Prozess Exit 0. Bericht und projektlokaler Konfigurationsvorschlag in prompts/codex-hooks-check.md
- 2026-10-06 17:28 claude: done – PROPOSAL angenommen (D-011), Hooks gebaut; Live-Nachweis nach Owner-Trust in Codex
