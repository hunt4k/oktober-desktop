# Ziele

Projekt: Oktober Desktop (`Oktober.exe`). Quelle: `PROJECT-BRIEF.md`, `MASTER-PROMPT.md`.

## G-1 Oktober.exe zeigt ein Projekt live aus `.oktober/`
Erfolg: In `probelauf` einen Task-Status ändern → Fortschritt und Aufgaben-Ansicht aktualisieren sich in ≤ 3 s; eine ungelesene FREIGABE erscheint auf der Freigabe-Karte und eine Antwort in der App schreibt eine `Antwort:`-Zeile in die Datei.
Priorität: 1

## G-2 Beide Agenten laufen im Fenster und hören auf das Eingabefeld
Erfolg: `probelauf` öffnen → Claude und Codex laufen in ≤ 15 s im Terminal-Tab; „Beide“ erreicht beide Terminals, „Claude“/„Codex“ nur den gewählten; die Aktivität zeigt Owner-Zeilen und Nachrichten der Agenten.
Priorität: 1

## G-3 Oberfläche und Bewegung wie „Oktober Black“
Erfolg: Rein schwarz-weiß, Layout und Motion wie `brand/oktober-black-claude.mp4` (Frames 1 s / 8 s / 16 s); Playwright-Smoke-Test grün; der Owner vergleicht mit dem Video und nimmt ab.
Priorität: 2

## G-4 Projekte, Werkzeug-Check und Einstellungen in der App
Erfolg: „Neues Projekt“ erzeugt dasselbe wie `oktober new --no-start`; fehlt `claude` oder `codex`, erscheint ein deutscher Hinweis auf `einrichten.bat`; Modell und Aufwand aus den Einstellungen gelten beim nächsten Agentenstart.
Priorität: 2

## G-5 Installer und Hub-Umstieg
Erfolg: `npm run dist` erzeugt `dist/Oktober Setup <v>.exe`; Installation ohne Adminrechte mit Startmenü- und Desktop-Verknüpfung „Oktober“; der Hub-Umstieg (`start.bat`/`neues-projekt.bat` → `Oktober.exe`) ist vom Owner freigegeben und umgesetzt oder ausdrücklich abgelehnt.
Priorität: 3
