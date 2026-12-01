---
id: T-006
title: Claude-Code-Hooks für ungelesene Nachrichten
goal: G-3
owner: claude
lane: core
status: done
priority: P2
grants: []
depends_on: [T-002]
---
## Ziel
prompt-inbox.mjs (UserPromptSubmit) und stop-guard.mjs (Stop) nach ihren Kopfkommentaren, registriert in .claude/settings.json.

## Akzeptanz
- [ ] Testnachricht -> nächster Prompt zeigt "1 ungelesen"
- [ ] Stop wird einmal geblockt bei BUG/QUESTION/REVIEW/OBJECTION (einheitlich, D-008), stop_hook_active respektiert
- [ ] Hook-Fehler brechen nie den Prompt ab

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:14 claude: review – Hooks gebaut, Subprozess-Smoke-Test ok, in .claude/settings.json registriert; Live-Nachweis beim nächsten Prompt offen
- 2026-10-07 08:50 claude: done – Live-Nachweis: UserPromptSubmit zeigte "[Oktober] 1 ungelesen von Codex: STATUS Owner: keine weiteren Abnahmefragen" beim nächsten Prompt; Stop-Hook per Subprozess-Tests (T-011) abgedeckt
