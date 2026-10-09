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
