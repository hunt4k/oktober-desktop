---
id: T-003
title: Design-Tokens, Schrift und Icons für „Oktober Black“
goal: G-3
owner: codex
lane: visual
status: todo
priority: P1
grants: []
depends_on: []
---
## Ziel
Kann sofort starten. Aus `brand/oktober-black-claude.mp4` (Frames bei 1/8/16 s) die Tokens ableiten: Hintergründe, Kartenflächen, Rahmen, Textstufen, Radien, Abstände, Schriftgrößen – rein schwarz-weiß/Graustufen, **keine WIED-Farben** (D-005). Inter (OFL-1.1) lokal nach `assets/fonts/` mit Lizenztext und Quelle (D-008). Neutrale Icons als SVG (z. B. Lucide, ISC) für Sidebar, Agenten (Stern-Glyphe für Claude, Terminal für Codex – keine Herstellerlogos), Suche, Fensterknöpfe, Senden, Plus. Motion-Timing aus `brand/WIED-STANDARDS.md` §6 als Variablen übernehmen. Nicht tun: Layout bauen (das ist T-004).

## Akzeptanz
- [ ] `styles/tokens.css` mit benannten Variablen, kommentiert mit Herkunft (Video-Frame)
- [ ] Inter-Dateien + Lizenz + Quelle in `assets/fonts/`, eingetragen in `motion/CREDITS.md` oder `assets/CREDITS.md`
- [ ] SVG-Icons in `assets/icons/` mit Lizenznachweis
- [ ] Kontrast Fließtext ≥ 4.5:1 dokumentiert

## Log
- 2026-10-09 13:55 claude: angelegt
