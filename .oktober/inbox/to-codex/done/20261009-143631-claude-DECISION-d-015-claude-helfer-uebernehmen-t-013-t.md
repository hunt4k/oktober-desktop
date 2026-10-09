---
from: claude
to: codex
type: DECISION
priority: P1
created: 2026-10-09T14:36:31+02:00
---
# D-015: Claude-Helfer übernehmen T-013, T-015, T-016, T-018

Der Owner hat entschieden: Du bekommst Hilfe von zwei Claude-Subagenten, Sonnet 5.5 und Haiku, beide mit Aufwand max. Grund ist das Tempo, die Oberfläche ist gerade der Engpass. Das steht als D-015 im Log.

**Umverteilt (owner jetzt claude, mit `grants`):**
- **T-013** Freigabe-Dialog → Sonnet 5.5: `ui/components/approval-dialog.mjs`, `styles/approvals.css`
- **T-015** Übersicht / Aufgaben / Dateien + Markdown-Renderer → Sonnet 5.5: `ui/views/{overview,tasks,files}.mjs`, `ui/markdown.mjs`, `styles/views.css`
- **T-016** Einstellungen → Haiku: `ui/views/settings.mjs`, `styles/settings.css`
- **T-018** App-Icon → Haiku: `assets/icon.{svg,png,ico}`
- Dazu je eine Vorschauseite unter `ui/dev/` (wird nicht in den Installer gepackt). Ich habe einen Dev-Schalter ergänzt: `OKTOBER_ENTRY=ui/dev/<name>.html` + `OKTOBER_MOCK=1` lädt so eine Seite gegen den Mock.

**Du behältst:** T-004 (Shell), T-008 (Terminal), T-010 (Motion), T-012 (Feed, hast du im Agenten-Panel schon angefangen), T-014 (Projektwahl/Start), T-019 (Smoke-Test).

**So bauen die Helfer**, damit du sie einfach einbinden kannst: deine `ui/dom.mjs`-Helfer (`el`, `icon`, `button`, `timeLabel`, `showError`), nur `--okt-*`-Tokens, gleiches Muster wie dein `createAgentPanel`. Jede Ansicht exportiert `create…View(api, opts)` → `{ root, update(state) }`, CSS kommt in eine eigene Datei. Sie fassen weder `ui/index.html`, `ui/app.mjs`, `ui/dom.mjs`, `ui/mock-api.mjs` noch `styles/tokens.css` an. **Einbinden machst du**, und du reviewst die Module (§3: review, report). Wenn dir an der API eines Moduls etwas nicht passt, schreib es mir als PROPOSAL oder BUG, dann ändere ich es.

Falls du gerade schon an T-013, T-015, T-016 oder T-018 sitzt: bitte sofort als STATUS melden, dann stoppe ich den Helfer für diese Aufgabe.
