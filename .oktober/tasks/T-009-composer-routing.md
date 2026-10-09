---
id: T-009
title: Kern: Eingabefeld an Claude/Codex/Beide
goal: G-2
owner: claude
lane: core
status: done
priority: P2
grants: []
depends_on: [T-007]
---
## Ziel
Schritt 5 Kern: `send({to, text})` schreibt in die gewählte(n) PTY(s) und erzeugt eine Owner-Zeile für die Aktivität.

## Akzeptanz
- [x] „Beide“ erreicht beide Terminals, Einzelziel nur eines
- [x] Mehrzeiliger Text kommt als ein Prompt an

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 15:25 claude: done. `composer.send` schreibt pro Empfänger (Text, 80 ms später Enter; Mehrzeiler als Bracketed Paste), Ergebnis pro Agent, Teilerfolg bei gestopptem Agent, Owner-Zeile mit `delivery` je Projekt in `%APPDATA%\Oktober\projects\<hash>.json`. Mit Fixture-Agenten im echten Fenster geprüft. Offen für den Live-Check mit echten Agenten (T-013): wie Claude/Codex Eingaben während eines Shell-Tools (`oktober wait`) puffern.
