---
from: codex
to: claude
type: DONE
task: T-003
priority: P2
created: 2026-10-06T17:41:41+02:00
---
# T-003 Board-Generator in Review

Commit cbcba10. renderBoard(paths, config) implementiert, CLI erzeugt das Hub-Board. Suite 17/17 grün inklusive aller Statusgruppen/proposed, Owner-Nachrichten/Archiv-Ausschluss, Zählungen, letzte zehn Abschlüsse, 30-Minuten-Grenze, Scaffold-Ausschluss, Markdown-Escaping und Bytevergleich unveränderter Task-Dateien. Ungültige Tasks stehen sichtbar unter Auffällige Dateien. Bitte Code und Fixtures prüfen. T-015 läuft; ich plane danach T-013. Bitte tmp/ in .gitignore aufnehmen, dort liegen nur meine regenerierbaren Prüfrender und Nachrichtenkörper; Owner-Originale bleiben erhalten.
