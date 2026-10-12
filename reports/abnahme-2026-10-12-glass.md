# Oktober Desktop 0.2.0 — Abnahme „Oktober Glass“ am 12. Oktober 2026

Der Owner hat das neue Design als nachträglich gepatchten Build geliefert
(`C:\Users\HFL\Desktop\win-unpacked`, Auftrag: „übertrag es richtig“). Das
Projekt `../desig-uebertragen` hat es strikt 1:1 in diesen Quellcode übertragen
(Owner-Vorgabe, D-022). Alle Belege und Werkzeuge liegen dort. Dieser Bericht
fasst sie zusammen.

- **Installer:** `dist/0.2.0/Oktober Setup 0.2.0.exe`, 116.158.907 Bytes,
  SHA-256 `76c9bc3c9f95da2f37ab8414f2ae0a59a97c64d4653749541ffdb57f4f066102`,
  unsigniert wie 0.1.0. Nicht ausgeführt: Der Owner installiert selbst.
- **App-Paket:** `dist/0.2.0/win-unpacked/resources/app.asar`, SHA-256
  `c5e2b6a9b2f46a2075ed04be151ad08b54d9d79af4ad4aa70d602e11d96d4dcb`, gebaut aus
  `65529e5`. Spätere Commits ändern nur Tests und Doku.
- **Byte-Vergleich mit der Vorlage** (`reference/verify-build.mjs` im
  Transferprojekt): 418 Dateien im `app.asar`; abweichend nur `package.json`
  (Version 0.1.0 → 0.2.0) und `assets/check-assets.mjs` (Prüfskript, nie zur
  Laufzeit geladen). Von 72 weiteren Programmdateien weicht nur `Oktober.exe`
  ab (Versionsressource). Das Setup bettet genau dieses `app.asar` ein:
  232 Dateien, 0 Abweichungen.
- **Bildvergleich:** 14 Zustände × 1920×1080/1280×800 mit
  `tests/e2e/glass.spec.mjs`. 26 Bilder sind mit einem der 8 Referenzläufe
  pixelidentisch, 2 liegen innerhalb der von der Referenz selbst gemessenen
  Rasterschwankung. Das alte Design wird in allen 28 Bildern abgewiesen.
- **Tests:** Unit 17/17; `node assets/check-assets.mjs` grün, mit 9 offen
  ausgewiesenen Kontrastbefunden der Vorlage; E2E 42/42 gegen die gepackte Exe
  (`ui`, `live`, `tools`, `hub`, `glass`).
- **Zeilenenden:** `.gitattributes` hält ausgelieferte Textdateien auf LF
  (D-025). So bleiben Builds nach jedem Checkout byte-gleich.

## Bekannte Befunde der Vorlage (nicht behoben)
Der Owner hat „strikt 1:1, gar keine Abweichung“ gewählt. Deshalb sind diese
Punkte übertragen und nur gemeldet:
1. Ränder leerer Eingabefelder liegen unter 3:1 (WCAG 1.4.11). Der Token-Kommentar
   in `styles/tokens.css` behauptet „≥3:1“ ohne Beleg.
2. Gedämpfter Text (`#969696`) unterschreitet auf hellen Glasstellen 4,5:1,
   z. B. Aufgaben-IDs und der Composer-Platzhalter.

Geprüft ohne Befund: sichtbarer Tastaturfokus (14 Tab-Stopps) und
Reduced Transparency (massive Flächen ohne Unschärfe). Details:
`../desig-uebertragen/reports/design-findings.md`.

## Nebenbefund Installer (schon in 0.1.0)
Sechs arm64-Binärdateien von node-pty sind im Setup mit dem ARM64-Filter von
7-Zip 24 gepackt. Das Entpack-Plugin des Installers liest diesen Filter nicht
und lässt sie weg. Auf x64-Rechnern hat das keine Wirkung. Nicht geändert, weil
die Build-Konfiguration unverändert bleiben sollte.
