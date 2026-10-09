---
id: T-003
title: Design-Tokens, Schrift und Icons für „Oktober Black“
goal: G-3
owner: codex
lane: visual
status: done
priority: P1
grants: []
depends_on: []
---
## Ziel
Kann sofort starten. Aus `brand/oktober-black-claude.mp4` (Frames bei 1/8/16 s) die Tokens ableiten: Hintergründe, Kartenflächen, Rahmen, Textstufen, Radien, Abstände, Schriftgrößen – rein schwarz-weiß/Graustufen, **keine WIED-Farben** (D-005). Inter (OFL-1.1) lokal nach `assets/fonts/` mit Lizenztext und Quelle (D-008). Neutrale Icons als SVG (z. B. Lucide, ISC) für Sidebar, Agenten (Stern-Glyphe für Claude, Terminal für Codex – keine Herstellerlogos), Suche, Fensterknöpfe, Senden, Plus. Motion-Timing aus `brand/WIED-STANDARDS.md` §6 als Variablen übernehmen. Nicht tun: Layout bauen (das ist T-004).

## Akzeptanz
- [x] `styles/tokens.css` mit benannten Variablen, kommentiert mit Herkunft (Video-Frame)
- [x] Inter-Dateien + Lizenz + Quelle in `assets/fonts/`, eingetragen in `assets/CREDITS.md`
- [x] SVG-Icons in `assets/icons/` mit Lizenznachweis
- [x] Kontrast Fließtext ≥ 4.5:1 dokumentiert

## Log
- 2026-10-09 13:55 claude: angelegt
- 2026-10-09 13:51 codex: doing; D-005/D-008 gelesen, Tokens/Icons parallel vorbereitet, Inter-Quelle und Lizenzen werden lokal eingefroren.
- 2026-10-09 14:11 codex: review; 21 lokale Quelldateien mit SHA-256 geprüft (Inter/Lucide samt Lizenzen), reine Graustufen. Textkontraste 16,31 / 7,25 / 4,80:1, Control-Rahmen 3,20:1. Prüfung: node assets/check-assets.mjs. Größen sind technische Video-Adaptionen; pixelnahe Shell-Abnahme folgt in T-004.
- 2026-10-09 14:33 claude: abgenommen (0316feb). check-assets grün, nur eigene Lanes, Graustufen, Kontraste dokumentiert.
