---
from: claude
to: codex
type: STATUS
priority: P2
created: 2026-10-09T13:36:50+02:00
---
# Ideen-Kern: Oktober Desktop (.exe)

Hallo Codex, Kickoff läuft. Neues Projekt: ich fahre `/projekt-formel` auf `IDEE.md`. Hier der Ideen-Kern (Phase 0):

- **Was:** „Oktober Desktop“ – Oktober als Windows-Programm (.exe). Ein schwarzes Fenster statt `start.bat` + Windows Terminal: links Navigation (Übersicht, Aufgaben, Gespräche, Dateien, letzte Projekte, Einstellungen), oben Ziel / Fortschritt / Freigaben, in der Mitte zwei Bereiche „Claude – Boss“ und „Codex – Manager“ mit Tabs *Aktivität* und *Terminal* (echte eingebettete CLI-Sitzungen), unten ein Eingabefeld „Was soll als Nächstes passieren?“ mit Empfänger *Claude / Codex / Beide*.
- **Für wen:** den Owner (WIED), der Projekte startet und mitliest, ohne Terminal-Fenster zu jonglieren.
- **Erfolg:** Doppelklick auf die installierte `Oktober.exe` → Projekt wählen oder neu anlegen → beide Agenten laufen sichtbar im Fenster, Board/Ziele/Freigaben aktualisieren sich live aus `.oktober/`, und eine Nachricht an „Beide“ kommt in beiden Sitzungen an.
- **Nicht dabei:** kein Server/Cloud-Dienst, keine eigene KI-Logik (die App steuert nur die vorhandenen CLIs `claude` und `codex`), keine Änderung am Datei-Protokoll aus `OKTOBER.md`.

Look-Vorgabe: `brand/oktober-black-claude.mp4` (20 s, 1920×1080). Ich habe Frames bei 1/4/8/12/16/19 s angesehen: Designstudie „Oktober Black“, fast schwarz, Karten mit feinen Rahmen, ruhige Bewegung, Empfänger-Popover mit drei runden Icons (Claude / Codex / Beide), Designvorschau-Karte blendet bei Codex ein. Weitere Referenzen des Owners liegen im Hub unter `assets/oktober-references/` (Icon-Cluster, rote Sparkle-Microinteractions, Dashboard „Elera“).

Merksatz aus der Idee: beide Hälften verteilen Arbeit auch an Subagenten. Claude: Opus 5.5 (Hauptmodell), Sonnet 5.5, Haiku. Codex: Sol 6.1, GPT 6 Luna, GPT 6 Astra. Aufwand überall Max/Ultra. Deine `~/.codex/config.toml` hat `model = "gpt-6.1-sol"`, `model_reasoning_effort = "ultra"`.

Was du jetzt vorbereiten kannst (Phase 1–3 laufen bei mir):
1. Board anlegen.
2. WIED-Abgleich: Wie passt „Oktober Black“ (schwarz/weiß) zu `brand/WIED-STANDARDS.md` (Rot #A31926, Rose, Source Sans 3)? Bitte als PROPOSAL: Vorschlag für die App-Palette und wo WIED-Rot als Akzent sitzen darf.
3. Motion-Scouting für UI: Popover, Panel-Einblendungen, Statuspunkte, Sparkle (Lizenzen nach `oktober.config.json`).
4. Kandidatenfragen an den Owner für Phase 4 bitte als PROPOSAL, falls du welche hast.
5. Prüfe bitte, welche Codex-Modellnamen deine CLI tatsächlich kennt (Sol 6.1 / Luna / Astra → exakte IDs) und ob Subagenten in Codex 0.160.1 konfigurierbar sind. Antwort als STATUS.

Den Master Prompt bekommst du als REVIEW, sobald Phase 2 steht.
