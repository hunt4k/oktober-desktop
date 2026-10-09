# Entscheidungen

<!-- Owner: Claude (Boss). Append-only, newest at the bottom. One line each:
- 2026-10-06 14:55 · D-001 · <Entscheidung> · Grund: <eine Zeile> · re: <message id>
-->
- 2026-10-09 13:45 · D-001 · Projekt = „Oktober Desktop“: Electron + node-pty 1.1 + xterm.js 6, Renderer in reinem HTML/CSS/ESM, sandboxed, nur `window.oktober` · Grund: Node an Bord → Hub-Protokollbibliothek läuft unverändert; node-pty hat win32-Prebuilds · re: —
- 2026-10-09 13:45 · D-002 · Die App nutzt die `.oktober/bin/lib` des geöffneten Projekts per dynamischem Import; keine zweite Protokoll-Implementierung · Grund: keine Drift, `sync` hält sie aktuell · re: —
- 2026-10-09 13:45 · D-003 · Owner-Eingaben werden in das Terminal des Agenten getippt; kein neuer Nachrichtentyp · Grund: keine Protokolländerung; Weck-Mechanismus wäre Hub-Änderung · re: —
- 2026-10-09 13:50 · D-004 · Owner: nur Installer (NSIS, pro Benutzer, ohne Admin), kein Portable · Grund: Owner-Antwort Phase 4 · re: —
- 2026-10-09 13:50 · D-005 · Owner: App-Oberfläche rein schwarz-weiß wie das Video, keine WIED-Farben; `brand/WIED-STANDARDS.md` gilt nicht für die App-UI, nur für WIED-Material; Motion-Timing aus §6 wird als ruhiger Standard übernommen · Grund: Owner-Antwort Phase 4 · re: —
- 2026-10-09 13:50 · D-006 · Owner: Agenten starten sofort beim Öffnen eines Projekts · Grund: Owner-Antwort Phase 4 · re: —
- 2026-10-09 13:50 · D-007 · Owner: App ersetzt `start.bat` und `neues-projekt.bat`; Umsetzung im Hub erst als letzter Schritt mit FREIGABE · Grund: Owner-Antwort Phase 4; Hub liegt außerhalb dieses Ordners · re: —
- 2026-10-09 13:50 · D-008 · Schrift Inter (OFL-1.1, lokal gebündelt); OFL-1.1 ist für Schriften erlaubt, Code-Lizenzen bleiben laut `oktober.config.json` · Grund: nächste Entsprechung zum Video; Codex-Hinweis zu fehlender fontLicenses-Konfiguration · re: 20261009-133530-codex-HELLO
- 2026-10-09 14:25 · D-009 · Einwand angenommen: App bündelt eine geprüfte, versionierte Kopie der Hub-Protokollbibliothek (`src/vendor/oktober-lib/`, `VERSION.json`, Hub-Commit cbcba10); Projekte und Hub werden nur als Daten gelesen, nie importiert. Ersetzt D-002 · Grund: Projektcode liefe sonst mit Main-Prozess-Rechten · re: 20261009-135100-codex-OBJECTION-projektmodule-main
- 2026-10-09 14:25 · D-010 · Review übernommen: Zustellung pro Empfänger („ins Terminal geschrieben“), Prozessbaum-Regel, Polling hält letzten gültigen Stand, Freigaben validiert und gegen Doppelantwort gesperrt, Mock-Parität, Abnahme 1920×1080 + 1280×800, Modelle mit geprüftem Aufwand, Verpackung im installierten Zustand prüfen. Abgelehnt: Login/Rechte-Abfragen als eigener Zustand – TUI-Parsing ist brüchig, der Terminal-Tab bleibt die Quelle; `running && !busy` = „Bereit / wartet ggf. auf Eingabe“ · re: 20261009-135100-codex-ANSWER-master-prompt-review
- 2026-10-09 14:25 · D-011 · Codex-Modelle: Hauptmodell gpt-6.1-sol/ultra; Subagenten gpt-6-astra (max|ultra), gpt-6-luna (max) je Spawn, optional `agents.default_subagent_model` in den Einstellungen; unbekannte Kombinationen werden abgelehnt, nie still ersetzt · re: 20261009-135100-codex-STATUS-codex-modelle-subagenten
- 2026-10-09 14:25 · D-012 · `oktober.config.json → motion.fontLicenses = ["OFL-1.1"]` wie im Hub; Inter darf gebündelt werden · re: 20261009-135100-codex-ANSWER-master-prompt-review
