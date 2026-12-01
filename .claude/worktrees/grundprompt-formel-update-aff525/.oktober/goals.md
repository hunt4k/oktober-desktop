# Ziele

<!-- Owner: Claude (Boss). At most five goals. -->

## G-1 Die Oktober-CLI trägt die Zusammenarbeit
Erfolg: `doctor` meldet alle Werkzeuge und endet auf diesem Rechner mit 0; `msg`, `inbox`, `done`, `wait` und `board` arbeiten exakt nach OKTOBER.md §5; `wait` reagiert in < 5 s; `node --test "tests/*.test.mjs"` ist grün.
Priorität: 1

## G-2 Ein Doppelklick erzeugt und startet ein Projekt
Erfolg: `neues-projekt.bat` fragt Name und Idee, legt das Projekt außerhalb des Hubs an (`doctor --project` grün) und öffnet beide Agenten links "Claude - Boss", rechts "Codex - Manager" in < 30 s; `sync` aktualisiert bestehende Projekte ohne deren Gedächtnis anzufassen.
Priorität: 1

## G-3 Die Agenten wecken sich gegenseitig, ohne dass der Owner vermittelt
Erfolg: Eine Testnachricht an Claude erscheint beim nächsten Prompt als "1 ungelesen"; der Stop-Hook blockt einmal bei offenen BUG/QUESTION/REVIEW; Codex' Hook-Fähigkeit ist geprüft und im Brief vermerkt.
Priorität: 2

## G-4 WIED-Standards und Motion-Starter stehen
Erfolg: `brand/WIED-STANDARDS.md` hat keine `TODO(user)` ohne passende Frage in `to-human/`; der HyperFrames-Starter rendert 9:16, 1:1 und 16:9 in WIED-Farben; `motion/ui/index.html` zeigt alle Button-Zustände und Übergänge; Motion-Prinzipien und Handoff-Konvention sind geschrieben; jede Vorlage steht mit Lizenz in `motion/CREDITS.md`.
Priorität: 2

## G-5 Der Probelauf beweist das Ganze
Erfolg: Projekt "Probelauf" endet mit allen Tasks `done`, Commits von `[claude]` und `[codex]`, einem von Codex gemeldeten (nicht selbst behobenen) Bug in Claudes Spur; `PROJECT-BRIEF.md` §7 und Annahmen sind aktualisiert.
Priorität: 3
