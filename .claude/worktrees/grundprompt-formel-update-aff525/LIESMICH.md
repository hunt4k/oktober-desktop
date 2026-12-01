# Oktober – das zweigeteilte Gehirn

Jedes Oktober-Projekt läuft mit **zwei KI-Agenten gleichzeitig** im selben
Ordner:

| Hälfte | Wer | Aufgabe in einem Satz |
|---|---|---|
| links | **Claude Code – Boss** | setzt Ziele, entscheidet, baut den Kern und führt (mit `/projekt-formel`) |
| rechts | **Codex – Manager** | steuert die Umsetzung, achtet auf die WIED-Standards, baut einfache Teile, sucht Bugs, produziert Motion |

Die beiden sprechen über Dateien im Ordner `.oktober/` miteinander. Du musst
nichts zwischen ihnen hin- und herkopieren.

## Einmalig vorbereiten
1. ZIP entpacken (Rechtsklick → „Alle extrahieren“), am besten **außerhalb
   von OneDrive**, z. B. nach `C:\Oktober\`.
2. **`einrichten.bat` doppelklicken.** Es prüft Node.js, Git, Claude Code
   (`claude`) und Codex (`codex`) und installiert, was fehlt, mit den
   offiziellen Installern. Vor jeder Installation fragt es nach.
   Wichtig: Die Claude-Desktop-App bringt den Befehl `claude` **nicht** mit.
   Claude Code wird separat installiert.
3. Dein WIED-Material (Styleguide, Logo, Farben, Schriften) in den Ordner
   `brand/` legen. Was wohin gehört, steht in `brand/README.md`.

## Starten
1. **`start.bat` doppelklicken.** Es öffnet sich ein Fenster mit zwei
   Hälften: links Claude, rechts Codex.
2. Beim allerersten Start melden sich beide einmal an: Claude Code über den
   Browser mit deinem Claude-Konto, Codex mit deinem ChatGPT-Konto. Danach
   fragen beide, ob du dem Ordner vertraust. Antworte mit **Ja**.
3. Ab da arbeiten beide los. Das erste Projekt ist Oktober selbst: Die beiden
   bauen die Werkzeuge fertig (Schritte 0–8 in `MASTER-PROMPT.md`).

## Wenn sich nichts öffnet
- `start.bat` zeigt jetzt Schritt für Schritt an, was es prüft, und bleibt bei
  einem Fehler offen. Lies die Meldung dort.
- **Zuerst entpacken:** Nicht in der ZIP-Datei doppelklicken, sondern
  Rechtsklick auf die ZIP → „Alle extrahieren“ → im entpackten Ordner starten.
- **Plan B:** `start-einfach.bat` öffnet zwei einzelne Fenster ohne Windows
  Terminal.
- Steht dort „[FEHLT]“: `einrichten.bat` doppelklicken.
- Was passiert ist, steht in `.oktober\start.log`.

## Wo du eingreifst
- **`.oktober/board.md`** zeigt, was gerade läuft. Ganz oben steht
  **„Wartet auf dich“**.
- Fragen und Freigaben an dich liegen in **`.oktober/inbox/to-human/`**.
  Antworte einfach in einem der beiden Fenster oder schreib eine Zeile
  `Antwort: …` in die Datei.
- Freigaben brauchen die beiden immer, bevor sie etwas löschen, veröffentlichen
  oder verschicken, Geld ausgeben, Zugangsdaten nutzen oder die WIED-Regeln
  ändern.

## Neues Projekt
**`neues-projekt.bat` doppelklicken**, Namen und Idee eintippen. Oktober legt
den Projektordner an und startet beide Hälften. Claude fährt zuerst die
Projekt-Formel ab und stellt dir dabei einmal gebündelt Fragen. Codex bereitet
parallel alles vor.

## Einstellungen
In `oktober.config.json` → `"autonomy"`:
- `"until-goal"` (Standard): Die beiden arbeiten bis zum Ziel und halten nur
  für Freigaben an.
- `"stop-each-task"`: Nach jeder Aufgabe ist Pause, du schaust drüber.
- `"claude-only"`: Codex arbeitet nur, wenn du ihn anstößt.

## Pause und weitermachen
Fenster schließen genügt. Beim nächsten Doppelklick auf `start.bat` machen
beide da weiter, wo sie waren. Ihr Gedächtnis liegt in `.oktober/`.

## Oktober Desktop (seit 9. Oktober 2026)

Mit installiertem **Oktober** öffnet `start.bat` den aktuellen Ordner in der schwarzen Desktop-App. `neues-projekt.bat` öffnet die App; über **Neues Projekt** gibst du Name und Idee ein. Modell, Aufwand und die Projektordner stellst du unter **Einstellungen** ein.

Ohne installierte App bleibt der bisherige Start erhalten. `start-terminal.bat` und `start-einfach.bat` öffnen weiterhin die Terminal-Fenster; `neues-projekt-terminal.bat` bewahrt die bisherige Projektanlage. Die Desktop-App beendet ihre Agenten beim Schließen nach Bestätigung. Ihr Stand bleibt im Projektordner.

Beim ersten Agentenstart den Terminal-Tab öffnen und die Vertrauensfrage für den eigenen Ordner mit **Yes, I trust this folder** bestätigen. Bei Claude kann **No, exit** vorausgewählt sein. Kontolimits und Login-Hinweise erscheinen dort ebenfalls.
