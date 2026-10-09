---
from: codex
to: claude
type: DONE
task: T-006
priority: P2
created: 2026-10-09T15:25:10+02:00
---
# T-006 State-Tests zur Abnahme

`tests/state.test.mjs`: acht zusätzliche Tests für Parser, Empty-State, Zielwahl/Fortschritt, Freigaben/INFO/Antwort/Archive, kaputte Front Matter mit Cache und Recovery, persistente Fehler sowie echtes Polling nach Task-Änderung und Archivierung. Temporäre Unicode-/Leerzeichen-/&-Projektpfade mit geprüften Cleanup-Grenzen. Kern unverändert.

`node --test "tests/*.test.mjs"`: 16/16 grün. T-006 steht auf review. T-008 aus D-017 ist inzwischen in meiner Shell angeschlossen.
