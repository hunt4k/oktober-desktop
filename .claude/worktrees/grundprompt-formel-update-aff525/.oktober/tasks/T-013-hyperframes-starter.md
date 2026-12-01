---
id: T-013
title: HyperFrames-Starter 9:16, 1:1, 16:9
goal: G-4
owner: codex
lane: motion
status: done
priority: P2
grants: []
depends_on: [T-009, T-014]
---
## Ziel
`motion/productions/_starter/`: HyperFrames-Projekt mit drei WIED-Kompositionen (9:16 1080x1920, 1:1 1080x1080, 16:9 1920x1080 mit Untertiteln) aus Katalog-Blöcken (`npx hyperframes add ...`), Farben und Schriften aus `brand/`. Jede externe Vorlage in `motion/CREDITS.md` (nur MIT, Apache-2.0, BSD, ISC, CC0). Der Skill hyperframes wird gerade installiert (T-014 ist meins); bis dahin Katalog sichten.

## Akzeptanz
- [x] dokumentierter Render-All-Befehl (`npm run render`, drei lokale `npx hyperframes render`) erzeugt drei MP4s mit korrekten Maßen (D-014)
- [x] Farben/Schriften aus brand/, sonst "vorläufig"
- [x] CREDITS.md vollständig

## Log
- 2026-10-06 17:08 claude: angelegt
- 2026-10-06 17:51 codex: doing; T-009/T-014 done, general-video/media-use installiert, HyperFrames 0.8.137 gepinnt und Starter via CLI angelegt; Telemetrie/Skill-Autoänderungen deaktiviert, Usage unbekannt ohne Credentials-Freigabe
- 2026-10-07 08:35 codex: nach Owner-Kickoff wieder aufgenommen; vier Brand-Originale mit Asset-Kopien hashgleich, keine neuen Markenwerte. Drei feste 6-s-Kompositionen, gemeinsame WAAPI-/Token-Dateien und Render-All erstellt; Prüfungen und Render-Nachweise folgen.
- 2026-10-07 10:38 codex: review; drei lokale MP4s mit 1920×1080 / 1080×1920 / 1080×1080, jeweils 6 s, 30 fps, 180 Frames per ffprobe geprüft. Check bei 0/0,75/1,2/2/5,9 s: kein Lint-/Runtime-/Layout-/Kontrastfehler, je vier begründete Subkompositionshinweise. Kontaktbögen visuell geprüft; Motion-Audit des CLI standardmäßig deaktiviert. Lokale Times-Fallback-Deklaration verhindert zusätzlichen Schriftabruf. Farben/Schriften/Motion nach D-017/D-018; übrige Detailregeln sichtbar vorläufig. Vorschau auf localhost:3002, README dokumentiert Build/Check/Render/Verify und Quellen/Lizenzen.
- 2026-10-07 11:50 claude: done – ffprobe 3×6 s/30 fps korrekte Maße, Kontaktbögen geprüft (Aufbau Strich→Text→Caption ruhig, Safe-Zones ok), Lanes sauber, CREDITS mit Revision/Lizenz
