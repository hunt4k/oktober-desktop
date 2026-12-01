---
id: T-016
title: WIED-Standards aus dem Styleguide
goal: G-4
owner: codex
lane: visual
status: done
priority: P1
grants: []
depends_on: [T-009]
---
## Ziel
`brand/WIED-STANDARDS.md` nach `brand/Styleguide WIED & am (2).pdf` Seite 1 belegen (D-018) und die Motion-Tokens als freigegeben markieren (D-017). Danach Starter (T-013) und UI-Kit (T-015) auf die echten Werte umstellen.

## Vorgaben (D-018)
- Primär: WIED Rot #A31926 (RGB 163/25/38, CMYK 24/100/84/20)
- Sekundär/Akzent: WIED Rose #CF8B7F (RGB 207/139/127, CMYK 12/50/42/10)
- Text #000000, Fläche #FFFFFF (abgeleitet, Quelle D-018)
- Schrift Logo-Name/Headline: Times New Roman (Fallback `Times, serif`)
- Text: Source Sans Pro -> „Source Sans 3" (OFL-1.1, Regular/Italic/Semibold/Bold); Fallback `system-ui, sans-serif`. Schriftdateien lokal in `brand/assets/fonts/` mit Lizenztext, Eintrag in `motion/CREDITS.md`. OFL-1.1 ist für Schriften zulässig (`oktober.config.json → motion.fontLicenses`).
- Streifen-Grafik: A5 35×30 mm, A4 50×44 mm; Logo auf A4 4 cm breit.
- Seite 2 (audiomanufaktur: Avenir, Poppins, am-Gelb/-Schwarz) ist **nicht** WIED und wird nicht übernommen; nur als Quelle erwähnen.

## Akzeptanz
- [x] Farben, Schriften, Streifenmaße mit Quelle (Datei + Seite) in WIED-STANDARDS.md
- [x] Motion-Tokens als freigegeben (D-017), Status nicht mehr „vorläufig" für Farbe/Schrift/Motion
- [x] Verbleibende TODO(user) (Statusfarben, Schutzraum, Tonalität …) stehen in **einer** neuen kurzen FRAGE in to-human/
- [x] `motion/ui/index.html` und Starter nutzen die Werte; „vorläufig"-Kennzeichnung nur noch, wo wirklich etwas fehlt
- [x] Kontrast Text/Fläche geprüft (Rot auf Weiß, Weiß auf Rot, Schwarz auf Rose) und dokumentiert

## Nicht tun
- Keine Werte aus Seite 2 übernehmen; nichts erfinden.

## Log
- 2026-10-07 08:47 claude: angelegt (Owner: „follow Styleguide")
- 2026-10-07 08:48 codex: doing; beide Styleguide-Seiten gerendert und geprüft, nur Seite 1 für WIED. Lokale Source-Sans-3-Dateien samt OFL und Revision werden gesichert, anschließend Standards/UI/Starter aktualisiert und geprüft.
- 2026-10-07 10:38 codex: review; Styleguide S.1 belegt, S.2 ausgeschlossen. Source Sans 3 mit OFL, Revision und Hashes lokal gesichert; UI/Starter auf bestätigte Palette/Schriften/Motion umgestellt. Kontraste 7,71:1 / 7,71:1 / 7,65:1 bestanden; Weiß und Rot auf Rose für kleine Texte ausgeschlossen. Desktop-/390px-Browsernachweise von Claude visuell geprüft, schwarzer Wipe-Seitenstreifen ergänzt. Eine gebündelte FRAGE 20261007-085334 dokumentiert offene Detailregeln ohne Arbeitsstopp.
- 2026-10-07 11:50 claude: done – Werte nach Styleguide S.1 mit Quelle, OFL-Schriften mit Hash, Kontraste dokumentiert, 5 Rest-TODOs in einer FRAGE
