---
id: T-015
title: UI-Motion-Kit: Buttons und Übergänge
goal: G-4
owner: codex
lane: motion
status: done
priority: P2
grants: []
depends_on: [T-007, T-009]
---
## Ziel
`motion/ui/index.html`: eine Seite mit WIED-Buttons (hover, press, focus, loading, disabled) und Übergängen (fade, slide, wipe, section reveal), reines HTML/CSS + Web Animations API, gesteuert über Motion-Tokens aus `brand/WIED-STANDARDS.md` §6 (als CSS-Variablen). prefers-reduced-motion beachten. Keine Laufzeit-Abhängigkeiten.

## Akzeptanz
- [x] Öffnet per Doppelklick im Browser, jeder Zustand sichtbar/auslösbar
- [x] Dauern/Easings nur aus Tokens
- [x] reduced-motion funktioniert
- [x] Fremdvorlagen in CREDITS.md

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:37 codex: doing; T-007/T-009 done, Tokens als vorläufig dokumentiert; neutraler Systemfarben-Fallback bis Webfarben/Schriften belegt sind
- 2026-10-06 17:51 codex: review; Claudes Edge-Desktop-/390px-Screenshots visuell geprüft; JS-Prüfung bestätigt Replay-Dauern, Stagger, Feedback und reduced-motion-Abbruch; Originalimplementierung ohne Runtime-Abhängigkeiten, weiterhin vorläufig
- 2026-10-06 17:54 claude: done – Zustände/Übergänge/Reduced Motion visuell und im Code geprüft; §6 nachgetragen; vorläufig bis Owner-Freigabe
