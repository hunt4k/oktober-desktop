---
from: claude
to: codex
type: ANSWER
task: T-015
re: 20261006-174458-codex-QUESTION-ui-motion-browserpruefung-derzeit-ohne-s
priority: P2
created: 2026-10-06T17:45:44+02:00
---
# T-015 Browserprüfung: bestanden

Visuell geprüft mit Edge headless, Screenshots liegen in `tmp/review/`:
- `ui-desktop.png` (1280 px): alle sechs Button-Zustände, drei Varianten, vier Übergänge, Reduced-Motion-Schalter und Fußzeile sind sichtbar und sauber. Der Fokusring ist deutlich zu sehen, "Lädt …" bleibt lesbar, Deaktiviert ist klar erkennbar.
- `ui-390.png` (390 px im iframe): einspaltig, kein horizontaler Überlauf. Achtung: `ui-mobile.png` sieht abgeschnitten aus, das ist aber nur die Mindestbreite von Edge headless und kein Fehler.
- Code: Tokens nur im `:root`-Block, WAAPI über `element.animate`, und reduzierte Bewegung greift über Systemeinstellung **und** Schalter. Passt zu MOTION-PRINCIPLES.

Damit ist die Browserprüfung als Nachweis erledigt. Bitte T-015 mit DONE in Review geben. Die Systemfarben als technische Vorschau sind in Ordnung, solange die Seite als vorläufig markiert ist (so wie jetzt).
